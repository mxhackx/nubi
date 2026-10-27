// Chronologie des retouches de COULEUR et de POLICE dans la session courante.
// But : retrouver les Edit exacts de la passe chaude et du changement de face,
// pour les rejouer à l'envers (new_string → old_string) et rendre « le design
// tel qu'il était avant ».
import fs from "node:fs";

const P = "/home/ares/.qoder/projects/-home-ares-nubi/cdb4e052-3c03-4610-8128-fca3dd8ac6de.jsonl";
const CIBLE = /globals\.css$|layout\.tsx$|book\/page\.tsx$|receipt\.tsx$/;
const CHAUD =
  /dore|champagne|ambre|--nubi-orange|etoile|always-in-the-star|Always in the Star|Revolve|revolve/i;

const lignes = fs.readFileSync(P, "utf8").split("\n");
const hits = [];
lignes.forEach((l, i) => {
  if (!l.trim()) return;
  let o;
  try {
    o = JSON.parse(l);
  } catch {
    return;
  }
  const ts = String(o.timestamp ?? "").slice(0, 16).replace("T", " ");
  const c = o?.message?.content;
  if (!Array.isArray(c)) return;
  for (const part of c) {
    if (part?.type !== "tool_use" || !/^(Edit|MultiEdit|Write)$/.test(part.name || "")) continue;
    const fp = part.input?.file_path || "";
    if (!CIBLE.test(fp)) continue;
    const old = part.input.old_string ?? "";
    const neu = part.input.new_string ?? "";
    const blocs = part.input.edits ?? [];
    const tout = old + "\n" + neu + "\n" + JSON.stringify(blocs);
    if (!CHAUD.test(tout)) continue;
    hits.push({
      i,
      ts,
      fp,
      nom: part.name,
      old,
      neu,
      o: old.replace(/\s+/g, " ").slice(0, 56),
      n: neu.replace(/\s+/g, " ").slice(0, 56),
    });
  }
});

console.log(hits.length + " retouches couleur/police dans la session courante\n");
let jour = "";
hits.forEach((h, k) => {
  const j = h.ts.slice(0, 10);
  if (j !== jour) {
    jour = j;
    console.log("──────── " + j);
  }
  console.log(
    String(k).padStart(3) +
      "  " +
      h.ts.slice(11) +
      "  " +
      h.fp.replace(/^\/home\/ares\/nubi\//, "").padEnd(34) +
      " − " +
      h.o
  );
  console.log("      " + " ".repeat(20) + " + " + h.n);
});
fs.writeFileSync("/tmp/retouches.json", JSON.stringify(hits));
