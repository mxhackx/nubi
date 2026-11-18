import type { Metadata } from "next";

import { NUBI } from "./brand";

export { NUBI };

/* Nubi — métadonnées du site */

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

const SITE_TITLE = "NUBI — Bar · Restaurant · Club à Cotonou";

export const SITE_DESCRIPTION =
  "NUBI est une expérience nocturne premium à Cotonou : gastronomie, cocktails signatures et vie nocturne dans un univers élégant et immersif.";

const VISUEL_DEFAUT = "/images/facade-nuit-large.webp";

const ALT_DEFAUT = "La façade de NUBI illuminée, vue de la rue la nuit";

const PAGES = {
  accueil: {
    path: "/",
    title: { absolute: SITE_TITLE },
    description:
      "Terrasses, table gastronomique et boîte de nuit à Cotonou. NUBI compose à Cotonou une soirée entière : le dîner, les cocktails, la musique, la nuit.",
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
    image: "/images/terrasse-nuit-facade-parasols.webp",
    imageAlt: "Le public devant la façade, en soirée",
  },
  terrasse: {
    path: "/terrasse",
    title: "Les terrasses",
    description:
      "Dehors, en plein air : tables basses, couchers de soleil et première partie de soirée jusqu'à la nuit tombée.",
    image: "/images/terrasse-vue-jour.webp",
    imageAlt: "Les terrasses de NUBI vues de jour",
  },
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
    image: "/images/terrasse-nuit-facade-parasols.webp",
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
    image: "/images/facade-bar-neon-violet-nuit.webp",
    imageAlt: "L'entrée de NUBI la nuit",
  },
  about: {
    path: "/about",
    title: "À propos",
    description:
      "Un lieu à Cotonou, trois ambiances sous une même enseigne : les terrasses, le restaurant et la boîte de nuit de NUBI.",
    image: "/images/facade-nuit-large.webp",
    imageAlt: "La façade de NUBI illuminée, vue de la rue la nuit",
  },
} as const;

type PageKey = keyof typeof PAGES;

function absolute(path: string): string {
  if (/^https?:\/\//.test(path)) {
    return path;
  }

  return `${SITE_ORIGIN}${path === "/" ? "" : path}`;
}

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

  /* Le moule voyage avec le titre */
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

export function slugVersTitre(slug: string): string {
  const mots = slug.replace(/[-_]+/g, " ").trim().split(/\s+/);

  return mots
    .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
    .join(" ");
}

const RETIREES = new Set(["/about", "/privatisation"]);

export const PUBLIC_PATHS: string[] = Object.values(PAGES)
  .map((page) => page.path)
  .filter((path) => !RETIREES.has(path));
