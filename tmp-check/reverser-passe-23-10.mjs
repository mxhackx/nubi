/* REVERSER la passe du 2026-10-23 (police « Always in the Star » + palette chaude).

   La session a enregistré chaque retouche avec son `old_string` et son
   `new_string`. Rejouer ces paires À L ENVERS, de la plus récente à la plus
   ancienne, rend le texte d avant la passe — et lui seul : aucune valeur
   n est réécrite à la main, donc rien n est deviné.

   `node tmp-check/reverser-passe-23-10.mjs`        → état des lieux, rien n écrit
   `node tmp-check/reverser-passe-23-10.mjs ecrire` → applique le renversement

   Un jeton n est remplacé que s il apparaît EXACTEMENT une fois ; sinon
   CONFLIT signalé et la paire est sautée, pour ne jamais toucher au hasard. */
import fs from "node:fs";

const ECRIRE = process.argv[2] === "ecrire";
const P = "/home/ares/.qoder/projects/-home-ares-nubi/cdb4e052-3c03-4610-8128-fca3dd8ac6de.jsonl";
const FICHIERS = [/globals\.css$/, /app\/layout\.tsx$/, /\(app\)\/book\/page\.tsx$/, /receipt\.tsx$/];
const DE = "2026-10-23",
  JUSQU = "2026-10-23 14:20"; // la passe finit à 14:12 ; le logo vectoriel du hero vient après et ne se retire pas

const paires = [];
fs.readFileSync(P, "utf8").split("\n").forEach((l) => {
  if (!l.trim()) return;
  let o;
  try {
    o = JSON.parse(l);
  } catch {
    return;
  }
  const ts = String(o.timestamp ?? "").slice(0, 16).replace("T", " ");
  if (ts < DE || ts > JUSQU) return;
  const c = o?.message?.content;
  if (!Array.isArray(c)) return;
  for (const part of c) {
    if (part?.type !== "tool_use" || !/^(Edit|MultiEdit)$/.test(part.name || "")) continue;
    const fp = part.input?.file_path || "";
    if (!FICHIERS.some((r) => r.test(fp))) continue;
    const sauts =
      part.name === "MultiEdit"
        ? (part.input.edits ?? []).map((e) => ({ old: e.old_string ?? "", neu: e.new_string ?? "", multi: !!e.allow_multiple }))
        : [{ old: part.input.old_string ?? "", neu: part.input.new_string ?? "", multi: !!part.input.allow_multiple }];
    for (const s of sauts) if (s.old || s.neu) paires.push({ ts, fp, ...s });
  }
});

const parFichier = new Map();
for (const p of paires) {
  if (!parFichier.has(p.fp)) parFichier.set(p.fp, []);
  parFichier.get(p.fp).push(p);
}

let ok = 0,
  conflits = [];
for (const [fp, liste] of parFichier) {
  const avant = fs.readFileSync(fp, "utf8");
  let texte = avant;
  const journal = [];
  for (const p of liste.slice().reverse()) {
    const n = p.neu === "" ? 0 : texte.split(p.neu).length - 1;
    if (n === 0) {
      conflits.push([fp, p.ts, "introuvable", p.neu.slice(0, 50)]);
      journal.push("  − " + p.ts + "  SAUTÉ (new_string absent — déjà renversé ou réécrit depuis)");
      continue;
    }
    if (n > 1 && !p.multi) {
      conflits.push([fp, p.ts, n + " occurrences", p.neu.slice(0, 50)]);
      journal.push("  − " + p.ts + "  SAUTÉ (" + n + " occurrences)");
      continue;
    }
    texte = texte.split(p.neu).join(p.old);
    ok++;
    journal.push("  ✓ " + p.ts + "  renversé (" + n + "×)" + (p.multi ? " [multiple]" : ""));
  }
  console.log("\n" + fp.replace("/home/ares/nubi/", "") + " — " + liste.length + " paires");
  console.log(journal.join("\n"));
  if (ECRIRE && texte !== avant) {
    fs.writeFileSync(fp + ".avant-revers-23-10", avant);
    fs.writeFileSync(fp, texte);
    console.log("  écrit (" + avant.length + " → " + texte.length + " octets ; sauvegarde dans " + fp.split("/").pop() + ".avant-revers-23-10)");
  }
}
console.log("\n" + ok + " paires renversées, " + conflits.length + " saut" + (conflits.length > 1 ? "s" : "") + ".");
for (const c of conflits) console.log("  CONFLIT " + c[0].replace("/home/ares/nubi/", "") + " " + c[1] + " : " + c[2] + " — " + c[3]);
if (!ECRIRE) console.log("\n(dry run — relancer avec `ecrire`)");
