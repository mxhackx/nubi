import type { MetadataRoute } from "next";

import { SITE_ORIGIN } from "@/lib/nubi/site";

/* =========================================================
   ROBOTS

   Ce que le crawler a le droit de voir : le lieu, ses pages, ses
   cartes. Pas le back-office, pas les routes d'API, pas les pages de
   service (session, réservation en cours de remplissage).

   Le fichier n'existait pas : `/robots.txt` retombait sur la page
   introuvable, qui répondait 200 en HTML et se déclarait `noindex` —
   c'est-à-dire l'inverse exact de ce qu'on veut pour un site qui veut
   être trouvé.
========================================================= */

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/login", "/register"],
      },
    ],
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
    host: SITE_ORIGIN,
  };
}
