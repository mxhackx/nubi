/* Réordonne les trois albums de la galerie pour la bande d'aperçu de l'accueil.

   ORDRE DU 2026-10-28 — « modifie les photos 1 2 4 5 7 et 10 de la gallerie de
   la page d'acceuil. Tu peux utiliser les nouvelles images que j'ai mis : celle
   avec plein de gens ou celle avec une meuf ou avec les cocktails ».

   La bande ne choisit rien elle-même : elle tourne dans les albums (`position`
   ascendant), en partant de la SECONDE image de chacun — la couverture est déjà
   la planche du carreau d'univers, juste au-dessus. Le rang k se lit donc :

     cadre 1  = TERRASSE[1]   cadre 2  = RESTAURANT[1]  cadre 3  = BOITE[1]
     cadre 4  = TERRASSE[2]   cadre 5  = RESTAURANT[2]  cadre 6  = BOITE[2]
     cadre 7  = TERRASSE[3]   cadre 8  = RESTAURANT[3]  cadre 9  = BOITE[3]
     cadre 10 = TERRASSE[4]

   Les six cadres à changer tombent tous sur les terrasses (1, 4, 7, 10) et la
   table (2, 5) ; les trois cadres de la piste (3, 6, 9) ne bougent pas.

   Écriture PAR IDENTITÉ : chaque ligne visée est retrouvée par l'URL du fichier
   qu'elle montre, jamais par son rang lu au hasard d'un `findMany`. Les deux
   cadres qui changent d'album (`table-toasts-pergola`, les verres levés sous la
   pergola ; `table-homme-cocktail-bleu`, le cocktail bleu à la terrasse) sont
   déclarés par leur fichier et leur album de départ est vérifié. Rien n'est
   supprimé : les trente et un cadres restent, seul leur rang change. */

import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const SPACE = {
  TERRASSE: "TERRASSE",
  RESTAURANT: "RESTAURANT",
  BOITE: "BOITE",
} as const;

/* Les listes complètes, dans l'ordre voulu. Un fichier absent de la base est
   une ERREUR, pas un blanc : la liste doit couvrir tout l'album. */
const ORDRE: Record<string, string[]> = {
  [SPACE.TERRASSE]: [
    "/images/terrasse-cabanes-alignees.webp",
    "/images/table-toasts-pergola.webp",
    "/images/nuit-terrasse-tables.webp",
    "/images/table-homme-cocktail-bleu.webp",
    "/images/nuit-terrasse-haute.webp",
    "/images/terrasse-vue-mer.webp",
    "/images/terrasse-salon-noir.webp",
    "/images/terrasse-chaises-coloriees.webp",
    "/images/terrasse-canapes-tresses.webp",
    "/images/terrasse-lounge.webp",
  ],
  [SPACE.RESTAURANT]: [
    "/images/evenement-grande-table.webp",
    "/images/table-partage-trois-ages.webp",
    "/images/table-robe-noire-face.webp",
    "/images/soiree-bar-hote.webp",
    "/images/plateau-fruits-mer-partage.webp",
    "/images/evenement-table-fleurs.webp",
    "/images/terrasse-facade-jour.webp",
    "/images/evenement-decor-fleurs.webp",
    "/images/table-robe-noire-cocktail.webp",
    "/images/table-couple-eclate.webp",
  ],
  [SPACE.BOITE]: [
    "/images/salle-neon-escaliers.webp",
    "/images/bar-neon-comptoir.webp",
    "/images/soiree-robe-noire-bar.webp",
    "/images/bar-cocktails-neon.webp",
    "/images/soiree-bar-neon-4.webp",
    "/images/bar-neon-enseigne.webp",
    "/images/nuit-facade-danseurs.webp",
    "/images/nuit-piste-foule.webp",
    "/images/nuit-duo-sur-piste.webp",
    "/images/nuit-couples-face-facade.webp",
    "/images/nuit-ecran-geant.webp",
  ],
};

/* Les deux cadres qui changent d'album, et l'album qu'ils quittent — vérifié
   avant l'écriture, pour ne pas déplacer un homonyme. */
const CHANGEMENTS = [
  { url: "/images/table-toasts-pergola.webp", de: SPACE.BOITE, vers: SPACE.TERRASSE },
  {
    url: "/images/table-homme-cocktail-bleu.webp",
    de: SPACE.RESTAURANT,
    vers: SPACE.TERRASSE,
  },
] as const;

async function main() {
  const albums = await prisma.galleryAlbum.findMany({
    where: { isActive: true },
    include: {
      space: true,
      images: { include: { media: true } },
    },
    orderBy: { position: "asc" },
  });

  const parType = new Map<string, (typeof albums)[number]>();
  for (const a of albums) {
    const type = (a.space as { type?: string } | null)?.type ?? "";
    parType.set(type, a);
  }

  /* index (type, url) -> ligne */
  const lignes = new Map<string, { id: string; albumId: string; position: number }>();
  for (const a of albums) {
    const type = (a.space as { type?: string } | null)?.type ?? "";
    for (const im of a.images) {
      const url = (im.media as { url?: string } | null)?.url ?? "";
      lignes.set(`${type}|${url}`, {
        id: im.id,
        albumId: im.albumId,
        position: im.position,
      });
    }
  }

  const totalEnBase = [...albums].reduce((n, a) => n + a.images.length, 0);
  const totalDemande = Object.values(ORDRE).reduce((n, l) => n + l.length, 0);
  console.log(`cadres en base = ${totalEnBase}, cadres listés = ${totalDemande}`);
  if (totalEnBase !== totalDemande) throw new Error("la liste ne couvre pas la base");

  /* Projection mémoire : l'état de base + les deux déménagements. C'est elle
     qu'on compare à l'ordre voulu, jamais l'état lu — sinon un fichier qui
     change d'album semble « introuvable » là où il va. Aucune écriture n'a encore
     eu lieu : une liste qui nomme un fichier absent échoue ici, pas à moitié
     appliquée. */
  const projet = new Map(lignes);
  for (const c of CHANGEMENTS) {
    const source = projet.get(`${c.de}|${c.url}`);
    if (!source) throw new Error(`déménagement impossible : ${c.url} absent de ${c.de}`);
    if (projet.get(`${c.vers}|${c.url}`)) {
      throw new Error(`${c.url} est déjà dans ${c.vers}`);
    }
    projet.delete(`${c.de}|${c.url}`);
    projet.set(`${c.vers}|${c.url}`, source);
  }

  for (const [type, liste] of Object.entries(ORDRE)) {
    for (const url of liste) {
      if (!projet.get(`${type}|${url}`)) {
        throw new Error(`introuvable avant écriture : ${url} dans ${type}`);
      }
    }
  }

  /* 1 — les deux déménagements, par identité. */
  for (const c of CHANGEMENTS) {
    const source = lignes.get(`${c.de}|${c.url}`)!;
    const cible = parType.get(c.vers)!;
    const r = await prisma.galleryImage.update({
      where: { id: source.id },
      data: { albumId: cible.id },
    });
    console.log(
      `déplacé ${c.url} : ${c.de} -> ${c.vers} (id ${r.id}, albumId ${r.albumId})`
    );
  }

  /* 2 — les rangs, album par album, en repartant de la base. */
  const reindex = new Map<string, { id: string; albumId: string }>();
  {
    const frais = await prisma.galleryImage.findMany({
      where: { isActive: true },
      include: { media: true },
    });
    for (const im of frais) {
      const url = (im.media as { url?: string } | null)?.url ?? "";
      reindex.set(url, { id: im.id, albumId: im.albumId });
    }
  }

  let ecrits = 0;
  for (const [type, liste] of Object.entries(ORDRE)) {
    const album = parType.get(type)!;
    for (let i = 0; i < liste.length; i += 1) {
      const ligne = reindex.get(liste[i]);
      if (!ligne) throw new Error(`introuvable : ${liste[i]}`);
      if (ligne.albumId !== album.id) {
        throw new Error(`${liste[i]} n'est pas dans l'album ${type}`);
      }
      const r = await prisma.galleryImage.update({
        where: { id: ligne.id },
        data: { position: i },
      });
      ecrits += 1;
      console.log(`${type}[${i}] <- ${liste[i]} (id ${r.id})`);
    }
  }

  console.log(`\nlignes écrites = ${ecrits} (attendu ${totalDemande})`);

  /* 3 — relû : ce que l'accueil va réellement composer. */
  const apres = await prisma.galleryAlbum.findMany({
    where: { isActive: true },
    include: {
      space: true,
      coverImage: true,
      images: {
        where: { isActive: true },
        orderBy: { position: "asc" },
        include: { media: true },
      },
    },
    orderBy: { position: "asc" },
  });

  const couvertures = new Set(
    apres
      .map((a) => (a.coverImage as { url?: string } | null)?.url)
      .filter((u): u is string => !!u)
  );

  const ranges: string[] = [];
  const vus = new Set<string>();
  for (let tour = 0; ranges.length < 12; tour += 1) {
    let reste = false;
    for (const a of apres) {
      const photo = a.images[tour];
      if (!photo) continue;
      reste = true;
      const url = (photo.media as { url?: string } | null)?.url ?? "";
      if (!url || couvertures.has(url) || vus.has(url)) continue;
      vus.add(url);
      ranges.push(url);
      if (ranges.length === 12) break;
    }
    if (!reste) break;
  }

  console.log("\n--- bande de l'accueil, dans l'ordre rendu ---");
  ranges.forEach((u, i) => console.log(`cadre ${i + 1} : ${u}`));

  const attendu = [
    "/images/table-toasts-pergola.webp",
    "/images/table-partage-trois-ages.webp",
    "/images/bar-neon-comptoir.webp",
    "/images/nuit-terrasse-tables.webp",
    "/images/table-robe-noire-face.webp",
    "/images/soiree-robe-noire-bar.webp",
    "/images/table-homme-cocktail-bleu.webp",
    "/images/soiree-bar-hote.webp",
    "/images/bar-cocktails-neon.webp",
    "/images/nuit-terrasse-haute.webp",
  ];
  const ok = attendu.every((u, i) => ranges[i] === u);
  console.log(`\ngardes des dix premiers cadres : ${ok ? "OK" : "ÉCHEC"}`);
  if (!ok) {
    attendu.forEach((u, i) => {
      if (ranges[i] !== u) console.log(`  cadre ${i + 1} : attendu ${u}, rendu ${ranges[i]}`);
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
