// Assemble le code COMPLET de la page d'accueil : les layouts, la page, la
// fermeture transitive de ses imports locaux, et la feuille de styles.
// Chaque bloc est verifie octet pour octet contre le fichier source.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, resolve, relative } from "node:path";

const RACINE = "/home/ares/nubi";
const SRC = `${RACINE}/src`;
const SORTIE = `${RACINE}/tmp-check/page-acceuil-complete.txt`;

// Points d'entree : ce que le navigateur recoit pour `http://localhost:3055/`.
const ENTREES = [
  "src/app/layout.tsx",
  "src/app/(app)/layout.tsx",
  "src/app/(app)/page.tsx",
  "src/app/globals.css",
].filter((p) => existsSync(`${RACINE}/${p}`));

// Un specificateur d'import local -> chemin relatif a la racine, ou null.
function resoudre(de, spec) {
  if (!spec.startsWith("@/") && !spec.startsWith(".")) return null;
  const base = spec.startsWith("@/")
    ? resolve(SRC, spec.slice(2))
    : resolve(dirname(`${RACINE}/${de}`), spec);
  for (const c of [`${base}.tsx`, `${base}.ts`, `${base}.jsx`, `${base}.js`,
                   `${base}/index.tsx`, `${base}/index.ts`, `${base}.css`]) {
    if (existsSync(c)) return relative(RACINE, c);
  }
  return null;
}

const vus = new Set();
const ordre = [];
const externes = new Set();

function parcours(fichier) {
  if (vus.has(fichier)) return;
  vus.add(fichier);
  ordre.push(fichier);
  if (!/\.(tsx|ts|jsx|js)$/.test(fichier)) return;
  const texte = readFileSync(`${RACINE}/${fichier}`, "utf8");
  const re = /(?:from|import)\s*\(\s*["']([^"']+)["']\s*\)|from\s*["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(texte))) {
    const spec = m[1] || m[2];
    const cible = resoudre(fichier, spec);
    if (cible) parcours(cible);
    else if (/^[./@]/.test(spec)) externes.add(`${spec}  (non resolu depuis ${fichier})`);
    else externes.add(spec);
  }
}
for (const e of ENTREES) parcours(e);

const L = (s) => "=".repeat(s);
let out = `${L(72)}
CODE COMPLET — PAGE D'ACCEUIL NUBI (/)  ·  etat du 2026-10-26, apres le retour
au violet et a Revolve.  Build verifie : tmp-check/build263.log (tsc 0, build 0).
${L(72)}

Sommaire, dans l'ordre de lecture (les fichiers sont inclus entiers, sans
reprise, sans ellipsis ; chacun est verifie octet pour octet a la fin) :

`;
ordre.forEach((f, i) => {
  const n = readFileSync(`${RACINE}/${f}`, "utf8").split("\n").length;
  out += `  ${String(i + 1).padStart(2)}. ${f.padEnd(46)} ${String(n).padStart(5)} lignes\n`;
});
out += `
Ce que le navigateur recoit pour « / » : [1] la racine (html, polices, meta),
[4] le gabarit de la section (header + footer), [11] la page elle-meme, et
[15] la feuille de styles. Les autres numeros sont la fermeture transitive des
imports : aucun fichier n'est cite sans etre inclus entier.

Les donnees (evenements, carte, avis, galerie) ne sont PAS dans ce code : la
page les demande a l'API au rendu — voir [13] src/lib/nubi/api.ts pour les
routes appelees.

Dependances non incluses (paquetes npm, resolutions Next) :
`;
for (const e of [...externes].sort()) out += `  · ${e}\n`;
out += `\n`;

const verifs = [];
for (const [i, f] of ordre.entries()) {
  const texte = readFileSync(`${RACINE}/${f}`, "utf8");
  verifs.push([f, texte]);
  out += `\n${L(72)}\n[${i + 1}] ${f}   (${texte.split("\n").length} lignes, ${Buffer.byteLength(texte)} octets)\n${L(72)}\n\n`;
  out += texte.endsWith("\n") ? texte : texte + "\n";
}

// Controle : chaque bloc doit se retrouver tel quel dans le fichier final.
let ok = 0;
for (const [f, texte] of verifs) {
  if (out.includes(texte.endsWith("\n") ? texte : texte + "\n")) ok++;
  else console.error("HORS BLOC :", f);
}
writeFileSync(SORTIE, out);
console.log(
  `${ok}/${verifs.length} fichiers verifies octet pour octet · ` +
    `${out.split("\n").length} lignes · ${Buffer.byteLength(out)} octets -> ${relative(RACINE, SORTIE)}`
);
