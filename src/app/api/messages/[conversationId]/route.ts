import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import clientPromise from '@/lib/mongodb'; // Importă clientPromise
import Message from '@/models/Message';
import Conversation from '@/models/Conversation';
import User from '@/models/User';

export async function GET(request: Request, { params }: { params: { conversationId: string } }) {
  const session = await auth();
  if (!session?.user) return new Response('Neautorizat', { status: 401 });
  
  // Conectează-te la MongoDB folosind clientPromise
  await clientPromise;
  const conversation = await Conversation.findOne({
    _id: params.conversationId,
    participants: session.user.id,
  });

  if (!conversation) return new Response('Acces interzis', { status: 403 });
  
  User.findOne();
  const messages = await Message.find({ conversationId: params.conversationId })
    .populate('sender', 'name image')
    .sort({ createdAt: 'asc' });

  return NextResponse.json(messages);
}
