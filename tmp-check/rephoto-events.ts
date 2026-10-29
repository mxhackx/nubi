/* =========================================================
   REPHOTO — change la photo de DEUX événements, par identité.

   Ordre du 2026-10-28 (« NUBI private et NUBI halloween, change les
   photos ») : les deux rendez-vous pointaient sur le même fichier,
   `/images/pre-ouverture-tapis-rouge.webp`, et se rendaient donc en
   double sur l'accueil.

   Le seed complet (`prisma/seed.ts`) est idempotent mais réécrirait TOUT
   le contenu de démonstration — y compris ce que l'admin a pu corriger
   depuis. Ce script ne touche que les deux lignes visées, chacune
   adressée par son `slug` (jamais par sa position dans une liste), et
   vérifie le compte rendu après chaque écriture.

   Exécution : npx tsx tmp-check/rephoto-events.ts
========================================================= */

import "dotenv/config";
import { statSync } from "node:fs";
import { basename, join } from "node:path";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL est absent : impossible de déterminer la base à corriger.");
}

/* Même garde-fou que le seed : une base distante est refusée. */
const hote = new URL(connectionString).hostname;

if (!["localhost", "127.0.0.1", "::1"].includes(hote)) {
  throw new Error(`Écriture refusée sur « ${hote} » : la base locale de développement seule est visée.`);
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const CHOIX: Record<string, { url: string; alt: string }> = {
  /* La boîte, un soir de 31 octobre : la salle sous le néon, robe noire
     et verre en main — ce que le texte appelle « dress code ». */
  "nubi-halloween": {
    url: "/images/soiree-bar-neon-3.webp",
    alt: "NUBI Halloween — NUBI",
  },
  /* La table privée, dressée pour l'occasion : fleurs et bougies. */
  "nubi-private": {
    url: "/images/evenement-decor-fleurs.webp",
    alt: "NUBI Private — NUBI",
  },
};

async function main() {
for (const [slug, choix] of Object.entries(CHOIX)) {
  const pathname = `nubi/seed/news/${slug}.webp`;
  const size = statSync(join(process.cwd(), "public", choix.url)).size;

  const mediaRow = await prisma.media.upsert({
    where: { pathname },
    update: { url: choix.url, alt: choix.alt, size },
    create: {
      pathname,
      url: choix.url,
      alt: choix.alt,
      size,
      filename: basename(choix.url),
      mimeType: "image/webp",
      type: "IMAGE",
    },
    select: { id: true, url: true },
  });

  const ligne = await prisma.news.update({
    where: { slug },
    data: { imageId: mediaRow.id },
    select: { slug: true, title: true, image: { select: { url: true } } },
  });

  console.log(
    `${ligne.slug} · ${ligne.title} → ${ligne.image?.url}` +
      (ligne.image?.url === choix.url ? "  ✓" : "  ✒ ÉCART : relire la base")
  );
}

await prisma.$disconnect();
}

main().catch(async (erreur) => {
  console.error(erreur);
  await prisma.$disconnect();
  process.exit(1);
});
