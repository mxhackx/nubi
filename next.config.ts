import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Les photos envoyées depuis la console vivent sur Vercel Blob : `next/image`
     doit être autorisé à les redimensionner. */
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  /* Les anciennes URLs restent vivables : les liens partagés sur les réseaux
     et dans les bios pointent encore vers /menu et /reservation. */
  async redirects() {
    return [
      { source: "/menu", destination: "/carte", permanent: true },
      { source: "/reservation", destination: "/book", permanent: true },
      { source: "/reserver", destination: "/book", permanent: true },
      /* 2026-11-04 — « À propos » et « Privatisation » sont retirées : la
         première renvoie à l'accueil, la seconde ouvre le parcours
         privatisation de la réservation. */
      { source: "/about", destination: "/", permanent: true },
      { source: "/privatisation", destination: "/book?parcours=privatisation", permanent: true },
    ];
  },
};

export default nextConfig;
