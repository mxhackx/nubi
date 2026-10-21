import type { MetadataRoute } from "next";

import { NUBI, SITE_DESCRIPTION, SITE_NAME } from "@/lib/nubi/site";

/* =========================================================
   MANIFESTE — l'icône et l'écran d'accueil

   Le fichier n'existait pas : ajouté à l'écran d'accueil, le site
   s'ouvrait dans la barre d'adresse du navigateur, sans nom court ni
   icône. Les deux visuels déclarés ici sont déjà servis par Next :
   `src/app/icon.svg` (le monogramme de la charte) et
   `src/app/apple-icon.png`.

   L'icône n'a plus de disque : la loi du 2026-10-21 retire le fond violet,
   qui écrasait la lettre et la faisait disparaître dans un onglet sombre.
   Le N seul, dans le violet clair de la charte, se pose sur l'onglet —
   clair ou sombre — et ressort sur l'un comme sur l'autre. L'écran
   d'accueil, lui, garde un fond : la tuile est blanche, comme le porche
   d'ouverture et comme la page qu'elle ouvre.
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
