#!/usr/bin/env node
/* ============================================================
   tmp-check/chaud.mjs — la mesure de la famille chaude
   (loi du 2026-10-23 : « du jaune lumineux pour tout le site »)

   Relancer APRÈS tout changement de valeur dans `globals.css` :
   les chiffres cités dans les commentaires de la feuille viennent
   d'ici, et de nulle part ailleurs.

     node tmp-check/chaud.mjs

   Rend le ratio WCAG de chaque candidate sur chaque surface de la
   maison, et les deux mélanges oklab que la charte emploie :
   la plaque de jour (72 % d'accent dans l'encre) et la seconde
   température du jour (l'accent profond tiré vers l'encre).
============================================================ */

const SURFACES = {
  encre: "#08090b",
  panneau: "#101318",
  nuit: "#0d1329",
  "nuit-prof": "#060a18",
  "nuit-mer": "#0d2530",
  blanc: "#ffffff",
  voile: "#f4f6f8",
  veine: "#e3e7ea",
};

const CANDIDATES = {
  champagne: "#ffe9a8",
  "dore-clair": "#ffd24a",
  dore: "#f6b93b",
  orange: "#ff9d2e",
  "orange-prof": "#e2711d",
  "dore-profond": "#b45309",
  "argent-clair": "#dfe7ee",
  argent: "#cdd8e2",
  "argent-prof": "#4a5661",
  "platine-chaud": "#f0e8dc",
  "bronze-clair": "#c9a349",
  bronze: "#98704f",
  "violet-clair": "#b155dd",
  violet: "#8b17d4",
  bleu: "#2f5f9e",
};

function parse(hex) {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
}
function lin(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
function slin(c) {
  return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}
function lum(hex) {
  const [r, g, b] = parse(hex).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a, b) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/* --- oklab : le modèle de mélange de la maison (color-mix in oklab) ---
   La matrice inverse de `linear sRGB → LMS` n'est pas recopiée de mémoire :
   elle est CALCULÉE ici par élimination de Gauss. Une coeff erronée rend
   #b45309 → #ae0000 au lieu de #b45309, et tous les chiffres de la charte
   tombent. Le test de aller-retour en bas de ce fichier le vérifie. */
const M1 = [
  [0.4122214708, 0.5363325363, 0.0514459929],
  [0.2119034982, 0.6806995451, 0.1073969566],
  [0.0883024619, 0.2817188376, 0.6299787005],
];
const M2 = [
  [0.2104542553, 0.793617785, -0.0040720468],
  [1.9779984951, -2.428592205, 0.4505937099],
  [0.0259040371, 0.7827717662, -0.808675766],
];
function inverse3([[a, b, c], [d, e, f], [g, h, i]]) {
  const c11 = e * i - f * h, c12 = -(d * i - f * g), c13 = d * h - e * g;
  const c21 = -(b * i - c * h), c22 = a * i - c * g, c23 = -(a * h - b * g);
  const c31 = b * f - c * e, c32 = -(a * f - c * d), c33 = a * e - b * d;
  const det = a * c11 + b * c12 + c * c13;
  return [
    [c11, c21, c31],
    [c12, c22, c32],
    [c13, c23, c33],
  ].map((r) => r.map((v) => v / det));
}
const M1I = inverse3(M1);

function toOklab(hex) {
  const [r, g, b] = parse(hex).map(lin);
  const l = M1[0][0] * r + M1[0][1] * g + M1[0][2] * b;
  const m = M1[1][0] * r + M1[1][1] * g + M1[1][2] * b;
  const s = M1[2][0] * r + M1[2][1] * g + M1[2][2] * b;
  const [l_, m_, s_] = [l, m, s].map((v) => Math.cbrt(v));
  return [
    M2[0][0] * l_ + M2[0][1] * m_ + M2[0][2] * s_,
    M2[1][0] * l_ + M2[1][1] * m_ + M2[1][2] * s_,
    M2[2][0] * l_ + M2[2][1] * m_ + M2[2][2] * s_,
  ];
}
function fromOklab([L, A, B]) {
  const l_ = L + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = L - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = L - 0.0894841775 * A - 1.291485548 * B;
  const [l, m, s] = [l_, m_, s_].map((v) => v ** 3);
  const rgb = [
    M1I[0][0] * l + M1I[0][1] * m + M1I[0][2] * s,
    M1I[1][0] * l + M1I[1][1] * m + M1I[1][2] * s,
    M1I[2][0] * l + M1I[2][1] * m + M1I[2][2] * s,
  ];
  return (
    "#" +
    rgb
      .map((v) =>
        Math.round(
          Math.min(1, Math.max(0, slin(Math.min(1, Math.max(0, v))))) * 255
        )
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}
function mix(a, b, pct) {
  const [x, y] = [toOklab(a), toOklab(b)];
  return fromOklab([0, 1, 2].map((i) => x[i] * pct + y[i] * (1 - pct)));
}

const ENCRE = "#08090b";
const BLANC = "#ffffff";

console.log("=== RATIOS WCAG — candidate × surface\n");
const keys = Object.keys(SURFACES);
console.log(
  "candidate".padEnd(14) +
    keys.map((k) => k.padStart(10)).join("") +
    "   AA 4,5 · AAA 7"
);
for (const [name, hex] of Object.entries(CANDIDATES)) {
  console.log(
    `${name} ${hex}`.padEnd(26) +
      keys
        .map((k) => ratio(hex, SURFACES[k]).toFixed(2).padStart(10))
        .join("")
  );
}

console.log("\n=== LES MÉLANGES DE LA CHARTE\n");
const chauffes = [
  ["plaque de jour 72 % dore-profond dans l'encre", mix("#b45309", ENCRE, 0.72)],
  ["plaque de jour 72 % orange-profond ds l'encre", mix("#e2711d", ENCRE, 0.72)],
  ["plaque de nuit 100 % dore-clair", "#ffd24a"],
  ["référence violet 72 % dans l'encre", mix("#8b17d4", ENCRE, 0.72)],
  ["référence bleu #2f5f9e", "#2f5f9e"],
  ["— lumiere de jour 78 % dore-profond ds l'encre", mix("#b45309", ENCRE, 0.78)],
  ["— lumiere de jour 68 % dore-profond ds l'encre", mix("#b45309", ENCRE, 0.68)],
  ["— lumiere de jour 88 % dore-profond ds l'encre", mix("#b45309", ENCRE, 0.88)],
  ["— alliage chaud 45 % dore-clair + platine", mix("#ffd24a", "#f0e8dc", 0.45)],
  ["— alliage chaud 26 % dore-profond + argent-prof", mix("#b45309", "#4a5661", 0.26)],
  ["— braise de liseré 100 % orange-profond", "#e2711d"],
  ["— halo de jour 100 % dore (aplat à 22 %)", "#f6b93b"],
];
for (const [label, hex] of chauffes) {
  console.log(
    `${label.padEnd(48)} ${hex}  blanc ${ratio(hex, BLANC).toFixed(2)}` +
      `  voile ${ratio(hex, "#f4f6f8").toFixed(2)}  encre ${ratio(hex, ENCRE).toFixed(2)}` +
      `  ecriture blanche ${ratio("#ffffff", hex).toFixed(2)}`
  );
}

console.log("\n=== FILET DE SAISIE (or × densité, composité sur la voile du jour)\n");
/* `color-mix(in oklab, --glace 30%, transparent)` ne rend pas une couleur
   opaque mais un ALPHA de 30 % : le pixel composité est un mélange sRGB avec
   le fond, pas un mélange oklab. C'est donc `over()` qu'il faut mesurer. */
function over(a, b, alpha) {
  const [x, y] = [parse(a), parse(b)];
  return (
    "#" +
    [0, 1, 2]
      .map((i) =>
        Math.round((x[i] * alpha + y[i] * (1 - alpha)) * 255)
          .toString(16)
          .padStart(2, "0")
      )
      .join("")
  );
}
for (const [nom, accent] of [["violet      ", "#8b17d4"], ["bleu        ", "#2f5f9e"], ["dore-profond", "#b45309"]]) {
  for (const d of [0.26, 0.3, 0.32, 0.52, 0.58, 0.6, 0.62]) {
    for (const [sn, sv] of [["voile", "#f4f6f8"], ["encre", ENCRE]]) {
      const trait = over(accent, sv, d);
      console.log(
        `${nom} à ${Math.round(d * 100)} % sur ${sn.padEnd(6)} → ${trait} · écart ${ratio(trait, sv).toFixed(2)}`
      );
    }
  }
}

console.log("\n=== ALLER-RETOUR oklab (la garde du calcul)\n");
for (const hex of ["#b45309", "#ffd24a", "#08090b", "#ffffff", "#8b17d4"]) {
  console.log(`${hex} → ${fromOklab(toOklab(hex))}`);
}
