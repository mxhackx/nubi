import type { MetadataRoute } from "next";

import { NUBI, SITE_DESCRIPTION, SITE_NAME } from "@/lib/nubi/site";

/* =========================================================
   MANIFESTE — l'icône et l'écran d'accueil

   Le fichier n'existait pas : ajouté à l'écran d'accueil, le site
   s'ouvrait dans la barre d'adresse du navigateur, sans nom court ni
   icône. Les deux visuels déclarés ici sont déjà servis par Next :
   `src/app/icon.svg` (le monogramme de la charte) et
   `src/app/apple-icon.png`.

   L'anneau du monogramme se pose sur l'encre du lieu : c'est la couleur
   de l'ouverture, et celle que l'écran d'accueil retrouve avant la
   première image.
========================================================= */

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
    background_color: "#0A0A0B",
    theme_color: "#0A0A0B",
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
