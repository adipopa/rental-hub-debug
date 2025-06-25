// Fișier: src/app/api/items/user-items/route.ts
import { NextResponse } from "next/server";
import { connectMongoDB } from "../../../lib/mongodb";
import Item from "@/models/Item";
import { auth } from "../../../lib/auth";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Neautorizat" }, { status: 401 });
  }

  try {
    await connectMongoDB();
    const items = await Item.find({ owner: session.user.id }).sort({ createdAt: -1 });
    return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json({ message: "Eroare la preluarea anunțurilor." }, { status: 500 });
  }
}