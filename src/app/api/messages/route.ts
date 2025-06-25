import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import clientPromise from '@/lib/mongodb';
import Conversation from '@/models/Conversation';
import Message from '@/models/Message';
import User from '@/models/User';
import Item from '@/models/Item';

// GET: Preluăm toate conversațiile utilizatorului curent
export async function GET() {
  const session = await auth();
  if (!session?.user) return new Response('Neautorizat', { status: 401 });

  await clientPromise;
  User.findOne(); Item.findOne();

  const conversations = await Conversation.find({ participants: session.user.id })
    .populate('participants', 'name image')
    .populate('item', 'title imageUrl')
    .sort({ lastMessageAt: -1 });
  
  return NextResponse.json(conversations);
}

// POST: Trimite un mesaj nou (și creează/actualizează o conversație)
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return new Response('Neautorizat', { status: 401 });

  try {
    const { recipientId, itemId, text } = await request.json();
    if (!recipientId || !itemId || !text) {
      return NextResponse.json({ error: "Date incomplete" }, { status: 400 });
    }

    await clientPromise;
    
    let conversation = await Conversation.findOneAndUpdate(
      { participants: { $all: [session.user.id, recipientId] }, item: itemId },
      { $set: { lastMessageAt: new Date() } },
      { upsert: true, new: true }
    );

    const message = await Message.create({
      conversationId: conversation._id,
      sender: session.user.id,
      text,
    });

    return NextResponse.json(message);
  } catch (error) {
    return NextResponse.json({ error: "Ceva nu a mers bine" }, { status: 500 });
  }
}
