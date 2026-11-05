/* =========================================================
   NUBI — SEED

   Le seed reprend le contenu déjà publié sur le site (carte,
   rendez-vous, avis, galeries) et l'injecte dans PostgreSQL pour
   que les pages publiques puissent le relire via les routes /api.

   Il est idempotent : chaque ligne est rattachée à un pathname de
   Media stable, donc une ré-exécution met à jour sans dupliquer.

   Exécution : npx prisma db seed
========================================================= */

import "dotenv/config";
import { statSync } from "node:fs";
import { basename, join } from "node:path";

import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

import {
  NIGHT_GALLERY,
  NUBI_IMAGES,
  TABLE_GALLERY,
  TERRACE_GALLERY,
  altFor,
} from "../src/lib/nubi/images";
import { menuSections } from "../src/lib/nubi/menu";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL est absent : impossible de déterminer la base à alimenter.");
}

/* Garde-fou : le seed injecte du contenu de démonstration. Il refuse
   une base distante sauf demande explicite, pour ne jamais écrire sur
   une base de production par erreur. */
const host = new URL(connectionString).hostname;

if (!["localhost", "127.0.0.1", "::1"].includes(host) && process.env.SEED_ALLOW_REMOTE !== "1") {
  throw new Error(
    `Seed refusé sur « ${host} ». Visez la base locale de développement, ou posez SEED_ALLOW_REMOTE=1 en connaissance de cause.`
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const PUBLIC_DIR = join(process.cwd(), "public");

/* Les rendez-vous du seed sont écrits à partir du 19 septembre 2026. Pour
   qu'une base de dev ne montre jamais une programmation déjà passée, tout est
   décalé : le premier tombe à la prochaine occurrence de son jour de la semaine. */
const PREMIER_RENDEZ_VOUS = Date.UTC(2026, 8, 19);
/* Multiple de 7 : un vendredi reste un vendredi (le lundi, le lieu est fermé). */
const DECALAGE_JOURS =
  Math.max(0, Math.ceil((Date.now() - PREMIER_RENDEZ_VOUS) / (7 * 86_400_000))) * 7;

/* Cotonou est en UTC+1 toute l'année : les horaires du lieu sont
   convertis ici plutôt que laissés au fuseau de la machine. */
function cotonou(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute = 0
) {
  return new Date(Date.UTC(year, month - 1, day + DECALAGE_JOURS, hour - 1, minute));
}

async function media(key: string, url: string, alt: string) {
  const pathname = `nubi/seed/${key}.webp`;
  const size = statSync(join(PUBLIC_DIR, url)).size;

  const row = await prisma.media.upsert({
    where: { pathname },
    update: { url, alt, size },
    create: {
      pathname,
      url,
      alt,
      size,
      filename: basename(url),
      mimeType: "image/webp",
      type: "IMAGE",
    },
    select: { id: true },
  });

  return row.id;
}

/* =========================================================
   ESPACES
========================================================= */

const spaces = [
  {
    type: "RESTAURANT" as const,
    slug: "restaurant",
    name: "Le restaurant gastronomique",
    shortDescription:
      "Une cuisine précise, instinctive et généreuse.",
    description:
      "Une cuisine contemporaine où le produit, le feu et le temps composent une expérience pensée jusque dans les moindres détails.",
    image: NUBI_IMAGES.evenementGrandeTable,
    location: "Togbin · Route des Pêches · Cotonou",
    position: 1,
  },
  {
    type: "TERRASSE" as const,
    slug: "terrasse",
    name: "Les terrasses",
    shortDescription:
      "Une terrasse de plein air face à l'eau, pour l'apéritif au couchant et les dîners qui s'étirent.",
    description:
      "Une terrasse de plein air, entre les arbres et la mer, pensée pour les soirées de Cotonou : on s'y installe au coucher du soleil, on y reste jusqu'à la nuit.",
    image: NUBI_IMAGES.terrasseCabanesAlignees,
    location: "Route des Pêches · Togbin · Cotonou",
    position: 2,
  },
  {
    type: "BOITE" as const,
    slug: "nuit",
    name: "La boîte de nuit",
    shortDescription:
      "Quand la terrasse s'éteint, le bar s'allume et la nuit prend le relais.",
    description:
      "Musique, silhouettes, lumière ambrée et énergie : le bar prend le relais et la soirée se prolonge jusqu'à trois heures du matin.",
    image: NUBI_IMAGES.salleNeonEscaliers,
    location: "Togbin · Route des Pêches · Cotonou",
    position: 3,
  },
];

/* Une section de la carte appartient à l'univers qui la sert. */
const sectionSpace: Record<string, "BOITE" | "RESTAURANT"> = {
  cocktails: "BOITE",
  "la-table": "RESTAURANT",
};

async function seedSpaces() {
  const byType = new Map<string, string>();

  for (const space of spaces) {
    const imageId = await media(
      `space/${space.type.toLowerCase()}`,
      space.image,
      `${space.name} — NUBI`
    );

    const row = await prisma.space.upsert({
      where: { type: space.type },
      update: {
        slug: space.slug,
        name: space.name,
        description: space.description,
        shortDescription: space.shortDescription,
        location: space.location,
        position: space.position,
        isActive: true,
        imageId,
      },
      create: {
        slug: space.slug,
        name: space.name,
        type: space.type,
        description: space.description,
        shortDescription: space.shortDescription,
        location: space.location,
        position: space.position,
        imageId,
      },
    });

    byType.set(space.type, row.id);
  }

  return byType;
}

async function seedMenu(spaceIds: Map<string, string>) {
  let sections = 0;
  let items = 0;

  for (const section of menuSections) {
    const spaceType = sectionSpace[section.slug];
    const spaceId = spaceIds.get(spaceType);

    if (!spaceId) {
      throw new Error(`Espace introuvable pour la section ${section.slug}`);
    }

    const sectionImageId = await media(
      `section/${spaceType.toLowerCase()}/${section.slug}`,
      section.image,
      `${section.title} — NUBI`
    );

    const { id: sectionId } = await prisma.menuSection.upsert({
      where: { spaceId_slug: { spaceId, slug: section.slug } },
      update: {
        title: section.title,
        subtitle: section.subtitle,
        number: section.number,
        intro: section.intro,
        imageId: sectionImageId,
        position: Number(section.number),
        isActive: true,
      },
      create: {
        spaceId,
        slug: section.slug,
        title: section.title,
        subtitle: section.subtitle,
        number: section.number,
        intro: section.intro,
        imageId: sectionImageId,
        position: Number(section.number),
      },
    });

    sections += 1;

    for (const [index, item] of section.items.entries()) {
      const imageId = await media(
        `menu/${section.slug}/${item.slug}`,
        item.image,
        `${item.name} — NUBI`
      );

      await prisma.menuItem.upsert({
        where: { sectionId_slug: { sectionId, slug: item.slug } },
        update: {
          name: item.name,
          description: item.description,
          details: item.details ?? null,
          ingredients: item.ingredients ?? [],
          preparation: item.preparation ?? null,
          note: item.note ?? null,
          family: item.categoryLabel,
          /* Pas de prix en ligne : la carte imprimée fait foi. */
          price: item.price ?? null,
          currency: item.currency,
          imageId,
          position: index,
          isAvailable: true,
        },
        create: {
          sectionId,
          slug: item.slug,
          name: item.name,
          description: item.description,
          details: item.details ?? null,
          ingredients: item.ingredients ?? [],
          preparation: item.preparation ?? null,
          note: item.note ?? null,
          family: item.categoryLabel,
          price: item.price ?? null,
          currency: item.currency,
          imageId,
          position: index,
        },
      });

      items += 1;
    }
  }

  return { sections, items };
}

/* =========================================================
   RENDEZ-VOUS / À LA UNE
========================================================= */

type SeedEvent = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body: string[];
  start: Date;
  end: Date;
  image: string;
  spaceType?: "RESTAURANT" | "TERRASSE" | "BOITE";
  featured?: boolean;
};

const events: SeedEvent[] = [
  {
    slug: "nubi-sunset",
    title: "NUBI Sunset",
    category: "Sunset",
    excerpt: "Une fin de journée entre cuisine, musique et lumière dorée au NUBI.",
    body: [
      "Une fin de journée entre cuisine, musique et lumière dorée au NUBI.",
      "Chaque semaine, NUBI ralentit le temps lorsque le soleil commence à disparaître. La terrasse se remplit, les premiers cocktails arrivent et la musique accompagne progressivement le changement de lumière.",
      "NUBI Sunset est pensé comme un moment de transition : un rendez-vous entre la fin de journée et le début de la nuit, entre une table, quelques verres et une programmation musicale qui évolue au fil des heures.",
      "Venez simplement profiter du coucher de soleil ou prolonger l'expérience autour de la table. L'entrée est libre et les réservations restent recommandées pour les groupes et les tables.",
    ],
    start: cotonou(2026, 9, 19, 18),
    end: cotonou(2026, 9, 19, 23),
    image: NUBI_IMAGES.soireeTerrasseBar,
    spaceType: "TERRASSE",
    featured: true,
  },
  {
    slug: "nubi-live",
    title: "NUBI Live",
    category: "Live",
    excerpt: "Une soirée live autour de la musique, des cocktails et de la cuisine NUBI.",
    body: [
      "Une soirée live autour de la musique, des cocktails et de la cuisine NUBI.",
      "NUBI Live réunit musique et gastronomie dans une atmosphère pensée pour prendre son temps. La programmation laisse une place centrale aux artistes et aux rencontres.",
      "Installez-vous autour d'une table, commandez quelques assiettes à partager et laissez la soirée évoluer au rythme du live.",
      "L'événement est accessible librement dans la limite des places disponibles. Pour dîner pendant la soirée, nous recommandons de réserver votre table à l'avance.",
    ],
    start: cotonou(2026, 9, 20, 19),
    end: cotonou(2026, 9, 21, 0),
    image: NUBI_IMAGES.soireeBarHote,
    spaceType: "RESTAURANT",
  },
  {
    slug: "sunday-table",
    title: "Sunday Table",
    category: "Dining",
    excerpt: "Une grande table du dimanche pensée autour du partage et de la gastronomie.",
    body: [
      "Une grande table du dimanche pensée autour du partage et de la gastronomie.",
      "Le dimanche chez NUBI se construit autour de la table. Une journée pour manger, discuter, écouter de la musique et prendre le temps de rester encore un peu.",
      "Sunday Table propose une expérience plus lente, avec une sélection de plats à partager et une carte pensée pour accompagner toute l'après-midi.",
      "Les tables étant limitées, la réservation est recommandée pour profiter pleinement de l'expérience.",
    ],
    start: cotonou(2026, 9, 27, 12),
    end: cotonou(2026, 9, 27, 18),
    image: NUBI_IMAGES.evenementGrandeTable,
    spaceType: "RESTAURANT",
  },
  {
    slug: "nubi-afterwork",
    title: "NUBI Afterwork",
    category: "Live",
    excerpt: "Le rendez-vous du vendredi pour commencer le week-end autour d'un verre.",
    body: [
      "Le rendez-vous du vendredi pour commencer le week-end autour d'un verre.",
      "Après le travail, la terrasse et le bar enchaînent : sélection musicale, cocktails et assiettes à partager jusqu'à la fin de soirée.",
    ],
    start: cotonou(2026, 10, 2, 18),
    end: cotonou(2026, 10, 2, 23),
    image: NUBI_IMAGES.soireeNeon2,
    spaceType: "BOITE",
  },
  {
    slug: "nubi-dinner",
    title: "NUBI Dinner",
    category: "Dining",
    excerpt: "Une soirée dédiée à la table, aux assiettes et aux rencontres.",
    body: [
      "Une soirée dédiée à la table, aux assiettes et aux rencontres.",
      "Une soirée dédiée à la table, aux assiettes et aux rencontres, avec une carte pensée pour se partager.",
    ],
    start: cotonou(2026, 10, 3, 19),
    end: cotonou(2026, 10, 4, 0),
    image: NUBI_IMAGES.soireeBarHote2,
    spaceType: "RESTAURANT",
  },
  {
    slug: "nubi-sunset-octobre",
    title: "NUBI Sunset",
    category: "Sunset",
    excerpt: "Le coucher de soleil, une sélection musicale et l'atmosphère NUBI.",
    body: [
      "Le coucher de soleil, une sélection musicale et l'atmosphère NUBI.",
      "Une nouvelle saison de sunsets sur la terrasse : la lumière descend, les verres arrivent et la musique suit le mouvement.",
    ],
    start: cotonou(2026, 10, 9, 18),
    end: cotonou(2026, 10, 9, 23),
    image: NUBI_IMAGES.soireeCocktailTerrasse,
    spaceType: "TERRASSE",
  },
  {
    slug: "nubi-private",
    title: "NUBI Private",
    category: "Private",
    excerpt: "Une expérience privée dans un cadre pensé pour les grandes occasions.",
    body: [
      "Une expérience privée dans un cadre pensé pour les grandes occasions.",
      "Le lieu se privatise pour les anniversaires, les lancements et les dîners de groupe, avec une organisation et une carte pensées pour l'occasion.",
    ],
    start: cotonou(2026, 10, 10, 19),
    end: cotonou(2026, 10, 11, 1),
    /* Photo rendue le 2026-10-28 (« NUBI private et NUBI halloween, change
       les photos ») : la table privée dressée pour l'occasion. Le tapis rouge
       de pré-ouverture se retrouvait sous les deux rendez-vous. */
    image: NUBI_IMAGES.evenementDecorFleurs,
    spaceType: "RESTAURANT",
  },
  {
    slug: "nubi-special",
    title: "NUBI Special",
    category: "Special",
    excerpt: "Une édition spéciale imaginée autour d'une programmation exceptionnelle.",
    body: [
      "Une édition spéciale imaginée autour d'une programmation exceptionnelle.",
      "Une édition spéciale, entre programmation musicale prolongée et menu pensé pour la soirée.",
    ],
    start: cotonou(2026, 10, 17, 19),
    end: cotonou(2026, 10, 18, 0),
    image: NUBI_IMAGES.soireeNeon4,
    spaceType: "BOITE",
  },
  {
    slug: "nubi-after-dark",
    title: "NUBI After Dark",
    category: "Nightlife",
    excerpt: "Une nuit pensée autour de la musique, des cocktails et de l'énergie NUBI.",
    body: [
      "Une nuit pensée autour de la musique, des cocktails et de l'énergie NUBI.",
      "À la tombée de la nuit, NUBI entre dans une autre dimension. Les lumières changent, la musique prend plus de place et la terrasse devient le point de départ d'une longue soirée.",
      "L'accès est libre. Les réservations sont disponibles pour celles et ceux qui souhaitent dîner avant de prolonger la soirée.",
    ],
    start: cotonou(2026, 10, 18, 21),
    end: cotonou(2026, 10, 19, 2),
    image: NUBI_IMAGES.soireeNeon5,
    spaceType: "BOITE",
  },
  {
    slug: "nubi-halloween",
    title: "NUBI Halloween",
    category: "Special",
    excerpt: "Une nuit hors du temps. Dress code, musique et expérience immersive.",
    body: [
      "Une nuit hors du temps. Dress code, musique et expérience immersive.",
      "Le 31 octobre, NUBI joue la carte du cinématographique : dress code, décor travaillé et une programmation qui tient jusqu'au bout de la nuit.",
    ],
    start: cotonou(2026, 10, 31, 20),
    end: cotonou(2026, 11, 1, 3),
    /* PHOTO RENDUE LE 2026-10-28, même passe que « NUBI Private » : la salle
       sous le néon, robe noire et verre en main, soit le « dress code » que
       le texte annonce. Le tapis rouge de pré-ouverture ne reste qu'ici. */
    image: NUBI_IMAGES.soireeNeon3,
    spaceType: "BOITE",
    featured: true,
  },
];

async function seedNews(spaceIds: Map<string, string>) {
  for (const event of events) {
    const imageId = await media(
      `news/${event.slug}`,
      event.image,
      `${event.title} — NUBI`
    );

    const data = {
      title: event.title,
      excerpt: event.excerpt,
      content: event.body.join("\n\n"),
      category: event.category,
      featured: event.featured ?? false,
      imageId,
      eventStartAt: event.start,
      eventEndAt: event.end,
      publishedAt: event.start,
      status: "PUBLISHED" as const,
      spaceId: event.spaceType ? spaceIds.get(event.spaceType) ?? null : null,
    };

    await prisma.news.upsert({
      where: { slug: event.slug },
      update: data,
      create: { slug: event.slug, ...data },
    });
  }

  return events.length;
}

/* =========================================================
   AVIS
========================================================= */

const reviews = [
  {
    name: "Sarah A.",
    spaceType: "RESTAURANT" as const,
    rating: 5,
    content:
      "Une atmosphère complètement différente de ce qu'on peut trouver à Cotonou. On vient pour dîner et finalement on reste toute la nuit.",
  },
  {
    name: "Kevin M.",
    spaceType: "BOITE" as const,
    rating: 5,
    content:
      "Le lieu change complètement entre le début de soirée et la nuit. L'ambiance est incroyable.",
  },
  {
    name: "Mélanie D.",
    spaceType: "TERRASSE" as const,
    rating: 4,
    content:
      "La terrasse est magnifique, la cuisine est soignée et le service crée vraiment une expérience.",
  },
];

async function seedReviews(spaceIds: Map<string, string>) {
  for (const review of reviews) {
    const data = {
      name: review.name,
      content: review.content,
      rating: review.rating,
      status: "PUBLISHED" as const,
      publishedAt: cotonou(2026, 9, 1, 12),
      spaceId: spaceIds.get(review.spaceType) ?? null,
    };

    await prisma.review.upsert({
      where: { id: `review-${review.name.replace(/\W+/g, "-").toLowerCase()}` },
      update: data,
      create: { id: `review-${review.name.replace(/\W+/g, "-").toLowerCase()}`, ...data },
    });
  }

  return reviews.length;
}

/* =========================================================
   GALERIES
========================================================= */

const albums = [
  {
    slug: "terrasse",
    spaceType: "TERRASSE" as const,
    title: "Les terrasses",
    description: "Lumière du jour, cabanes et couchers de soleil sur la Route des Pêches.",
    images: TERRACE_GALLERY,
  },
  {
    slug: "la-table",
    spaceType: "RESTAURANT" as const,
    title: "Le restaurant gastronomique",
    description: "Les assiettes, les grandes tablées et les fleurs du NUBI.",
    images: TABLE_GALLERY,
  },
  {
    slug: "la-nuit",
    spaceType: "BOITE" as const,
    title: "La boîte de nuit",
    description: "Néons, comptoir et silhouettes jusqu'au bout de la soirée.",
    images: NIGHT_GALLERY,
  },
];

async function seedGallery(spaceIds: Map<string, string>) {
  let images = 0;

  for (const album of albums) {
    const spaceId = spaceIds.get(album.spaceType)!;
    const coverImageId = await media(
      `gallery/${album.slug}/cover`,
      album.images[0],
      altFor(album.images[0]) ?? `${album.title} — NUBI`
    );

    const { id: albumId } = await prisma.galleryAlbum.upsert({
      where: { spaceId_slug: { spaceId, slug: album.slug } },
      update: {
        title: album.title,
        description: album.description,
        coverImageId,
        position: albums.indexOf(album) + 1,
        isActive: true,
      },
      create: {
        spaceId,
        slug: album.slug,
        title: album.title,
        description: album.description,
        coverImageId,
        position: albums.indexOf(album) + 1,
      },
    });

    for (const [index, image] of album.images.entries()) {
      /* La légende se lit par identité de fichier (`IMAGE_ALTS`), pas par rang :
         un cadre déplacé dans l'album garde la phrase qui le décrit. Le rang ne
         sert que de repli pour un visuel qui n'a pas encore de légende. */
      const mediaId = await media(
        `gallery/${album.slug}/${index}`,
        image,
        altFor(image) ?? `${album.title} ${index + 1} — NUBI`
      );

      /* Le lien Media est 1:1 (`mediaId` unique) : une ligne par visuel.
         L'identité d'un cadre est donc le média, PAS son rang — un album
         réordonné dans la console peut avoir déplacé le média d'un rang à
         l'autre, et un `update` par position tentait alors d'écrire un
         `mediaId` déjà porté par une autre ligne (contrainte unique). On
         upsert par `mediaId` : le cadre retrouve sa place canonique sans
         jamais violer l'unicité. */
      await prisma.galleryImage.upsert({
        where: { mediaId },
        update: { albumId, position: index, isActive: true },
        create: { albumId, mediaId, position: index },
      });

      images += 1;
    }
  }

  return { albums: albums.length, images };
}

/* =========================================================
   COMPTES DE DÉVELOPPEMENT
========================================================= */

async function seedAccounts() {
  if (process.env.NODE_ENV === "production") {
    console.log("Comptes de développement ignorés en production.");
    return null;
  }

  if (process.env.SEED_SKIP_ACCOUNTS === "1") {
    console.log("Comptes de développement ignorés (SEED_SKIP_ACCOUNTS=1).");
    return null;
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@nubi.local";
  const userEmail = process.env.SEED_USER_EMAIL ?? "client@nubi.local";
  /* Le mot de passe de démonstration ne sert qu'en local : sur une base
     distante, il faut le poser soi-même, sinon un compte admin connu de
     tous serait créé en production. */
  if (!["localhost", "127.0.0.1", "::1"].includes(host) && !process.env.SEED_ADMIN_PASSWORD) {
    throw new Error("SEED_ADMIN_PASSWORD est requis pour alimenter une base distante.");
  }
  const password = process.env.SEED_ADMIN_PASSWORD ?? "nubi-dev-seed";
  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.admin.upsert({
    where: { email: adminEmail },
    update: { name: "Admin NUBI", isActive: true },
    create: { email: adminEmail, name: "Admin NUBI", passwordHash },
  });

  const user = await prisma.user.upsert({
    where: { email: userEmail },
    update: { name: "Client NUBI", isActive: true },
    create: { email: userEmail, name: "Client NUBI", passwordHash },
  });

  return { admin: admin.email, user: user.email, password };
}

/* =========================================================
   MAIN
========================================================= */

async function main() {
  const spaceIds = await seedSpaces();
  const menu = await seedMenu(spaceIds);
  const news = await seedNews(spaceIds);
  const reviewCount = await seedReviews(spaceIds);
  const gallery = await seedGallery(spaceIds);
  const accounts = await seedAccounts();

  console.log(
    [
      `Espaces      : ${spaceIds.size}`,
      `Carte        : ${menu.sections} sections · ${menu.items} références`,
      `À la une     : ${news} rendez-vous publiés`,
      `Avis         : ${reviewCount} publiés`,
      `Galeries     : ${gallery.albums} albums · ${gallery.images} visuels`,
      accounts
        ? `Comptes dev  : ${accounts.admin} / ${accounts.user} (mot de passe : ${accounts.password})`
        : "Comptes dev  : ignorés",
    ].join("\n")
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
