// Fișier: src/app/components/ContactForm.tsx
'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

type ContactFormProps = {
  ownerId: string;
  itemId: string;
};

export default function ContactForm({ ownerId, itemId }: ContactFormProps) {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSending(true);

    const promise = fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipientId: ownerId,
        itemId: itemId,
        text: message,
      }),
    }).then(res => {
      if (!res.ok) throw new Error('Mesajul nu a putut fi trimis.');
      return res.json();
    });

    await toast.promise(promise, {
        loading: 'Se trimite mesajul...',
        success: 'Mesaj trimis cu succes! Vei fi redirecționat.',
        error: 'A apărut o eroare.',
    });
    
    setTimeout(() => {
        router.push('/mesaje');
    }, 1500);
  };

  return (
    <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-700">
      <h3 className="text-xl font-semibold mb-4">Trimite un mesaj proprietarului</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Scrie aici întrebarea ta..."
          required
          className="w-full p-2 rounded bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          disabled={isSending}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-6 rounded-lg text-lg transition-colors disabled:bg-slate-400"
        >
          {isSending ? 'Se trimite...' : 'Trimite Mesaj'}
        </button>
      </form>
    </div>
  );
}
