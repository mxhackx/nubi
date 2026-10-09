import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /* La racine du projet est le dépôt : sans cela, Turbopack remonte
     jusqu'à /home/ares et y ignore un package-lock étranger. */
  turbopack: { root: __dirname },
  images: {
    formats: ["image/avif"],
  },
};

export default nextConfig;
