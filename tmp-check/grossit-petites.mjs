// Grossit de 2 px les petites écritures du bandeau et de son tiroir, SANS
// toucher au pied de page. Le périmètre est tenu par les bornes des fonctions
// exportées, pas par une mémoire de lignes : `PorteDeBarre` (114) à la veille
// de `Footer`. Chaque ligne modifiée est imprimée avant/après pour audit.
import { readFileSync, writeFileSync } from "node:fs";

const fichier = process.argv[2] ?? "src/app/(app)/components/restaurant-ui.tsx";
const DE = Number(process.argv[3] ?? 114);
const JU = Number(process.argv[4] ?? 1107);
const PAS = Number(process.argv[5] ?? 2);

const lignes = readFileSync(fichier, "utf8").split("\n");
const motifs = [/text-\[(\d+)px\]/g, /text-xs/g];
const echelleXs = 12;
const touches = [];

for (let i = DE - 1; i <= Math.min(JU, lignes.length) - 1; i++) {
  const avant = lignes[i];
  let apres = avant;
  for (const motif of motifs) {
    apres = apres.replace(motif, (tout, px) => {
      const base = px ? Number(px) : echelleXs;
      return `text-[${base + PAS}px]`;
    });
  }
  if (apres !== avant) {
    lignes[i] = apres;
    touches.push(`L${i + 1}\n  - ${avant.trim()}\n  + ${apres.trim()}`);
  }
}

writeFileSync(fichier, lignes.join("\n"));
console.log(`${touches.length} ligne(s) grossie(s) de +${PAS}px entre ${DE} et ${JU} dans ${fichier}`);
console.log(touches.join("\n"));
