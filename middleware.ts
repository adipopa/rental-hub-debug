import { auth } from "@/app/lib/auth";
import { NextResponse } from "next/server";

export default auth((req: any) => {
  const { pathname } = req.nextUrl;
  // Dacă utilizatorul încearcă să acceseze panoul de admin
  if (pathname.startsWith('/admin')) {
    // Dacă nu este logat SAU nu are rolul de 'admin'
    if (!req.auth || req.auth.user?.role !== 'admin') {
      // Redirecționăm la pagina principală
      return NextResponse.redirect(new URL('/', req.url));
    }
  }
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
