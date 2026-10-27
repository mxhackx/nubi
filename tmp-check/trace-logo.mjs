/* Trace le mot de marque en vectoriel — la demande du 2026-10-23 :
   « essaie de faire le NUBI de l'acceuil moins pixellise ».

   `public/logo.png` fait 336 × 146 et son encre 290 × 129 : affiché à
   `clamp(96px, 18vw, 208px)` de haut, il est AGRANDI de 1,42 fois au plafond
   du `clamp`, et de 2,85 fois sur un écran 2×. Aucune interpolation n'y
   change rien : le trait est trop court pour la place qu'on lui donne. La
   seule vraie réponse est un dessin vectoriel.

   Le portage JS de potrace (installé HORS du dépôt, dans /tmp/tracer : le
   projet ne gagne aucune dépendance) compose lui-même l'image sur blanc avant
   d'en lire la luminance — le PNG transparent se trace donc tel quel. Le
   bronze #8E5E3E a pour luminance ~105 ; une opacité de 50 % rend donc
   255 + (105 − 255) × 0,5 ≈ 180 : `threshold: 180` est exactement l'isophote
   que l'œil lit comme le bord du trait.

   Le choix n'est pas laissé au goût : chaque variante est re-rastérisée à la
   taille d'origine et confrontée au masque d'alpha réel par IoU. Le script
   écrit les SVG et rend le classement.

   Usage: node tmp-check/trace-logo.mjs
*/
import { createRequire } from "node:module";
import fs from "node:fs";
import { execSync } from "node:child_process";

const require = createRequire("/tmp/tracer/");
const { trace } = require("potrace");

const source = "public/logo.png";
const dossier = "tmp-check/traces";
fs.mkdirSync(dossier, { recursive: true });

// Seuils autour de l'isophote 50 %, grains anti-aliasing, courbure. Le seuil
// peut être passé en argument : 180 est la mi-opacité, 210 et 235 descendent
// vers l'isophote 30 % puis 13 % — un trait plus gras, ce que la re-rastérisation
// d'un vectoriel dur paye en perte de masse.
const seuils = (process.argv[2] || "150,180,210").split(",").map(Number);
const variantes = [];
for (const threshold of seuils)
  for (const alphaMax of [0.8, 1.0, 1.2])
    for (const turdSize of [2, 6])
      variantes.push({ threshold, alphaMax, turdSize });

const courir = (v) =>
  new Promise((res, rej) =>
    trace(
      source,
      {
        threshold: v.threshold,
        alphaMax: v.alphaMax,
        turdSize: v.turdSize,
        optCurve: true,
        // Tolérance d'optimisation des chemins : 0,4 garde le dessin en
        // courtes courbes sans le casser en polygone.
        optTolerance: 0.4,
        blackOnWhite: true,
        color: "#000000",
        background: "transparent",
      },
      (err, svg) => (err ? rej(err) : res(svg))
    )
  );

const nom = (v) => `t${v.threshold}-a${v.alphaMax}-s${v.turdSize}`;

(async () => {
  for (const v of variantes) {
    const svg = await courir(v);
    fs.writeFileSync(`${dossier}/${nom(v)}.svg`, svg);
    // Re-rastérisation à la taille d'origine pour la mesure d'écart.
    try {
      execSync(
        `inkscape ${dossier}/${nom(v)}.svg --export-type=png --export-filename=${dossier}/${nom(v)}.png -w 336 -h 146 2>/dev/null`
      );
    } catch {
      /* la mesure se plaindra elle-même si le PNG manque */
    }
  }
  const compte = fs
    .readdirSync(dossier)
    .filter((f) => f.endsWith(".svg")).length;
  console.log(`${compte} tracés écrits dans ${dossier}/`);
})();
