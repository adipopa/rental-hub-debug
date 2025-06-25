// Fișier: src/app/api/items/route.ts (VERSIUNE FINALĂ ȘI COMPLETĂ)

import { NextResponse } from "next/server";
import { connectMongoDB } from "../../lib/mongodb";
import Item from "../../../models/Item";
import User from "../../../models/User";
import { auth } from "../../lib/auth";

// --- GET: Preia o listă de anunțuri SAU un singur anunț ---
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const query = searchParams.get('query');
  const category = searchParams.get('category');
  const page = parseInt(searchParams.get('page') || '1'); // Parametru NOU
  const limit = 12; // Afișăm 12 anunțuri pe pagină

  try {
    await connectMongoDB();

    // CAZUL 1: Căutăm un singur anunț (pentru pagina de detalii)
    if (id) {
      const item = await Item.findById(id).populate('owner', 'name image');
      if (!item) {
        return NextResponse.json({ message: "Anunț negăsit." }, { status: 404 });
      }
      return NextResponse.json(item);
    }

    // CAZUL 2: Căutăm o listă de anunțuri (pentru homepage, cu posibil filtru)
    let filter: any = {};
    if (query) {
      filter.title = { $regex: query, $options: 'i' };
    }
    if (category) {
      filter.category = category;
    }

    User.findOne(); // Asigură că modelul User este cunoscut de Mongoose
    const skip = (page - 1) * limit;
    const totalItems = await Item.countDocuments(filter);

    const items = await Item.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('owner', 'name image');
    
    return NextResponse.json({
      items,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
    });
    
  } catch (error) {
    console.error("EROARE LA GET /api/items:", error);
    return NextResponse.json({ message: "Eroare la preluarea anunțurilor." }, { status: 500 });
  }
}

// --- POST: Creează un anunț nou ---
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
  }
  try {
    const { title, description, price, imageUrl, category } = await request.json();
    if (!title || !price || !imageUrl || !category) {
      return NextResponse.json({ error: "Date incomplete." }, { status: 400 });
    }
    await connectMongoDB();
    await Item.create({ title, description, price, imageUrl, category, owner: session.user.id });
    return NextResponse.json({ message: "Anunț creat cu succes." }, { status: 201 });
  } catch (error) {
    console.error("EROARE LA POST /api/items:", error);
    return NextResponse.json({ message: "Eroare pe server." }, { status: 500 });
  }
}

// --- PUT: Editează un anunț existent ---
export async function PUT(request: Request) {
  const session = await auth();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
  }
  if (!id) {
    return NextResponse.json({ error: "ID-ul anunțului lipsește." }, { status: 400 });
  }
  
  try {
    const { title, description, price } = await request.json();
    await connectMongoDB();
    const updatedItem = await Item.findOneAndUpdate(
        { _id: id, owner: session.user.id },
        { title, description, price },
        { new: true }
    );

    if (!updatedItem) {
        return NextResponse.json({ error: "Anunț negăsit sau nu ai permisiunea de a-l edita." }, { status: 404 });
    }
    return NextResponse.json(updatedItem, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Eroare la editarea anunțului." }, { status: 500 });
  }
}

// --- DELETE: Șterge un anunț existent ---
export async function DELETE(request: Request) {
  const session = await auth();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
  }
  if (!id) {
    return NextResponse.json({ error: "ID-ul anunțului lipsește." }, { status: 400 });
  }

  try {
    await connectMongoDB();
    const result = await Item.deleteOne({ _id: id, owner: session.user.id });
    
    if (result.deletedCount === 0) {
        return NextResponse.json({ error: "Anunț negăsit sau nu ai permisiunea de a-l șterge." }, { status: 404 });
    }
    return NextResponse.json({ message: "Anunțul a fost șters." }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Eroare la ștergerea anunțului." }, { status: 500 });
  }
}