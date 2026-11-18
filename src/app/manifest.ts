import type { MetadataRoute } from "next";

import { NUBI, SITE_DESCRIPTION, SITE_NAME } from "@/lib/nubi/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${NUBI.name} — ${NUBI.baseline} à Cotonou`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#FFFFFF",
    theme_color: "#FFFFFF",
    lang: "fr",
    dir: "ltr",
    categories: ["lifestyle", "food", "entertainment"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
    shortcuts: [
      {
        name: "Réserver",
        short_name: "Réserver",
        url: "/book",
      },
      {
        name: "La carte",
        short_name: "Carte",
        url: "/carte",
      },
      {
        name: "À la une",
        short_name: "À la une",
        url: "/blog",
      },
    ],
  };
}
