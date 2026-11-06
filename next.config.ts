import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  /* Un package-lock.json traîne dans le dossier parent : sans racine
     explicite, Turbopack le prend pour celle du projet. */
  turbopack: { root: path.resolve(__dirname) },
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
