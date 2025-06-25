// Fișier: next.config.mjs

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // Pentru pozele de profil de la Google
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
      // ADAUGĂ ACEASTĂ SECȚIUNE PENTRU CLOUDINARY
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
    ],
  },
};

export default nextConfig;