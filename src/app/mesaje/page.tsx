// Fișier: src/app/mesaje/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

type Participant = { _id: string; name: string; image: string; };
type Conversation = {
  _id: string;
  participants: Participant[];
  item: { _id: string; title: string; imageUrl: string; };
  lastMessageAt: string;
};
type Message = {
  _id: string;
  sender: Participant;
  text: string;
  createdAt: string;
};

export default function MesajePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  // Preluăm conversațiile la încărcare
  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/messages').then(res => res.json()).then(data => {
        if (Array.isArray(data)) setConversations(data);
        setIsLoading(false);
      });
    }
  }, [status]);

  // Preluăm mesajele când selectăm o conversație
  useEffect(() => {
    if (selectedConversation) {
      fetch(`/api/messages/${selectedConversation._id}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) setMessages(data);
        });
    }
  }, [selectedConversation]);

  // Auto-scroll la ultimul mesaj
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Inițiere conversație nouă dacă avem parametri în URL
  useEffect(() => {
    const recipientId = searchParams.get('recipient');
    const itemId = searchParams.get('item');
    if (recipientId && itemId && status === 'authenticated') {
      const startConversation = async () => {
        await fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipientId, itemId, text: `Salut! Sunt interesat de anunțul tău.` }),
        });
        fetchConversations();
        router.replace('/mesaje', { scroll: false });
      };
      startConversation();
    }
  }, [searchParams, status, router]);

  const fetchConversations = () => {
    fetch('/api/messages').then(res => res.json()).then(data => {
      if (Array.isArray(data)) setConversations(data);
      setIsLoading(false);
    });
  };

  const fetchMessages = (conversationId: string) => {
    fetch(`/api/messages/${conversationId}`).then(res => res.json()).then(data => {
      if (Array.isArray(data)) setMessages(data);
    });
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || isSending) return;
    const otherUser = selectedConversation.participants.find(p => p._id !== session?.user?.id);
    if (!otherUser) return;
    setIsSending(true);
    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        recipientId: otherUser._id, 
        itemId: selectedConversation.item._id, 
        text: newMessage 
      }),
    });
    setNewMessage('');
    setIsSending(false);
    fetchMessages(selectedConversation._id);
  };

  if (status === 'loading' || isLoading) return <div className="text-center p-10">Se încarcă...</div>;
  if (status === 'unauthenticated') { router.push('/api/auth/signin'); return null; }

  return (
    <div className="flex h-[calc(100vh-80px)] bg-white dark:bg-slate-900">
      {/* Lista de Conversații (stânga) */}
      <div className="w-full md:w-1/3 border-r border-slate-200 dark:border-slate-700 overflow-y-auto">
        <h2 className="p-4 text-xl font-bold border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
          Conversații
        </h2>
        {conversations.length > 0 ? conversations.map(convo => {
          const otherUser = convo.participants.find(p => p._id !== session?.user?.id);
          return (
            <div key={convo._id} onClick={() => { setSelectedConversation(convo); fetchMessages(convo._id); }}
                 className={`p-4 flex items-center gap-4 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 ${selectedConversation?._id === convo._id ? 'bg-blue-50 dark:bg-blue-900/50' : ''}`}>
              <Image src={otherUser?.image || '/default-avatar.png'} alt={otherUser?.name || 'Utilizator'} width={48} height={48} className="rounded-full" />
              <div className="overflow-hidden">
                <p className="font-bold truncate">{otherUser?.name}</p>
                <p className="text-sm text-slate-500 truncate">{convo.item.title}</p>
              </div>
            </div>
          );
        }) : <p className="p-4 text-slate-500">Nu ai nicio conversație.</p>}
      </div>
      {/* Fereastra de Chat (dreapta) */}
      <div className="hidden md:flex w-2/3 flex-col">
        {selectedConversation ? (
          <>
            <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-4">
              <Image src={selectedConversation.item.imageUrl} alt={selectedConversation.item.title} width={40} height={40} className="rounded-md" />
              <div>
                <p className="font-bold">{selectedConversation.item.title}</p>
                <p className="text-sm text-slate-500">Discuție cu {selectedConversation.participants.find(p => p._id !== session?.user?.id)?.name}</p>
              </div>
            </div>
            <div className="flex-grow p-4 overflow-y-auto bg-slate-50 dark:bg-slate-800/50 space-y-4">
              {messages.map(msg => (
                <div key={msg._id} className={`flex gap-3 items-end ${msg.sender._id === session?.user?.id ? 'justify-end' : 'justify-start'}`}>
                  {msg.sender._id !== session?.user?.id && <Image src={msg.sender.image} alt={msg.sender.name} width={32} height={32} className="rounded-full h-8 w-8"/>}
                  <div className={`max-w-xs lg:max-w-md p-3 rounded-2xl ${msg.sender._id === session?.user?.id ? 'bg-blue-500 text-white rounded-br-none' : 'bg-white dark:bg-slate-700 rounded-bl-none'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="p-4 border-t border-slate-200 dark:border-slate-700 flex gap-4">
              <input type="text" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Scrie un mesaj..." className="flex-grow px-4 py-2 rounded-lg border bg-white dark:bg-slate-700"/>
              <button type="submit" disabled={isSending} className="bg-blue-500 text-white font-bold px-6 py-2 rounded-lg disabled:bg-slate-400">{isSending ? '...' : 'Trimite'}</button>
            </form>
          </>
        ) : (
          <div className="flex-grow flex items-center justify-center text-slate-500">Selectează o conversație pentru a vedea mesajele.</div>
        )}
      </div>
    </div>
  );
}
