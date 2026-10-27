// Réécrit les deux lignes d'index abrogées et ajoute la note du 26-10.
import { readFileSync, writeFileSync } from "node:fs";

const P = "/home/ares/.qoder/projects/-home-ares-nubi/memory/MEMORY.md";
const lines = readFileSync(P, "utf8").split("\n");

const POLICE =
  "- [Police display](nubi-police-display.md) — **ABROGÉE 26-10 : le display est Revolve de nouveau** ([[nubi-retour-violet-revolve-2026-10-26]]) ; reste la loi mesurée : une face 26–46 % plus large rogne les titres sous `overflow: clip` → plafonner en vw et scanner le bord droit, et une passe de police déplace aussi les tailles dans les pages";
const CHAUDE =
  "- [Bréviaire chaud du 23-10](nubi-palette-chaude-2026-10-23.md) — **ABROGÉ 26-10** ([[nubi-retour-violet-revolve-2026-10-26]]) ; garde les valeurs mesurées (jaune 1,44 sur blanc → interdit), le /club épinglé et les gardes `tmp-check/chaud-*`, devenues muettes";
const NOUVELLE =
  "- [Retour violet + Revolve (26-10)](nubi-retour-violet-revolve-2026-10-26.md) — état de référence = 22-10 au soir ; méthode = rejouer les paires Edit du transcript à lenvers (`reverser-passe-23-10.mjs`, 60 paires, 1 conflit à réparer à la main) ; preuve = 26/26 jetons sur 9 routes ; `diff-palettes.mjs` accepte `AVANT=`/`APRES=`";

let n = 0;
const out = lines.map((l) => {
  if (l.startsWith("- [Police display](nubi-police-display.md)")) {
    n++;
    return POLICE;
  }
  if (l.startsWith("- [Bréviaire chaud du 23-10](nubi-palette-chaude-2026-10-23.md)")) {
    n++;
    return CHAUDE;
  }
  return l;
});
if (!out.some((l) => l.includes("nubi-retour-violet-revolve-2026-10-26.md"))) {
  out.push(NOUVELLE);
  n++;
}
writeFileSync(P, out.join("\n"));
console.log(n + " lignes ecrites / " + out.length + " au total");
