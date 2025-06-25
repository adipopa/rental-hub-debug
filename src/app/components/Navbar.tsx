// Fișier: src/components/Navbar.tsx (VERSIUNE FINALĂ CU LINK LA PROFIL)
"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";

export default function Navbar() {
  const { data: session, status } = useSession();

  return (
    <nav className="bg-white dark:bg-slate-800 shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo-ul care duce la homepage */}
        <Link href="/" className="text-2xl font-bold text-blue-600 dark:text-blue-400">
          RentalHub
        </Link>
        
        <div className="flex items-center gap-4">
          {/* Afișează 'Se încarcă...' cât timp se verifică sesiunea */}
          {status === 'loading' && <div className="text-sm">Se încarcă...</div>}

          {/* Afișează butonul de Login dacă utilizatorul nu este autentificat */}
          {status === 'unauthenticated' && (
            <button
              onClick={() => signIn('google')}
              className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Login cu Google
            </button>
          )}

          {/* Afișează meniul utilizatorului dacă este autentificat */}
          {status === 'authenticated' && session?.user && (
            <div className="flex items-center gap-4">
              <Link href="/mesaje" className="text-sm font-semibold hover:text-blue-500">
                Mesaje
              </Link>

              <Link href="/adauga-anunt" className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                Adaugă Anunț
              </Link>
              
              {/* Imaginea de profil este acum un link către pagina de profil */}
              {session.user.image && (
                <Link href="/profil" title="Profilul meu">
                  <Image
                    src={session.user.image}
                    alt={session.user.name || 'Avatar'}
                    width={40}
                    height={40}
                    className="rounded-full cursor-pointer hover:opacity-90 transition-opacity"
                  />
                </Link>
              )}

              <button
                onClick={() => signOut()}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}