/* =========================================================
   UNE SOIRÉE NEUVE AVEC JAUGE — ordre du 2026-10-30

   « il faut pouvoir mettre une limite de réservation et pour certains
   événements la possibilité de s'inscrire à l'événement avec des limites
   d'inscriptions. tu peux créer un nouveau événement pour ça »

   La jauge existe (`News.registrationCapacity`, loi du 30-10) mais AUCUNE
   soirée ne la porte en base : la démo demande un rendez-vous qui la porte.
   Celui-ci se range dans `Dining`, qui est dans `CATEGORIES_SUR_INSCRIPTION`
   — la rubrique décide de l'ouverture du formulaire, la colonne décide du
   nombre de places.

   ÉCRITURE PAR IDENTITÉ, JAMAIS PAR POSITION : la ligne se reconnaît à son
   `slug`, et le `Media` à son `pathname`. Une ré-exécution met à jour, elle
   ne duplique pas — même loi que le seed.

   Les dates sont écrites en UTC et lues à Cotonou (UTC+1, sans changement
   d'heure) : 18:00Z = 19:00 sur place.
========================================================= */

import "dotenv/config";
import { statSync } from "node:fs";
import { basename, join } from "node:path";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.ts";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const PUBLIC_DIR = join(process.cwd(), "public");

const COUVERTS = 24;

/* Le rendez-vous : un dîner à six services, vingt-quatre couverts, le
   vendredi 20 novembre 2026 à 19:00. La jauge est volontairement petite :
   quelques inscriptions suffisent pour voir la ligne descendre, puis la
  « Complet » se poser. */
const SOIREE = {
  slug: "diner-a-quatre-mains",
  title: "Dîner à quatre mains",
  category: "Dining",
  excerpt: `Un dîner en six services, deux cuisines et ${COUVERTS} couverts. Les places sont comptées.`,
  body: [
    `Un dîner en six services, deux cuisines et ${COUVERTS} couverts.`,
    "Le temps d'une soirée, la grande table se dresse pour un menu unique : six services pensés à quatre mains, un service à l'heure, et rien après — les places sont comptées et la liste ferme au dernier couvert pris.",
    "Vestiaire et dress code de rigueur. Les allergies se signalent à l'inscription.",
  ],
  start: new Date("2026-11-20T18:00:00.000Z"), /* 19:00 à Cotonou */
  end: new Date("2026-11-20T23:00:00.000Z"), /* 00:00 le lendemain */
  capacity: COUVERTS,
  /* La grande table dressée : le visuel d'un dîner, pas d'une piste. Elle
     n'était sous aucun autre rendez-vous. */
  image: "/images/evenement-grande-table.webp",
  spaceType: "RESTAURANT",
};

const pathname = `nubi/seed/news/${SOIREE.slug}.webp`;
const size = statSync(join(PUBLIC_DIR, SOIREE.image)).size;

/* Le visuel ne se prête pas : une ligne `Media` neuve, au pathname de la
   soirée, comme le seed. `News.imageId` est unique, donc une image partagée
   entre deux rendez-vous serait refusée. */
const media = await prisma.media.upsert({
  where: { pathname },
  update: { url: SOIREE.image, alt: `${SOIREE.title} — NUBI`, size },
  create: {
    pathname,
    url: SOIREE.image,
    alt: `${SOIREE.title} — NUBI`,
    size,
    filename: basename(SOIREE.image),
    mimeType: "image/webp",
    type: "IMAGE",
  },
  select: { id: true },
});

const space = await prisma.space.findFirst({
  where: { type: SOIREE.spaceType },
  select: { id: true, type: true },
});

const data = {
  title: SOIREE.title,
  excerpt: SOIREE.excerpt,
  content: SOIREE.body.join("\n\n"),
  category: SOIREE.category,
  featured: false,
  imageId: media.id,
  eventStartAt: SOIREE.start,
  eventEndAt: SOIREE.end,
  publishedAt: SOIREE.start,
  status: "PUBLISHED",
  registrationCapacity: SOIREE.capacity,
  spaceId: space?.id ?? null,
};

const news = await prisma.news.upsert({
  where: { slug: SOIREE.slug },
  update: data,
  create: { slug: SOIREE.slug, ...data },
  select: {
    slug: true,
    title: true,
    category: true,
    status: true,
    registrationCapacity: true,
    eventStartAt: true,
    eventEndAt: true,
  },
});

/* La preuve se relit comme la page la lira : la jauge est là, les inscrits à
   zéro, et aucune autre soirée ne porte de limite. */
const inscrits = await prisma.contact.aggregate({
  where: { news: { slug: SOIREE.slug } },
  _sum: { guests: true },
});

const jaugees = await prisma.news.findMany({
  where: { registrationCapacity: { not: null } },
  select: { slug: true, registrationCapacity: true },
});

console.log(
  JSON.stringify(
    {
      news,
      inscrits: inscrits._sum.guests ?? 0,
      espace: space?.type ?? null,
      soirées_avec_jauge: jaugees,
    },
    null,
    1,
  ),
);

await prisma.$disconnect();
