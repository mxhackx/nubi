const fs = require("fs");
const file = "/home/ares/nubi/src/app/(app)/terrasse/page.tsx";
const lines = fs.readFileSync(file, "utf8").split("\n");

const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

/* Bandes repérées par leur contenu, jamais par une ligne mémorisée. */
const momentsStart = lines.findIndex(
  (l) => l === '      <section className="border-t border-ivoire/10 py-28 md:py-40">'
);
assert(momentsStart !== -1, "bande des moments introuvable");
assert(
  lines.slice(momentsStart, momentsStart + 60).some((l) => l.includes("Au fil")),
  "la bande trouvée ne contient pas « Au fil »"
);
let momentsEnd = -1;
for (let i = momentsStart; i < momentsStart + 80; i++) {
  if (lines[i] === "      </section>") {
    momentsEnd = i;
    break;
  }
}
assert(momentsEnd !== -1, "fin de la bande des moments introuvable");
assert(lines[momentsEnd + 1].trim() === "", "ligne vide attendue après la bande");

const espritStart = lines.findIndex(
  (l) => l.includes('nubi-voile-ciel border-t')
);
assert(espritStart !== -1, "bande de l'esprit introuvable");
assert(espritStart < momentsStart, "ordre attendu : esprit avant moments");

const block = lines.slice(momentsStart, momentsEnd + 2); // + la ligne vide
const rest = [...lines.slice(0, momentsStart), ...lines.slice(momentsEnd + 2)];

/* L'insertion se fait devant l'ouverture de la bande de l'esprit, qui a
   bougé d'autant de lignes que le bloc retiré. */
const insertAt = rest.findIndex((l) => l.includes('nubi-voile-ciel border-t'));
assert(insertAt !== -1, "point d'insertion introuvable");

const out = [...rest.slice(0, insertAt), ...block, ...rest.slice(insertAt)];
fs.writeFileSync(file, out.join("\n"), "utf8");
console.log(`déplacé : ${block.length} lignes avant la bande de l'esprit`);
