import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Les anciennes URLs restent vivables : les liens partagés sur les réseaux
     et dans les bios pointent encore vers /menu et /reservation. */
  async redirects() {
    return [
      { source: "/menu", destination: "/carte", permanent: true },
      { source: "/reservation", destination: "/book", permanent: true },
      { source: "/reserver", destination: "/book", permanent: true },
    ];
  },
};

export default nextConfig;
