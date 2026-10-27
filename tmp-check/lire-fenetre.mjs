// Imprime les paires Edit/MultiEdit du 2026-10-23 (fenetre 11:50-14:20) pour les
// fichiers que la reversion ne couvre pas. Usage: node tmp-check/lire-fenetre.mjs [regex]
import { openSync, readSync } from "node:fs";

const P = "/home/ares/.qoder/projects/-home-ares-nubi/cdb4e052-3c03-4610-8128-fca3dd8ac6de.jsonl";
const FILTRE = process.argv[2] || "page\\.tsx|media\\.ts$";
const DE = "11:50";
const A = "14:20";

const fd = openSync(P, "r");
const chunk = Buffer.alloc(4 * 1024 * 1024);
let pos = 0;
let rem = "";
let done = false;
while (!done) {
  const n = readSync(fd, chunk, 0, chunk.length, pos);
  if (n <= 0) break;
  pos += n;
  rem += chunk.slice(0, n).toString("utf8");
  let i;
  while ((i = rem.indexOf("\n")) >= 0) {
    const line = rem.slice(0, i);
    rem = rem.slice(i + 1);
    let o;
    try {
      o = JSON.parse(line);
    } catch {
      continue;
    }
    const msg = o.message;
    if (!msg || msg.role !== "assistant") continue;
    const t = String(o.timestamp || "");
    if (!t.startsWith("2026-10-23")) continue;
    const hm = t.slice(11, 16);
    if (hm < DE || hm > A) continue;
    for (const c of [].concat(msg.content || [])) {
      if (!c || c.type !== "tool_use") continue;
      if (c.name !== "Edit" && c.name !== "MultiEdit") continue;
      const f = c.input.file_path || "";
      if (!new RegExp(FILTRE).test(f)) continue;
      console.log(`\n==== ${t}  ${f}  (allow_multiple=${!!c.input.allow_multiple})`);
      console.log("--- AVANT ---\n" + c.input.old_string);
      console.log("--- APRES ---\n" + c.input.new_string);
    }
  }
}
