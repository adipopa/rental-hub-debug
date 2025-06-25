// Fișier: src/app/anunturi/page.tsx
'use client';

import { useState, useEffect } from 'react';
import ItemCard from '../components/ItemCard';
import { categories } from '../adauga-anunt/page';

// Definim tipul Item
type ItemType = {
  _id: string;
  title: string;
  price: number;
  imageUrl: string;
  owner: { name: string; image: string; };
};

export default function AnunturiPage() {
  const [items, setItems] = useState<ItemType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setIsLoading(true);
    let url = `/api/items?query=${searchTerm}`;
    if (activeCategory) {
      url += `&category=${encodeURIComponent(activeCategory)}`;
    }
    url += `&page=${currentPage}`;
    fetch(url)
      .then(res => res.json())
      .then(data => {
        setItems(data.items);
        setTotalPages(data.totalPages);
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
      });
  }, [searchTerm, activeCategory, currentPage]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4 text-center md:text-left">Găsește ce ai nevoie</h1>
        <input
          type="text"
          placeholder="Caută un produs (ex: bicicletă, cort, dronă...)"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div className="flex flex-wrap gap-2 mb-4 justify-center md:justify-start">
        <button
          className={`px-3 py-1 rounded-full border text-sm font-medium ${activeCategory === '' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600'}`}
          onClick={() => setActiveCategory('')}
        >Toate</button>
        {categories.map(cat => (
          <button
            key={cat}
            className={`px-3 py-1 rounded-full border text-sm font-medium ${activeCategory === cat ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600'}`}
            onClick={() => setActiveCategory(cat)}
          >{cat}</button>
        ))}
      </div>
      {isLoading ? (
        <p className="text-center">Se încarcă anunțurile...</p>
      ) : items.length === 0 ? (
        <div className="text-center text-slate-500 mt-16">
          <p className="text-xl">Nu am găsit niciun anunț.</p>
          {searchTerm && <p className="mt-2">Încearcă un alt termen de căutare.</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <ItemCard key={item._id} item={item} />
          ))}
        </div>
      )}
      {/* Componenta de Paginare */}
      <div className="flex justify-center items-center gap-4 mt-12">
        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-4 py-2 rounded bg-slate-200 dark:bg-slate-700 disabled:opacity-50">Anterior</button>
        <span>Pagina {currentPage} din {totalPages}</span>
        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-4 py-2 rounded bg-slate-200 dark:bg-slate-700 disabled:opacity-50">Următor</button>
      </div>
    </div>
  );
}
