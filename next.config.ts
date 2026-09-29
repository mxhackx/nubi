import type { NextConfig } from "next";

/* Les anciennes URLs restent vivables : les liens partagés sur les réseaux
   et dans les bios pointent encore vers /menu et /reservation. Chaque
   redirection est écrite pour les deux langues, le préfixe /en n'étant
   jamais ajouté automatiquement ici. */
const LEGACY = [
  { from: "/menu", to: "/carte" },
  { from: "/reservation", to: "/book" },
  { from: "/reserver", to: "/book" },
  { from: "/events", to: "/blog" },
];

const nextConfig: NextConfig = {
  async redirects() {
    return LEGACY.flatMap(({ from, to }) => [
      { source: from, destination: to, permanent: true },
      { source: `/en${from}`, destination: `/en${to}`, permanent: true },
    ]);
  },
};

export default nextConfig;
