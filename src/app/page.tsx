// Fișier: src/app/page.tsx (VERSIUNE FINALĂ CU LANDING PAGE)
'use client';

import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20">
      <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight">
        Închiriază Orice.<br />
        <span className="text-blue-600 dark:text-blue-400">Câștigă Bani.</span>
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
        Rental Hub este comunitatea unde poți închiria obiectele de care ai nevoie, direct de la oameni din orașul tău, sau poți face bani din lucrurile pe care nu le folosești zilnic.
      </p>
      <div className="mt-10 flex flex-col sm:flex-row gap-4">
        <Link 
          href="/anunturi" 
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
        >
          Explorează Anunțuri
        </Link>
        <Link 
          href="/adauga-anunt" 
          className="bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600 font-bold py-3 px-8 rounded-lg text-lg transition-colors"
        >
          Publică un Anunț
        </Link>
      </div>
    </div>
  );
}