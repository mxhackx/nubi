import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: { root: path.resolve(__dirname) },
  agentRules: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [{ protocol: "https", hostname: "**.public.blob.vercel-storage.com" }],
  },
  /* Anciennes URLs */
  async redirects() {
    return [
      { source: "/reservation", destination: "/book", permanent: true },
      { source: "/reserver", destination: "/book", permanent: true },
      { source: "/about", destination: "/", permanent: true },
      { source: "/privatisation", destination: "/book?parcours=privatisation", permanent: true },
    ];
  },
};

export default nextConfig;
