// Fișier: src/app/anunt/editeaza/[itemId]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';

// Definim tipul pentru un item
type ItemType = {
  title: string;
  description: string;
  price: number;
};

export default function EditeazaAnuntPage() {
  const router = useRouter();
  const params = useParams();
  const { itemId } = params;
  const { data: session, status } = useSession();

  const [item, setItem] = useState<ItemType | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Preluăm datele anunțului când componenta se încarcă
  useEffect(() => {
    if (itemId) {
      fetch(`/api/items?id=${itemId}`)
        .then(res => res.json())
        .then(data => {
          setItem(data);
          setTitle(data.title);
          setDescription(data.description);
          setPrice(data.price.toString());
        });
    }
  }, [itemId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const res = await fetch(`/api/items?id=${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          price: parseFloat(price),
        }),
      });

      if (!res.ok) throw new Error('Editarea anunțului a eșuat.');

      router.push('/profil'); // Redirecționează la profil după succes
      router.refresh();
      
    } catch (err: any) {
      setError(err.message || 'A apărut o eroare.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Protecție și încărcare
  if (status === 'loading' || !item) return <p className="text-center mt-10">Se încarcă...</p>;
  if (status === 'unauthenticated') {
    router.push('/api/auth/signin');
    return null;
  }
  
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">Editează Anunțul</h1>
      <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-slate-800 p-8 rounded-lg shadow-md">
        <div>
          <label htmlFor="title" className="block text-sm font-medium">Titlu Anunț</label>
          <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium">Descriere</label>
          <textarea id="description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" />
        </div>
        <div>
          <label htmlFor="price" className="block text-sm font-medium">Preț (RON / zi)</label>
          <input id="price" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm" />
        </div>
        {/* Nota: Nu permitem editarea imaginii în această versiune pentru a menține lucrurile simple. */}
        
        {error && <p className="text-red-500 text-sm">{error}</p>}
        
        <div>
          <button type="submit" disabled={isSubmitting} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400">
            {isSubmitting ? 'Se salvează...' : 'Salvează Modificările'}
          </button>
        </div>
      </form>
    </div>
  );
}