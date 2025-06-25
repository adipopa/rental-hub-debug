// Fișier: src/app/layout.tsx

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Provider from "./Provider";
import Navbar from "./components/Navbar"; // <-- CALEA RELATIVĂ, SIGURĂ
import { Toaster } from 'react-hot-toast'; // <-- IMPORTĂM

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Rental Hub",
  description: "Închiriază orice, de la oricine.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ro">
      <body className={`${inter.className} bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200`}>
        <Provider>
          {/* ADAUGĂM COMPONENTA AICI, ÎN INTERIORUL PROVIDER-ULUI */}
          <Toaster position="top-center" reverseOrder={false} />
          <div className="flex flex-col min-h-screen">
            <header>
              <Navbar />
            </header>
            <main className="flex-grow container mx-auto px-4 py-8">
              {children}
            </main>
            <footer className="text-center py-4 text-sm text-slate-500">
              © {new Date().getFullYear()} Rental Hub. Toate drepturile rezervate.
            </footer>
          </div>
        </Provider>
      </body>
    </html>
  );
}