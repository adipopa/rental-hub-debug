// Fișier: src/app/item/[itemId]/page.tsx (VERSIUNE FINALĂ CU LINK LA PROFIL)

import Image from "next/image";
import Link from "next/link"; // <-- ADAUGAT IMPORTUL
import BookingWidget from "../../components/BookingWidget";
import ContactForm from "../../components/ContactForm";
import { auth } from "@/lib/auth";

// --- TIPURI ---
type ItemDetailsType = {
  _id: string;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  owner: {
    _id: string;
    name: string;
    image: string;
  };
};

type ReviewType = {
  _id: string;
  rating: number; // Presupunem că e itemRating
  comment: string;
  createdAt: string;
  reviewer: {
    name: string;
    image: string;
  };
};

// --- FUNCȚII DE FETCH ---
async function getItemDetails(id: string): Promise<ItemDetailsType | null> {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  try {
    const res = await fetch(`${baseUrl}/api/items?id=${id}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error("Failed to fetch item details:", error);
    return null;
  }
}

async function getItemReviews(id: string): Promise<ReviewType[]> {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  try {
    const res = await fetch(`${baseUrl}/api/reviews?itemId=${id}`, { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error("Failed to fetch reviews:", error);
    return [];
  }
}

// --- COMPONENTA PRINCIPALĂ ---
export default async function ItemDetailsPage({ params }: { params: { itemId: string } }) {
  const session = await auth();
  const [item, reviews] = await Promise.all([
    getItemDetails(params.itemId),
    getItemReviews(params.itemId)
  ]);

  if (!item) {
    return (
      <div className="text-center py-10">
        <h1 className="text-2xl font-bold">Anunț negăsit</h1>
        <p>Ne pare rău, dar anunțul pe care îl cauți nu există sau a fost șters.</p>
      </div>
    );
  }

  const isOwner = session?.user?.id === item.owner._id;
  const averageRating = reviews.length > 0
    ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length
    : 0;

  return (
    <div className="container mx-auto max-w-6xl py-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
      
      {/* Detalii produs & review-uri */}
      <div className="lg:col-span-2 space-y-8">
        {/* Card produs */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl overflow-hidden">
          <div className="relative h-64 md:h-96 w-full bg-slate-200 dark:bg-slate-700">
            {item.imageUrl && (
              <Image src={item.imageUrl} alt={item.title} fill className="object-cover" priority />
            )}
          </div>
          <div className="p-6 md:p-8">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">{item.title}</h1>
            {item.owner && (
              <div className="flex items-center mt-6 border-y border-slate-200 dark:border-slate-700 py-4">
                <Image src={item.owner.image} alt={item.owner.name} width={48} height={48} className="rounded-full" />
                <div className="ml-4">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Oferit de</p>
                  {/* AICI ESTE MODIFICAREA */}
                  <Link href={`/utilizator/${item.owner._id}`} className="font-semibold text-slate-800 dark:text-slate-200 hover:underline">
                    {item.owner.name}
                  </Link>
                </div>
              </div>
            )}
            <div className="mt-6">
              <h2 className="text-xl font-semibold mb-2">Descriere</h2>
              <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{item.description}</p>
            </div>
            <div className="mt-4 p-2 bg-yellow-100 text-yellow-800 rounded text-xs">
              {/* DEBUG vizual temporar pentru identificare user/proprietar */}
              <div>User curent: {session?.user?.id} ({session?.user?.name})</div>
              <div>Proprietar: {item.owner._id} ({item.owner.name})</div>
              <div>isOwner: {String(isOwner)}</div>
              <div>Session: {session ? 'EXISTĂ' : 'NU'}</div>
            </div>
            {/* Formular de contact doar pentru useri logați care NU sunt proprietari */}
            {session && !isOwner && (
              <ContactForm ownerId={item.owner._id} itemId={item._id} />
            )}
          </div>
        </div>

        {/* Card review-uri */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 md:p-8">
          <div className="flex items-baseline gap-4 mb-6">
            <h2 className="text-2xl font-semibold">Review-uri ({reviews.length})</h2>
            {averageRating > 0 && (
              <div className="flex items-center">
                <span className="text-yellow-400 text-xl">★</span>
                <span className="font-bold text-lg ml-1">{averageRating.toFixed(1)}</span>
              </div>
            )}
          </div>
          <div className="space-y-6">
            {reviews.length > 0 ? reviews.map(review => (
              <div key={review._id} className="flex gap-4 border-t border-slate-200 dark:border-slate-700 pt-6 first:border-t-0 first:pt-0">
                <Image src={review.reviewer.image} alt={review.reviewer.name} width={40} height={40} className="rounded-full h-10 w-10" />
                <div>
                  <div className="flex items-center gap-3">
                    <p className="font-bold">{review.reviewer.name}</p>
                    <p className="text-yellow-400">
                      {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                    </p>
                  </div>
                  <p className="mt-1">{review.comment}</p>
                  <p className="text-xs text-slate-500 mt-1">{new Date(review.createdAt).toLocaleDateString('ro-RO')}</p>
                </div>
              </div>
            )) : <p className="text-slate-500">Acest produs nu are încă niciun review.</p>}
          </div>
        </div>
      </div>

      {/* Widget de rezervare */}
      <div className="lg:col-span-1">
        {item.owner && (
          <BookingWidget 
            pricePerDay={item.price} 
            itemId={item._id} 
            ownerId={item.owner._id} 
          />
        )}
      </div>
    </div>
  );
}