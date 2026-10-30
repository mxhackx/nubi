/* Quel pied de page traverse quel hero ?

   Ordre du 2026-10-30 — « met le footer en fond de la photo du hero », rendu
   pour la seule page du restaurant gastronomique. Le pied ne se peint plus :
   la photographie le traverse, comme elle traverse déjà le bandeau du haut.

   Ça ne se décrète pas, ça se mesure. Le script reproduit le cadrage
   `object-cover` centré du hero aux deux largeurs de contrôle (1 440 × 916 et
   390 × 844 — `min-h-[calc(92vh + 88px)]`), découpe la bande que le pied
   occuperait, et rend la luminance des trois colonnes du pied — marque,
   horaires, contact — pour les deux écritures possibles : l'encre (#08090b)
   et l'ivoire (#ffffff). Il rend AUSSI les 88 px du haut, pour que la
   photographie qui convient au pied ne casse pas le bandeau.

   Usage: npx tsx tmp-check/pied-photo.mjs [slug ...]
*/

import "dotenv/config";
import { join } from "node:path";
import sharp from "sharp";

const PUBLIC = join(process.cwd(), "public", "images");

const ENCRE = [8, 9, 11];
const IVOIRE = [255, 255, 255];

const lin = (r, g, b) => {
  const f = (c) => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const cr = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const lumOf = (fg) => lin(...fg);

/* Les cadres de contrôle, et la hauteur que le pied y occupe.
   `CADRES="1440x1276x363,1024x1155x383"` les remplace : c'est ce qu'il faut
   lire quand le hero a gagné la réserve du pied (`lg:pb-[360px]`). */
const parDefaut = [
  { nom: "1440", W: 1440, H: 916, pied: 363 },
  { nom: "390", W: 390, H: 844, pied: 560 },
];

const CADRES = process.env.CADRES
  ? process.env.CADRES.split(",").map((s) => {
      const [w, h, p] = s.split("x").map(Number);
      return { nom: `${w}`, W: w, H: h, pied: p };
    })
  : parDefaut;

const ZONES = [
  { nom: "marque", x: (W) => Math.round(W * 0.045), w: (W) => Math.round(W * 0.31) },
  { nom: "horaires", x: (W) => Math.round(W * 0.46), w: (W) => Math.round(W * 0.17) },
  { nom: "contact", x: (W) => Math.round(W * 0.73), w: (W) => Math.round(W * 0.23) },
];

const defaut = [
  "evenement-decor-fleurs",
  "evenement-table-fleurs",
  "evenement-grande-table",
  "table-robe-noire-face",
  "table-partage-nuit",
  "nuit-terrasse-tables",
  "terrasse-salon-noir",
  "pre-ouverture-tapis-rouge",
  "plateau-fruits-mer-partage",
  "salle-neon-escaliers",
  "soiree-robe-noire-bar",
];

const slugs = process.argv.slice(2).length ? process.argv.slice(2) : defaut;

for (const slug of slugs) {
  const file = join(PUBLIC, `${slug}.webp`);

  let meta;
  try {
    meta = await sharp(file).metadata();
  } catch {
    console.log(`${slug} — fichier absent`);
    continue;
  }

  const lignes = [];

  for (const { nom, W, H, pied } of CADRES) {
    /* `object-cover` centré : on scale à couvrir, puis on centre le recadrage. */
    const scale = Math.max(W / meta.width, H / meta.height);
    const sw = Math.round(W / scale);
    const sh = Math.round(H / scale);
    const sx = Math.round((meta.width - sw) / 2);
    const sy = Math.round((meta.height - sh) / 2);

    /* La bande du pied, dans les pixels de la SOURCE. */
    const bandH = Math.round(pied / scale);
    const bandY = sy + sh - bandH;
    /* La bande du bandeau du haut : 88 px rendus. */
    const topH = Math.round(88 / scale);

    const mesurer = async (y, h) => {
      const out = [];
      for (const z of ZONES) {
        const x = Math.round(z.x(W) / scale);
        const w = Math.round(z.w(W) / scale);
        const { data, info } = await sharp(file)
          .extract({
            left: Math.max(0, x),
            top: Math.max(0, y),
            width: Math.min(sw - Math.max(0, x - sx), w),
            height: Math.max(1, Math.min(h, sy + sh - Math.max(0, y))),
          })
          .raw()
          .toBuffer({ resolveWithObject: true });
        const lum = [];
        for (let i = 0; i < info.width * info.height; i++) {
          lum.push(lin(data[i * 3], data[i * 3 + 1], data[i * 3 + 2]));
        }
        lum.sort((a, b) => a - b);
        const pct = (p) => lum[Math.floor(p * (lum.length - 1))];
        out.push({
          zone: z.nom,
          med: pct(0.5),
          /* le pire pour une écriture claire est le PIXEL LE PLUS CLAIR, et
             pour une écriture d'encre le plus sombre : les deux queues. */
          p05: pct(0.05),
          p95: pct(0.95),
        });
      }
      return out;
    };

    const bas = await mesurer(bandY, bandH);
    const haut = await mesurer(sy, topH);

    const dit = (etiquette, band) =>
      band
        .map(
          (b) =>
            `${etiquette}/${b.zone} L=${b.med.toFixed(3)} [${b.p05.toFixed(2)}–${b.p95.toFixed(2)}] encre=${cr(
              lumOf(ENCRE),
              b.p05,
            ).toFixed(1)} ivoire=${cr(lumOf(IVOIRE), b.p95).toFixed(1)}`,
        )
        .join("  ");

    lignes.push(`${nom} source ${meta.width}x${meta.height}`);
    lignes.push(`  ${dit("pied  ", bas)}`);
    lignes.push(`  ${dit("bandeau", haut)}`);

    /* Le verdict se lit à la MÉDIANE de chaque zone, comme la loi de la
       maison : une écriture tient si sa médiane la plus basse passe 4,5. */
    const min = (band, fg) =>
      Math.min(
        ...band.map((b) =>
          fg === "encre" ? cr(lumOf(ENCRE), b.med) : cr(lumOf(IVOIRE), b.med),
        ),
      ).toFixed(1);
    lignes.push(
      `  VERDICT ${nom} — pied : encre ${min(bas, "encre")} / ivoire ${min(bas, "ivoire")} · bandeau : encre ${min(haut, "encre")} / ivoire ${min(haut, "ivoire")}`,
    );
  }

  console.log(`\n### ${slug}`);
  console.log(lignes.join("\n"));
}
