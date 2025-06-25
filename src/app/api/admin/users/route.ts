import { NextResponse } from "next/server";
import { auth } from "@/app/lib/auth";
import { connectMongoDB } from "../../../lib/mongodb";
import User from "@/models/User";

// Funcție helper pentru a verifica dacă utilizatorul este admin
async function isAdmin() {
  const session = await auth();
  return session?.user?.role === 'admin';
}

// GET: Returnează toți utilizatorii
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Acces interzis" }, { status: 403 });
  }

  try {
    await connectMongoDB();
    User.findOne({});
    const users = await User.find({}).sort({ createdAt: -1 });
    // Formatez data pe server
    const formattedUsers = users.map(user => ({
      _id: user._id,
      name: user.name,
      email: user.email,
      image: user.image,
      role: user.role,
      createdAt: user.createdAt ? new Date(user.createdAt).toLocaleDateString('ro-RO', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }) : '',
    }));
    return NextResponse.json(formattedUsers);
  } catch (error) {
    return NextResponse.json({ message: "Eroare la preluarea utilizatorilor." }, { status: 500 });
  }
}

// PUT: Actualizează rolul unui utilizator
export async function PUT(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Acces interzis" }, { status: 403 });
  }

  try {
    const { userId, role } = await request.json();
    if (!userId || !role) {
      return NextResponse.json({ error: "Date incomplete" }, { status: 400 });
    }

    await connectMongoDB();
    const updatedUser = await User.findByIdAndUpdate(userId, { role }, { new: true });

    if (!updatedUser) {
      return NextResponse.json({ error: "Utilizator negăsit" }, { status: 404 });
    }

    return NextResponse.json(updatedUser);
  } catch (error) {
    return NextResponse.json({ message: "Eroare la actualizarea utilizatorului." }, { status: 500 });
  }
}
