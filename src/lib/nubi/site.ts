import type { Metadata } from "next";

import { NUBI } from "./brand";

/* Le nom et la baseline du lieu viennent de `brand.ts`, qui en est déjà la
   source pour le pied de page et l'ouverture. `site.ts` les redonne aux
   gabarits, pour qu'un titre de page ne se construise pas avec une chaîne
   recopiée. */
export { NUBI };

/* =========================================================
   NUBI — MÉTADONNÉES DU SITE

   Une seule source pour ce que les moteurs, les partages et l'écran
   d'accueil d'un téléphone retiennent du lieu. Ce module ne rend rien :
   il fabrique des objets `Metadata` que chaque segment exporte.

   POURQUOI UN FICHIER DE PLUS
   ------------------------------------------------------------------
   Onze pages publiques sont des composants CLIENT (`"use client"`).
   Next ne lit `metadata` que dans un fichier serveur : le titre d'une
   page cliente ne peut donc pas s'écrire dans son `page.tsx`. D'où les
   `layout.tsx` de segment qui l'exportent, et qui se contentent de
   renvoyer `children` — ils n'ajoutent aucune balise au DOM.

   POURQUOI L'ORIGINE EST CALCULÉE
   ------------------------------------------------------------------
   Sans `metadataBase`, les URL absolues (canonical, Open Graph) sont
   simplement absentes du HTML rendu : une carte de partage ne montre
   rien. `NEXT_PUBLIC_APP_URL` est défini en local sur
   `http://localhost:3000` ; le publier comme origine canonique ferait
   pointer chaque partage vers une machine de développement. On prend
   donc d'abord l'hôte de production que Vercel injecte
   (`VERCEL_PROJECT_PRODUCTION_URL`), puis l'URL déclarée seulement si
   elle n'est pas locale, puis le domaine connu du projet.
   Une adresse personnelle (nubi.bj) qui serait branchée plus tard sur
   le projet est détectée toute seule : rien à changer ici.
========================================================= */

const LOCAL = /localhost|127\.0\.0\.1|0\.0\.0\.0|::1/;

function productionOrigin(): string {
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

  if (vercelHost && !LOCAL.test(vercelHost)) {
    return `https://${vercelHost.replace(/^https?:\/\//, "")}`;
  }

  const declared = process.env.NEXT_PUBLIC_APP_URL;

  if (declared && !LOCAL.test(declared)) {
    return declared.replace(/\/+$/, "");
  }

  return "https://nubi-murex.vercel.app";
}

export const SITE_ORIGIN = productionOrigin();

export const SITE_NAME = "NUBI";

export const SITE_TITLE = "NUBI — Bar · Restaurant · Club à Cotonou";

export const SITE_DESCRIPTION =
  "NUBI est une expérience nocturne premium à Cotonou : gastronomie, cocktails signatures et vie nocturne dans un univers élégant et immersif.";

/* Le visuel de la carte de partage, quand une page n'en impose pas un :
   la façade de nuit, c'est-à-dire ce que le lieu montre de lui-même. */
const VISUEL_DEFAUT = "/images/facade-nuit-large.webp";

const ALT_DEFAUT = "La façade de NUBI illuminée, vue de la rue la nuit";

/* Le vocabulaire du site, page par page. `image` reprend le visuel que la
   page affiche déjà en fronton : la carte partagée montre la page, pas une
   photo générique. */
const PAGES = {
  accueil: {
    path: "/",
    title: { absolute: SITE_TITLE },
    description:
      "Terrasses, table gastronomique et boîte de nuit au bord de l'Atlantique. NUBI compose à Cotonou une soirée entière : le dîner, les cocktails, la musique, la nuit.",
    image: "/images/facade-nuit-large.webp",
    imageAlt: "La façade de NUBI illuminée, vue de la rue la nuit",
  },
  carte: {
    path: "/carte",
    title: "La carte",
    description:
      "Cocktails signatures, mezze, tables à partager et vins au verre : ce que le bar et le restaurant servent, section par section.",
    image: "/images/bar-lecture-menu-neon.webp",
    imageAlt: "La carte lue au comptoir, sous un néon violet",
  },
  menu: {
    path: "/menu",
    title: "Le menu complet",
    description:
      "Toute la carte du NUBI avec les prix : cocktails, vins, spiritueux, tapas, grillades, burgers, pizzas et desserts.",
    image: "/images/bar-lecture-menu-neon.webp",
    imageAlt: "La carte lue au comptoir, sous un néon violet",
  },
  blog: {
    path: "/blog",
    title: "À la une",
    description:
      "Les soirées, les tables et les rendez-vous qui rythment la vie du lieu : sélections du mois, invités, dîners et nuits.",
    image: "/images/nubi-exterieur-soiree.webp",
    imageAlt: "Le public devant la façade, en soirée",
  },
  terrasse: {
    path: "/terrasse",
    title: "Les terrasses",
    description:
      "Dehors, face à l'Atlantique : tables basses, couchers de soleil et première partie de soirée jusqu'à la nuit tombée.",
    image: "/images/terrasse-vue-jour.webp",
    imageAlt: "Les terrasses de NUBI vues de jour",
  },
  /* La page n'est plus une promesse de service mais un aveu : elle dit que la
     table ouvre. Les métadonnées suivent le texte rendu (loi du 2026-10-27). */
  restaurant: {
    path: "/restaurant",
    title: "Restaurant gastronomique · ouverture prochaine",
    description:
      "Le restaurant gastronomique de NUBI, à Cotonou, prépare son ouverture : carte, salle et service ne sont pas encore servis. Les Terrasses et la boîte de nuit ouvrent chaque soir.",
    image: "/images/evenement-table-fleurs.webp",
    imageAlt: "Une table dressée pour le dîner au restaurant",
  },
  club: {
    path: "/club",
    title: "La boîte de nuit",
    description:
      "Après minuit, la piste : sélection musicale, néons et nuits jusqu'à l'aube sous l'enseigne NUBI.",
    image: "/images/bar-neon-violet.webp",
    imageAlt: "La piste et les néons violets de la boîte de nuit",
  },
  galerie: {
    path: "/galerie",
    title: "La galerie",
    description:
      "Le lieu en images : la façade de nuit, les terrasses, la salle et la piste, rassemblées dans une seule planche photographique.",
    image: "/images/nubi-exterieur-soiree.webp",
    imageAlt: "Le lieu en soirée, photographié de l'extérieur",
  },
  privatisation: {
    path: "/privatisation",
    title: "Privatisation",
    description:
      "Le lieu entier ou une seule salle, pour un anniversaire, un lancement ou un dîner d'affaires. Ce que NUBI privatise et comment.",
    image: "/images/evenement-table-fleurs.webp",
    imageAlt: "Une table de privatisation dressée dans le lieu",
  },
  book: {
    path: "/book",
    title: "Réserver",
    description:
      "Une date, un univers, une heure. Réserver une table aux terrasses ou au restaurant, une soirée dans la boîte de nuit de NUBI.",
    image: "/images/soiree-terrasse-bar.webp",
    imageAlt: "Une soirée au bar des terrasses",
  },
  contact: {
    path: "/contact",
    title: "Contact",
    description:
      "Réserver, privatiser, demander une information. L'équipe de NUBI répond par téléphone, e-mail et Instagram à Cotonou.",
    image: "/images/facade-nuit-2.webp",
    imageAlt: "L'entrée de NUBI la nuit",
  },
  about: {
    path: "/about",
    title: "À propos",
    description:
      "Un lieu au bord de l'eau, trois ambiances sous une même enseigne : les terrasses, le restaurant et la boîte de nuit de NUBI.",
    image: "/images/facade-nuit-large.webp",
    imageAlt: "La façade de NUBI illuminée, vue de la rue la nuit",
  },
} as const;

export type PageKey = keyof typeof PAGES;

function absolute(path: string): string {
  if (/^https?:\/\//.test(path)) {
    return path;
  }

  return `${SITE_ORIGIN}${path === "/" ? "" : path}`;
}

/* L'objet que Next rend en `<title>`, `<meta name="description">`,
   `<link rel="canonical">` et balises `og:` / `twitter:`. Rien n'est écrit
   à la main dans un `<head>` : tout passe par là, pour qu'une page ne
   puisse pas oublier l'une des quatre. */
export function pageMeta(key: PageKey, overrides?: Metadata): Metadata {
  const page = PAGES[key];

  return {
    ...documentMeta({
      title: page.title,
      description: page.description,
      path: page.path,
      image: page.image ?? VISUEL_DEFAUT,
      imageAlt: page.imageAlt,
    }),
    ...overrides,
  };
}

/* La même chose pour une page dont le titre ne se connaît qu'à la requête :
   une section de la carte, une fiche plat, une fiche événement. Ces segments
   sont des composants serveur et ont donc droit à `generateMetadata` — mais
   ils oubliaient tous le canonical et la carte de partage, qui sont
   précisément ce qui ne change pas d'une page à l'autre. */
export function documentMeta({
  title,
  description,
  path,
  image = VISUEL_DEFAUT,
  imageAlt = ALT_DEFAUT,
}: {
  title: string | { absolute: string };
  description?: string | null;
  path: string;
  image?: string;
  imageAlt?: string;
}): Metadata {
  const shareTitle =
    typeof title === "string" ? `${title} · ${SITE_NAME}` : title.absolute;

  /* LE MOULE VOYAGE AVEC LE TITRE
     ------------------------------------------------------------------
     Next applique `title.template` du parent le plus proche. Un gabarit de
     segment qui ne donne qu'une chaîne — « La carte » — rend bien son titre,
     mais casse le moule pour tous ses enfants : la page « Cocktails » sortait
     nue, sans « · NUBI ».

     Chaque objet produit ici porte donc les trois rôles à la fois :
     `absolute` pour la page qu'il nomme (le suffixe y est déjà écrit),
     `template` pour ses enfants, `default` pour un descendant muet. C'est le
     seul endroit du site où le suffixe s'écrit. */
  const titreResolu: Metadata["title"] = {
    absolute: shareTitle,
    default: shareTitle,
    template: `%s · ${SITE_NAME}`,
  };

  const summary = description?.trim() || SITE_DESCRIPTION;
  const url = absolute(path);
  const picture = absolute(image);

  return {
    title: titreResolu,
    description: summary,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: shareTitle,
      description: summary,
      url,
      siteName: SITE_NAME,
      locale: "fr_FR",
      type: "website",
      images: [
        {
          url: picture,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description: summary,
      images: [
        {
          url: picture,
          alt: imageAlt,
        },
      ],
    },
  };
}

/* Un slug ne se lit pas comme un titre : `nubi-halloween` devient
   « Nubi halloween ». Le lieu n'a pas de nom d'événement en base côté
   serveur — la fiche le charge elle — donc c'est cette lecture qui sort
   dans le partage, et elle reste meilleure que le slug brut. */
export function slugVersTitre(slug: string): string {
  const mots = slug.replace(/[-_]+/g, " ").trim().split(/\s+/);

  return mots
    .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
    .join(" ");
}

/* Les routes que le crawler doit connaître. Les fiches événements sont
   ajoutées à part, depuis la base, dans `sitemap.ts`. */
/* `/about` et `/privatisation` sont retirées le 2026-11-04 : leurs adresses
   redirigent (vers l'accueil et vers le parcours privatisation de `/book`),
   le plan du site ne les annonce donc plus. */
const RETIREES = new Set(["/about", "/privatisation"]);

export const PUBLIC_PATHS: string[] = Object.values(PAGES)
  .map((page) => page.path)
  .filter((path) => !RETIREES.has(path));
