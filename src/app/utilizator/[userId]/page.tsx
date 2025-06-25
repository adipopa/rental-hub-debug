// Fișier: src/app/utilizator/[userId]/page.tsx (VERSIUNE FINALĂ REPARATĂ)

import Image from "next/image";
import ItemCard from "../../components/ItemCard"; // Cale relativă sigură

type ProfileData = {
  user: {
    name: string;
    image: string;
    createdAt: string; // Acum primim direct un string formatat
  };
  items: {
    _id: string;
    title: string;
    price: number;
    imageUrl: string;
    owner: { name: string; image: string; };
  }[];
  reviewsCount: number;
  averageRating: number;
};

async function getProfileData(userId: string): Promise<ProfileData | null> {
  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  try {
    const res = await fetch(`${baseUrl}/api/profile/${userId}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error("Eroare la preluarea datelor de profil:", error);
    return null;
  }
}

export default async function UserProfilePage({ params }: { params: { userId: string } }) {
  const data = await getProfileData(params.userId);

  if (!data) {
    return <div className="text-center py-10">Utilizator negăsit.</div>;
  }
  
  const { user, items, reviewsCount, averageRating } = data;

  return (
    <div className="container mx-auto">
      {/* Antet Profil */}
      <div className="flex flex-col md:flex-row items-center gap-8 p-8 bg-white dark:bg-slate-800 rounded-lg shadow-md mb-12">
        <Image
          src={user.image}
          alt={user.name}
          width={128}
          height={128}
          className="rounded-full border-4 border-blue-500"
        />
        <div>
          <h1 className="text-4xl font-bold">{user.name}</h1>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-slate-500 dark:text-slate-400">
            {/* REPARAȚIA AICI: Afișăm direct data formatată */}
            <span>Membru din: {user.createdAt}</span>
            
            {/* Verificăm dacă există review-uri înainte de a afișa rating-ul */}
            {reviewsCount > 0 ? (
              <span className="flex items-center gap-1">
                <span className="text-yellow-400 text-xl">★</span>
                <span className="font-bold">{averageRating.toFixed(1)}</span>
                <span>({reviewsCount} review-uri)</span>
              </span>
            ) : (
                <span>Fără review-uri</span>
            )}
          </div>
        </div>
      </div>

      {/* Anunțurile Utilizatorului */}
      <div>
        <h2 className="text-2xl font-semibold mb-6">Anunțuri postate de {user.name}</h2>
        {items.length === 0 ? (
          <p>Acest utilizator nu are niciun anunț postat.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((item) => (
              <ItemCard key={item._id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}