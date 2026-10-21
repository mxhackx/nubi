// Génère les deux data-URI de marbre (veines fines + mouchetis large)
// et les écrit dans tmp-check/marbre.txt, prêtes à coller dans globals.css.
import { writeFileSync } from "node:fs";

// Un pseudo-aléatoire déterministe : la même pierre à chaque génération.
function alea(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// UNE FAMILLE DE VEINES. Le bruit ne sert plus de motif : il sert de marbre.
// On trace des filets droits, puis `feDisplacementMap` les tord avec un bruit
// fractal — c'est exactement le veinage d'une Carrare : de longues lignes
// sinueuses, jamais des nuages. Deux graisses dans le même calque : la veine
// qui dessine, et le cheveu qui la double à quelques millimètres.
function veines({ size, seed, color, opacity, freq, scale, count, hair, blur, vertical }) {
  const r = alea(seed);
  const trace = (n, w, o) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = (-size * 0.15 + r() * size * 1.3).toFixed(0);
      const amp = (r() - 0.5) * size * 0.42;
      const sw = (w * (0.6 + r() * 0.9)).toFixed(2);
      const p = vertical
        ? `M${a} ${(-size * 0.15).toFixed(0)} C ${(Number(a) + amp).toFixed(0)} ${(size * 0.3).toFixed(0)}, ${(Number(a) - amp * 0.7).toFixed(0)} ${(size * 0.72).toFixed(0)}, ${(Number(a) + amp * 0.25).toFixed(0)} ${(size * 1.15).toFixed(0)}`
        : `M${(-size * 0.15).toFixed(0)} ${a} C ${(size * 0.28).toFixed(0)} ${(Number(a) + amp).toFixed(0)}, ${(size * 0.62).toFixed(0)} ${(Number(a) - amp * 0.7).toFixed(0)}, ${(size * 1.15).toFixed(0)} ${(Number(a) + amp * 0.25).toFixed(0)}`;
      out.push(`<path d='${p}' stroke-width='${sw}' stroke-opacity='${o}'/>`);
    }
    return out.join("");
  };
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}'>` +
    `<filter id='d' x='-20%' y='-20%' width='140%' height='140%' color-interpolation-filters='sRGB'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' seed='${seed}' result='n'/>` +
    `<feDisplacementMap in='SourceGraphic' in2='n' scale='${scale}' xChannelSelector='R' yChannelSelector='G' result='w'/>` +
    `<feGaussianBlur in='w' stdDeviation='${blur}'/>` +
    `</filter>` +
    `<g filter='url(#d)' fill='none' stroke='${color}' stroke-linecap='round' opacity='${opacity}'>` +
    trace(count, 2.6, 1) +
    (hair ? trace(hair, 0.9, 0.5) : "") +
    `</g></svg>`;
}

// Le mouchetis large : la profondeur du polissage, toujours en bruit pur.
function svg({ size, seed, freq, octaves, type = "turbulence", color, maxAlpha, table, blur }) {
  const t = table.join(" ");
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${size} ${size}'>` +
    `<filter id='m' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'>` +
    `<feTurbulence type='${type}' baseFrequency='${freq}' numOctaves='${octaves}' seed='${seed}' result='n'/>` +
    `<feColorMatrix in='n' type='matrix' values='0 0 0 0 ${color[0]} 0 0 0 0 ${color[1]} 0 0 0 0 ${color[2]} 0.34 0.34 0.34 0 -0.02' result='v'/>` +
    `<feComponentTransfer in='v' result='t'><feFuncA type='table' tableValues='${t}'/></feComponentTransfer>` +
    `<feGaussianBlur in='t' stdDeviation='${blur}'/>` +
    `</filter>` +
    `<rect width='${size}' height='${size}' filter='url(#m)' opacity='${maxAlpha}'/>` +
    `</svg>`;
}

function uri(s) {
  return (
    "url(\"data:image/svg+xml," +
    s
      .replace(/%/g, "%25")
      .replace(/#/g, "%23")
      .replace(/</g, "%3C")
      .replace(/>/g, "%3E")
      .replace(/"/g, "%22")
      .replace(/\s+/g, " ")
      .replace(/ /g, "%20") +
    "\")"
  );
}

// --- Les six nappes. Taille 1440 : la pierre est calquée sur la vue sans
// jamais se répéter, il n'y a donc plus de raccord à cacher.
const T = 1440;

// Jour : le fil d'ardoise d'une Carrare, à peine posé sur la dalle.
const jourVeines = veines({
  size: T,
  seed: 17,
  color: "#8b95a1",
  opacity: 0.5,
  freq: "0.004 0.011",
  scale: 150,
  count: 7,
  hair: 16,
  blur: 0.5,
});
const jourFil = veines({
  size: T,
  seed: 41,
  color: "#96a0ac",
  opacity: 0.26,
  freq: "0.011 0.004",
  scale: 170,
  count: 5,
  hair: 10,
  blur: 0.5,
  vertical: true,
});
const jourNappe = svg({
  size: T,
  seed: 5,
  type: "fractalNoise",
  freq: "0.0011 0.0028",
  octaves: 3,
  color: [0.6, 0.65, 0.7],
  maxAlpha: 0.05,
  table: [0.2, 0.4, 0.6, 0.8, 1],
  blur: 24,
});

// Nuit : le même veinage, tiré à l'argent — la veine que la lumière accroche.
const nuitVeines = veines({
  size: T,
  seed: 29,
  color: "#aeb9c6",
  opacity: 0.34,
  freq: "0.004 0.011",
  scale: 150,
  count: 7,
  hair: 16,
  blur: 0.6,
});
const nuitFil = veines({
  size: T,
  seed: 61,
  color: "#9fabb9",
  opacity: 0.18,
  freq: "0.011 0.004",
  scale: 170,
  count: 5,
  hair: 10,
  blur: 0.6,
  vertical: true,
});
const nuitNappe = svg({
  size: T,
  seed: 11,
  type: "fractalNoise",
  freq: "0.0012 0.0032",
  octaves: 3,
  color: [0.55, 0.6, 0.68],
  maxAlpha: 0.13,
  table: [0.2, 0.4, 0.6, 0.8, 1],
  blur: 24,
});

const jour = uri(jourVeines);
const jourF = uri(jourFil);
const jourF2 = uri(jourNappe);
const nuit = uri(nuitVeines);
const nuitF = uri(nuitFil);
const nuitF2 = uri(nuitNappe);

const EXCLUSION =
  ':not(.nubi-table, .nubi-table *, .nubi-terrasse, .nubi-terrasse *, .nubi-club, .nubi-club *, .font-console, .font-console *)';

const JOUR = ["bg-blanc", "bg-white", "bg-ivoire", "bg-perle"]
  .map((c) => `[class*="${c}"]${EXCLUSION}`)
  .concat([`.nubi-jour${EXCLUSION}`]);
const NUIT = ["bg-noir", "bg-encre", "bg-panneau", "bg-nuit"]
  .map((c) => `[class*="${c}"]${EXCLUSION}`)
  .concat([`.nubi-nuit${EXCLUSION}`]);

const entete = `/* =========================================================
   LE MARBRE DES PAGES — la matière des FONDS

   Instruction du 2026-10-19, troisième arbitrage : « quand je parle de marbre
   blanc et noir je parle surtout du fond des pages. je veux ces textures pour
   le fond, il ne s'agit pas de modifier le violet. »

   Ce fichier ne dit DONC AUCUNE COULEUR D'ÉCRITURE. Il ne pose que la pierre
   sous les pages : deux fonds texturés, l'un de jour, l'autre de nuit, et
   rien d'autre. Les rôles — \`or\`, \`plaque\`, \`lumiere\` — restent écrits dans
   \`globals.css\` sous la loi du 2026-10-18 (le bleu du jour, le violet de la
   porte, le néon de la nuit).

   DEUX PIERRES, QUATRE COUCHES CHACUNE. Une pierre polie n'est pas plate :
     · la CHUTE — le lounge, en tête de pile, détaillée plus bas ;
     · la VEINE — des filets droits tracés en SVG puis tordus par
       \`feDisplacementMap\` : c'est le veinage long d'une Carrare, et deux
       familles qui se croisent lui donnent sa direction ;
     · la NAPPE — un mouchetis large et flou, la profondeur du polissage.
   Chaque couche est un SVG en data-URI : aucune image à charger, aucun fichier
   dans \`public/\`, et la pierre reste nette à toutes les densités d'écran.
   Le bruit seul ne suffisait pas : seuillé, il rend des nuages ; déplacé, il
   rend du marbre. Mesure à l'appui, la première tentative tournait à 3,7 %
   d'écart-type sur la dalle de jour et ne se lisait que comme un papier plié.

   LE CALQUE EST ANCRÉ À LA VUE ET NE SE RÉPÈTE PAS (\`background-attachment:
   fixed\` + \`cover\` + \`no-repeat\`). Une page de jour est faite de dix panneaux
   \`bg-blanc\` collés les uns aux autres ; ancré au flux, chacun aurait
   recommencé le motif à son propre coin et la page se serait couverte de
   raccords. Répété sur lui-même, un bruit \`feTurbulence\` n'est pas
   séparable : sa bordure droite ne rejoint pas sa bordure gauche, et la
   dalle se plisserait tous les 45 rem. Ancré à la vue, étiré à la vue, une
   seule fois, tous les panneaux lisent la même pierre au même endroit et il
   n'existe plus de bord à raccorder. C'est la raison d'être de ces trois
   lignes, pas un réglage de confort.

   LA LUMIÈRE DU LOUNGE EST UNE CHUTE, PAS UNE COULEUR. « le orange il faut
   savoir doser … je parlais surtout de lumière et bordure ou effet d'ombre
   léger ». La demande est donc satisfaite par une quatrième couche, posée
   SOUS la pierre : une chute de lumière qui vient d'en haut, hors champ, comme
   la rampe d'un plafond qu'on ne voit pas. Le jour, elle blanchit le haut de
   la dalle et fonce à 4,5 % vers son pied ; la nuit, elle tient 0,13 de néon
   au plafond et s'éteint dans le noir. Aucun orange, aucun ambre — la teinte
   de cette chute est le violet de la porte, déjà dans la charte.

   LE MOTIF NE SE POSE JAMAIS SUR UNE PHOTOGRAPHIE ni sur un lieu : les trois
   portées (\`.nubi-table\`, \`.nubi-terrasse\`, \`.nubi-club\`) et la console
   d'administration (\`.font-console\`) sont exclues par le sélecteur.
========================================================= */

:root {
  /* La chute de lumière, avant la pierre. */
  --nubi-lounge-jour: radial-gradient(140% 105% at 50% -12%, rgb(255 255 255 / 0.96) 0%, rgb(255 255 255 / 0) 46%, rgb(8 9 11 / 0.045) 100%);
  --nubi-lounge-nuit: radial-gradient(150% 112% at 50% -14%, rgb(177 85 221 / 0.13) 0%, rgb(177 85 221 / 0.035) 42%, rgb(0 0 0 / 0.5) 100%);

  /* Le jour : un fil d'ardoise très pâle, 4 % de luminance environ. */
  --nubi-pierre-jour:
    var(--nubi-lounge-jour),
    ${jour},
    ${jourF},
    ${jourF2};
  --nubi-pierre-jour-tailles: cover, cover, cover, cover;

  /* La nuit : un fil clair sur la dalle polie, plus lu que le jour — c'est
     la veine que la lumière du lieu accroche. */
  --nubi-pierre-nuit:
    var(--nubi-lounge-nuit),
    ${nuit},
    ${nuitF},
    ${nuitF2};
  --nubi-pierre-nuit-tailles: cover, cover, cover, cover;
}

@layer base {
  /* Les surfaces de jour prennent la dalle blanche. */
  ${JOUR.join(",\n  ")} {
    background-image: var(--nubi-pierre-jour);
    background-size: var(--nubi-pierre-jour-tailles);
    background-repeat: no-repeat;
    background-attachment: fixed;
  }

  /* Les surfaces de nuit prennent la dalle noire. */
  ${NUIT.join(",\n  ")} {
    background-image: var(--nubi-pierre-nuit);
    background-size: var(--nubi-pierre-nuit-tailles);
    background-repeat: no-repeat;
    background-attachment: fixed;
  }
}
`;

writeFileSync("/home/ares/nubi/src/app/marbre.css", entete);

// Banc d'essai : la même pierre, posée deux fois plein écran, sans rebuild.
writeFileSync(
  "/home/ares/nubi/tmp-check/marbre-bench.html",
  `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>bench</title><style>
*{margin:0;box-sizing:border-box}body{background:#fff;font:12px system-ui}
.b{width:480px;height:300px;position:relative;background-repeat:no-repeat;background-size:${T}px ${T}px;background-position:-400px -300px;border:1px solid #ccc;float:left;margin:6px}
.b span{position:absolute;left:6px;top:6px;background:#fff;padding:2px 6px;border:1px solid #ccc}
.dark{background-color:#08090b}.dark span{background:#111;color:#fff;border-color:#333}
${[
    ["jour-fil-veines", jour, "#fff"],
    ["jour-fil-croise", jourF, "#fff"],
    ["jour-nappe", jourF2, "#fff"],
    ["nuit-fil-veines", nuit, "#08090b"],
    ["nuit-fil-croise", nuitF, "#08090b"],
    ["nuit-nappe", nuitF2, "#08090b"],
  ]
    .map(([k, u, bg], i) => `.b${i}{background-image:${u};background-color:${bg}}`)
    .join("\n")}
</style></head><body>
${[
    "jour-fil-veines",
    "jour-fil-croise",
    "jour-nappe",
    "nuit-fil-veines",
    "nuit-fil-croise",
    "nuit-nappe",
  ]
    .map((k, i) => `<div class="b b${i} ${i > 2 ? "dark" : ""}"><span>${k}</span></div>`)
    .join("\n")}
</body></html>`,
);

writeFileSync(
  "/home/ares/nubi/tmp-check/marbre-test.html",
  `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>marbre</title>
<style>
*{margin:0;box-sizing:border-box}
html,body{background:#fff}
${entete.replace(/\/\*[\s\S]*?\*\//g, "")}
.panneau{min-height:100vh;padding:6rem;position:relative}
.jour{background-color:#fff;color:#08090b}
.nuit{background-color:#08090b;color:#fff}
h2{font:300 3rem/1.1 Georgia,serif;letter-spacing:.02em}
p{max-width:34rem;margin-top:1.5rem;font:400 1rem/1.7 system-ui}
.cadre{margin-top:3rem;height:14rem;border:1px solid currentColor;opacity:.25}
</style></head><body>
<main class="nubi-jour panneau jour"><h2>Le jour — dalle blanche</h2><p>Le fil d'ardoise doit se lire comme une pierre polie : des threads longs, une profondeur large, aucun pli et aucun raccord, même ici où la dalle se termine et où la nuit commence.</p><div class="cadre"></div></main>
<main class="nubi-nuit panneau nuit"><h2>La nuit — dalle noire</h2><p>Le fil clair est la veine que la lumière du lieu accroche. Il reste sous 0,4 de blanc et ne vire jamais au bleu.</p><div class="cadre"></div></main>
</body></html>`,
);

writeFileSync(
  "/home/ares/nubi/tmp-check/marbre.txt",
  [
    ["jour-veines", uri(jourVeines)],
    ["jour-fil", uri(jourFil)],
    ["jour-nappe", uri(jourNappe)],
    ["nuit-veines", uri(nuitVeines)],
    ["nuit-fil", uri(nuitFil)],
    ["nuit-nappe", uri(nuitNappe)],
  ]
    .map(([k, v]) => `${k} (${v.length} octets)\n${v}\n`)
    .join("\n"),
);
console.log(
  [
    ["jour-veines", uri(jourVeines)],
    ["jour-fil", uri(jourFil)],
    ["jour-nappe", uri(jourNappe)],
    ["nuit-veines", uri(nuitVeines)],
    ["nuit-fil", uri(nuitFil)],
    ["nuit-nappe", uri(nuitNappe)],
  ]
    .map(([k, v]) => `${k}: ${v.length} octets`)
    .join("\n"),
);
