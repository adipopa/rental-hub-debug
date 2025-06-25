// Fișier: src/app/adauga-anunt/page.tsx (VERSIUNEA FINALĂ)
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import toast from 'react-hot-toast'; // <-- IMPORTĂM TOAST

// Definim categoriile într-un singur loc
export const categories = [
  "Echipament Sportiv",
  "Scule și Unelte",
  "Electronice",
  "Camping și Drumeții",
  "Articole pentru Petreceri",
  "Altele",
];

export default function AdaugaAnuntPage() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [category, setCategory] = useState(categories[0]); // STATE NOU
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const router = useRouter();
  const { data: session, status } = useSession();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !imageFile || !category) {
      setError('Titlul, prețul, imaginea și categoria sunt obligatorii.');
      return;
    }
    setIsSubmitting(true);
    setError('');
    await toast.promise(
      (async () => {
        // Pasul 1: Upload imaginea
        const formData = new FormData();
        formData.append('file', imageFile!);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        if (!uploadRes.ok) throw new Error('Upload-ul imaginii a eșuat.');
        const uploadData = await uploadRes.json();
        const finalImageUrl = uploadData.imageUrl;
        // Pasul 2: Creează anunțul
        const itemRes = await fetch('/api/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title,
            description,
            price: parseFloat(price),
            imageUrl: finalImageUrl,
            category,
          }),
        });
        if (!itemRes.ok) throw new Error('Crearea anunțului a eșuat.');
      })(),
      {
        loading: 'Se publică anunțul...',
        success: <b>Anunț publicat cu succes!</b>,
        error: <b>A apărut o eroare.</b>,
      }
    );
    setIsSubmitting(false);
    router.push('/anunturi');
    router.refresh();
  };

  // Protejăm pagina
  if (status === 'loading') return <p className="text-center mt-10">Se încarcă...</p>;
  if (status === 'unauthenticated') {
    // Într-un useEffect pentru a evita erorile de render pe server
    if (typeof window !== 'undefined') {
      router.push('/api/auth/signin');
    }
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">Adaugă un Anunț Nou</h1>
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
        <div>
          <label htmlFor="image" className="block text-sm font-medium">Imagine Principală</label>
          <input id="image" type="file" accept="image/*" onChange={handleImageChange} required className="mt-1 block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
        </div>
        <div>
          <label htmlFor="category" className="block text-sm font-medium">Categorie</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm"
            required
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <div>
          <button type="submit" disabled={isSubmitting} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400 disabled:cursor-not-allowed">
            {isSubmitting ? 'Se publică...' : 'Publică Anunțul'}
          </button>
        </div>
      </form>
    </div>
  );
}