const fs = require("fs");

const file = "/home/ares/nubi/src/app/(app)/page.tsx";
const src = fs.readFileSync(file, "utf8");
const lines = src.split("\n");

const SEP = "      {/* =========================================================";
const END = "      ========================================================== */}";

function bandHeaderLines(name) {
  const hits = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].trim() === name) {
      if (lines[i - 1] !== SEP) throw new Error(`band ${name}: ligne précédente n'est pas le séparateur`);
      hits.push(i - 1);
    }
  }
  if (hits.length !== 1) throw new Error(`band ${name}: ${hits.length} occurrences attendues 1`);
  return hits[0];
}

const amber = bandHeaderLines("AMBER / GREEN ATMOSPHERE");
const instinct = bandHeaderLines("NUBI INSTINCT");
const finalImage = bandHeaderLines("FINAL IMAGE");
const reviews = bandHeaderLines("REVIEWS");

if (!(amber < instinct && instinct < finalImage && finalImage < reviews)) {
  throw new Error("ordre des bandes inattendu");
}

// La ligne qui précède le bloc à supprimer est celle qui ferme la bande précédente
// (</section>) : on coupe de la ligne vide après cette fermeture jusqu'à 'reviews'.
const start = amber;
const stop = reviews; // exclusif

const removed = lines.slice(start, stop);
if (removed.at(-1).trim() !== "") throw new Error("le bloc ne finit pas sur une ligne vide");

const out = [...lines.slice(0, start), ...lines.slice(stop)];
fs.writeFileSync(file, out.join("\n"), "utf8");

console.log(
  `suppression ${start + 1}..${stop} (${removed.length} lignes) : AMBER/GREEN + NUBI INSTINCT + FINAL IMAGE`
);
