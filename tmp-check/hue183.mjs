/* Mesure #183 (bis) — quelle couleur font réellement les photos du lieu.

   Aucune intelligence : on laisse ImageMagick réduire chaque visuel à 5 teintes
   quantifiées, on pèse ces teintes par leur nombre de pixels, et on range le
   tout par famille de teinte. Le but est de comparer le spectre du lieu à la
   palette que le site porte, chiffres en main.

   Lecture seule : rien n'est écrit hors de la sortie standard. */

import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";

const DIR = path.resolve("public/images");

/* Deux corpus séparés : un plat découpé sur fond blanc ne dit rien de
   l'ambiance d'une salle, et inversement. */
const AMBIANCE = /^(bar|soiree|salle|facade|nubi-|entree|pre-ouverture|evenement|terrasse|piscine|vue)/;
const PLATS = /^(plat|plateau|cocktail)/;

/* ImageMagick 6 ne rend pas son histogramme sur la sortie standard ; on lui
   demande donc un PPM brut de 48×48 pixels, qu'on lit à la main. C'est plus
   bête, et surtout cela compte chaque pixel au lieu de faire confiance à une
   quantification : le poids de chaque famille est le nombre de pixels réels. */
function tallyOf(files) {
  const tally = new Map();
  let total = 0;

  for (const file of files) {
    const buffer = execFileSync(
      "convert",
      [path.join(DIR, file), "-resize", "48x48!", "-depth", "8", "rgb:-"],
      { encoding: "buffer", maxBuffer: 1 << 24 }
    );

    const pixels = Math.floor(buffer.length / 3);

    for (let i = 0; i < pixels; i += 1) {
      const r = buffer[i * 3];
      const g = buffer[i * 3 + 1];
      const b = buffer[i * 3 + 2];

      if (r === undefined) break;

      const family = familyOf(r, g, b);

      tally.set(family, (tally.get(family) ?? 0) + 1);
      total += 1;
    }
  }

  return { tally, total };
}

function buckets(files) {
  const { tally, total } = tallyOf(files);

  return {
    shares: [...tally.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([family, weight]) => [family, (weight / total) * 100]),
    total,
  };
}

/* Les teintes les plus fréquentes du corpus d'ambiance, telles quelles : c'est
   ce qu'on peut comparer ligne à ligne aux tokens du site. */
function topColors(files, limit = 10) {
  const counts = new Map();
  let total = 0;

  for (const file of files) {
    const buffer = execFileSync(
      "convert",
      [path.join(DIR, file), "-resize", "24x24!", "-depth", "8", "rgb:-"],
      { encoding: "buffer", maxBuffer: 1 << 24 }
    );

    const pixels = Math.floor(buffer.length / 3);

    for (let i = 0; i < pixels; i += 1) {
      const r = buffer[i * 3];
      const g = buffer[i * 3 + 1];
      const b = buffer[i * 3 + 2];

      if (r === undefined) break;

      /* Un seuil de 16 sur chaque canal rassemble les voisins sans effacer la
         différence entre un bleu nuit et un violet de néon. */
      const key = [r, g, b].map((v) => Math.round(v / 16) * 16);
      const hex = `#${key.map((v) => v.toString(16).padStart(2, "0")).join("")}`;

      counts.set(hex, (counts.get(hex) ?? 0) + 1);
      total += 1;
    }
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([hex, weight]) => `${hex} ${((weight / total) * 100).toFixed(1)} %`);
}

/* RGB → famille de teinte, avec deux échappées : le très sombre (la nuit du
   lieu) et le désaturé (le gris d'un mur, le blanc d'une assiette). */
function familyOf(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lightness = (max + min) / 510;
  const saturation = max === min ? 0 : (max - min) / (max + min);

  if (lightness < 0.16) return "01 nuit";
  if (saturation < 0.12) return "02 neutre/gris";

  let hue = 0;

  if (max === r) hue = (60 * ((g - b) / (max - min)) + 360) % 360;
  else if (max === g) hue = 60 * ((b - r) / (max - min)) + 120;
  else hue = 60 * ((r - g) / (max - min)) + 240;

  if (hue < 15 || hue >= 345) return "03 rouge";
  if (hue < 45) return "04 orange/ambre";
  if (hue < 70) return "05 jaune";
  if (hue < 160) return "06 vert";
  if (hue < 200) return "07 cyan";
  if (hue < 255) return "08 bleu";
  if (hue < 290) return "09 violet/indigo";
  return "10 magenta/rose";
}

const all = readdirSync(DIR).filter((f) => f.endsWith(".webp"));

const ambiance = all.filter((f) => AMBIANCE.test(f));
const plats = all.filter((f) => PLATS.test(f));
const autres = all.filter((f) => !AMBIANCE.test(f) && !PLATS.test(f));

console.log(`fichiers webp : ${all.length} · ambiance ${ambiance.length} · plats/cocktails ${plats.length} · autres ${autres.length}`);

const measureAmbiance = buckets(ambiance);
const measurePlats = buckets(plats);

console.log("\n— AMBANCE DU LIEU (58 visuels : façades, néons, salles, soirées) —");
for (const [family, share] of measureAmbiance.shares) {
  console.log(`${family.padEnd(28)} ${share.toFixed(1)} %`);
}

console.log(`\n— teintes les plus fréquentes de ce corpus —`);
for (const row of topColors(ambiance)) console.log(row);

console.log("\n— CARTES (plats et cocktails découpés) —");
for (const [family, share] of measurePlats.shares) {
  console.log(`${family.padEnd(28)} ${share.toFixed(1)} %`);
}

/* ============================================================
   DEUXIEME PAS — les teintes chaudes du lieu, mesurées pour être
   recopiées : la lumière jaune et orange que le brief demande doit
   venir des photos, pas d'une palette devinée. On garde les pixels dont
   la teinte tombe entre le rouge braise et le jaune de lampe, assez
   saturés pour être une lumière et pas un gris.
   ============================================================ */

function hueOf(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);

  if (max === min) return -1;

  if (max === r) return (60 * ((g - b) / (max - min)) + 360) % 360;
  if (max === g) return 60 * ((b - r) / (max - min)) + 120;

  return 60 * ((r - g) / (max - min)) + 240;
}

function warmPalette(files) {
  const counts = new Map();
  const veins = new Map();
  let warm = 0;

  for (const file of files) {
    const buffer = execFileSync(
      "convert",
      [path.join(DIR, file), "-resize", "64x64!", "-depth", "8", "rgb:-"],
      { encoding: "buffer", maxBuffer: 1 << 24 }
    );

    for (let i = 0; i < Math.floor(buffer.length / 3); i += 1) {
      const r = buffer[i * 3];
      const g = buffer[i * 3 + 1];
      const b = buffer[i * 3 + 2];
      const hue = hueOf(r, g, b);
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max === min ? 0 : (max - min) / max;

      /* Le marbre noir du lieu : très sombre, à peine teinté. Il est compté à
         part, pour qu'une surface sombre ait aussi sa mesure. */
      if (max < 64 && sat < 0.45) {
        const key = `#${[r, g, b].map((v) => Math.round(v / 8) * 8).map((v) => v.toString(16).padStart(2, "0")).join("")}`;
        veins.set(key, (veins.get(key) ?? 0) + 1);
      }

      if (!(hue >= 8 && hue <= 62) || sat < 0.35 || max < 90) continue;

      warm += 1;

      const key = `#${[r, g, b].map((v) => Math.round(v / 8) * 8).map((v) => v.toString(16).padStart(2, "0")).join("")}`;

      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const rankedVeins = [...veins.entries()].sort((a, b) => b[1] - a[1]);

  console.log(`\n— LUMIÈRES CHAUDES — ${warm} pixels chauds sur ${files.length} visuels`);
  for (const [hex, n] of ranked.slice(0, 12)) {
    console.log(`${hex}  ${((n / warm) * 100).toFixed(1)} %`);
  }

  console.log(`\n— NOIRS DU MARBRE (max < 64, désaturés) —`);
  for (const [hex, n] of rankedVeins.slice(0, 8)) {
    console.log(`${hex}  ${((n / [...veins.values()].reduce((a, b) => a + b, 0)) * 100).toFixed(1)} %`);
  }
}

warmPalette(ambiance);
