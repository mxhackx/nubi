/* Nubi — seed */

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

const PREMIER_RENDEZ_VOUS = Date.UTC(2026, 8, 19);

const DECALAGE_JOURS =
  Math.max(0, Math.ceil((Date.now() - PREMIER_RENDEZ_VOUS) / (7 * 86_400_000))) * 7;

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

/* Espaces */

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
      "Une terrasse de plein air, pour l'apéritif au couchant et les dîners qui s'étirent.",
    description:
      "Une terrasse de plein air, entre les arbres, pensée pour les soirées de Cotonou : on s'y installe au coucher du soleil, on y reste jusqu'à la nuit.",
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

/* Rendez-vous / à la une */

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

/* Avis */

/* Avis Google du NUBI (collés tels quels ; la note est la moyenne arrondie de Food, Service et Atmosphere) */
const reviews: {
  id: string;
  name: string;
  rating: number;
  content: string;
  publishedAt: Date;
}[] = [
  {
    id: "avis-google-jean-jacques",
    name: "Jean Jacques B.",
    rating: 5,
    content:
      "Superbe endroit sur la route des pêches à Cotonou. Belle espace avec écran géant, spacieux et aéré, les tables ne sont pas les une sur les autres. L'assiete commandée donne envie et ce fut très bon. Pas de frite surgelé ici. Et tout cela en front de mer",
    publishedAt: new Date(Date.UTC(2026, 9, 18, 11)),
  },
  {
    id: "avis-google-patrice",
    name: "Patrice V.",
    rating: 5,
    content:
      "J'y suis allé avec ma copine pour son anniversaire, c'était super. La nourriture était de grande qualité et délicieuse, et le lieu est magnifique, naturellement rafraîchi par le vent de l'océan.",
    publishedAt: new Date(Date.UTC(2026, 7, 20, 11)),
  },
  {
    id: "avis-google-au-top",
    name: "Fatiath A.",
    rating: 4,
    content:
      "Je viens a peine de quitter là.. J'ai trop aimé, la nourriture le service et l'ambiance tout était au top",
    publishedAt: new Date(Date.UTC(2026, 5, 18, 11)),
  },
];

async function seedReviews() {
  for (const review of reviews) {
    const { id, ...data } = {
      ...review,
      status: "PUBLISHED" as const,
    };

    await prisma.review.upsert({
      where: { id },
      update: data,
      create: { id, ...data },
    });
  }

  return reviews.length;
}

/* Galeries */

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
      const mediaId = await media(
        `gallery/${album.slug}/${index}`,
        image,
        altFor(image) ?? `${album.title} ${index + 1} — NUBI`
      );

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

/* Comptes de développement */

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

/* Main */

async function main() {
  const spaceIds = await seedSpaces();
  const menu = await seedMenu(spaceIds);
  const news = await seedNews(spaceIds);
  const reviewCount = await seedReviews();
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
