// Fișier: src/components/ItemCard.tsx

import Image from "next/image";
import Link from "next/link";

type ItemProps = {
  item: {
    _id: string;
    title: string;
    price: number;
    imageUrl: string;
    owner: {
      name: string;
      image: string;
    };
  };
};

export default function ItemCard({ item }: ItemProps) {
  // Verificăm dacă item sau owner există, pentru a evita erorile
  if (!item || !item.owner) {
    return null; // Nu afișăm cardul dacă datele sunt incomplete
  }

  return (
    <Link href={`/item/${item._id}`} className="block group">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md overflow-hidden transition-transform duration-300 group-hover:scale-105">
        <div className="relative h-48 w-full">
          {/* Imaginea produsului */}
          <Image
            src={item.imageUrl || '/placeholder.png'}
            alt={item.title}
            fill // Sintaxa nouă pentru a umple containerul
            className="object-cover transition-opacity duration-300 group-hover:opacity-90" // object-cover controlează cum se încadrează imaginea
          />
        </div>
        <div className="p-4">
          <h3 className="text-lg font-bold truncate">{item.title}</h3>
          <p className="text-xl font-semibold text-blue-600 dark:text-blue-400 mt-1">
            {item.price} RON / zi
          </p>
          <div className="flex items-center mt-3 text-sm text-slate-500 dark:text-slate-400">
            {/* Poza de profil a proprietarului */}
            {item.owner.image && (
              <Image
                src={item.owner.image}
                alt={item.owner.name}
                width={24}
                height={24}
                className="rounded-full mr-2"
              />
            )}
            <span>{item.owner.name || 'Utilizator'}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}