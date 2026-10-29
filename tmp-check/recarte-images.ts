/* =========================================================
   RECARTE — la base suit `src/lib/nubi/menu.ts` pour les images
   de la carte, par identité.

   Ordre du 2026-10-28 (« ne met pas de photos avec des gens qui
   bouffent dans la carte ») : trois lignes reprennent leur carte
   imprimée (neems poulets, passion royale, strawberry sunset), parce
   que leurs photographies de tablée ne laissent aucune fenêtre sans
   main ni visage. Le fichier est corrigé, mais `/carte` lit `/api/menu`
   — la base fait foi depuis le seed. Ce script rapproche les deux.

   Il ne réécrit PAS tout le catalogue : pour chaque ligne adressée par
   le couple (`section.slug`, `item.slug`) — jamais par sa position —,
   il compare l'URL que porte la base à celle du fichier, et n'écrit
   que sur les écarts. Tout le reste est déclaré conforme.

   Exécution : npx tsx tmp-check/recarte-images.ts
========================================================= */

import "dotenv/config";
import { statSync } from "node:fs";
import { basename, join } from "node:path";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { menuSections } from "../src/lib/nubi/menu";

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

const PUBLIC_DIR = join(process.cwd(), "public");

/* Le seed nomme ses médias `nubi/seed/menu/<section>/<slug>.webp` : même clé,
   pour que l'écriture retombe sur la ligne déjà créée plutôt que d'en doubler. */
async function media(key: string, url: string, alt: string) {
  const pathname = `nubi/seed/${key}.webp`;
  const size = statSync(join(PUBLIC_DIR, url)).size;

  return prisma.media.upsert({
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
    select: { id: true, url: true },
  });
}

async function main() {
  let ecartes = 0;
  let conformes = 0;
  let absentes = 0;

  for (const section of menuSections) {
    /* `MenuSection.slug` n'est PAS unique (la même famille peut exister sous
       plusieurs espaces) : la section est donc atteinte par `findMany`, et
       chaque ligne trouvée est corrigée sous sa propre identité. */
    const sectionRows = await prisma.menuSection.findMany({
      where: { slug: section.slug },
      select: { id: true },
    });

    if (sectionRows.length === 0) {
      console.log(`  · section absente de la base : ${section.slug}`);
      absentes += section.items.length;
      continue;
    }

    for (const sectionRow of sectionRows) {
      for (const item of section.items) {
        const row = await prisma.menuItem.findUnique({
          where: { sectionId_slug: { sectionId: sectionRow.id, slug: item.slug } },
          select: { id: true, name: true, image: { select: { url: true } } },
        });

        if (row === null) {
          console.log(`  · ligne absente de la base : ${section.slug}/${item.slug}`);
          absentes += 1;
          continue;
        }

        if (row.image?.url === item.image) {
          conformes += 1;
          continue;
        }

        const mediaRow = await media(
          `menu/${section.slug}/${item.slug}`,
          item.image,
          `${item.name} — NUBI`
        );

        const ecrit = await prisma.menuItem.update({
          where: { id: row.id },
          data: { imageId: mediaRow.id },
          select: { name: true, image: { select: { url: true } } },
        });

        ecartes += 1;

        console.log(
          `  ✒ ${section.slug}/${item.slug} · ${ecrit.name} : ` +
            `${row.image?.url ?? "(aucune)"} → ${ecrit.image?.url}` +
            (ecrit.image?.url === item.image ? "  ✓" : "  ✗ ÉCART APRÈS ÉCRITURE")
        );
      }
    }
  }

  console.log(`\n${ecartes} image(s) reprise(s), ${conformes} conformes, ${absentes} introuvable(s).`);

  await prisma.$disconnect();
}

main().catch(async (erreur) => {
  console.error(erreur);
  await prisma.$disconnect();
  process.exit(1);
});
