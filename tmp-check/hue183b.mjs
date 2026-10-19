/* Les deux bornes qui manquent : la lampe (chaude et claire) et la dalle
   (marbre blanc). Même méthode, pixels filtrés par valeur. */
import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";

const DIR = path.resolve("public/images");
const AMBIANCE = /^(bar|soiree|salle|facade|nubi-|entree|pre-ouverture|evenement|terrasse|piscine|vue)/;
const files = readdirSync(DIR).filter((f) => f.endsWith(".webp") && AMBIANCE.test(f));

function hue(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max === min) return -1;
  if (max === r) return (60 * ((g - b) / (max - min)) + 360) % 360;
  if (max === g) return 60 * ((b - r) / (max - min)) + 120;
  return 60 * ((r - g) / (max - min)) + 240;
}

const lamp = new Map(), slab = new Map();
let nl = 0, ns = 0;

for (const file of files) {
  const buf = execFileSync("convert", [path.join(DIR, file), "-resize", "64x64!", "-depth", "8", "rgb:-"], { encoding: "buffer", maxBuffer: 1 << 24 });
  for (let i = 0; i < Math.floor(buf.length / 3); i++) {
    const r = buf[i*3], g = buf[i*3+1], b = buf[i*3+2];
    const max = Math.max(r,g,b), min = Math.min(r,g,b);
    const sat = max === min ? 0 : (max-min)/max;
    const h = hue(r,g,b);
    const key = `#${[r,g,b].map(v=>Math.round(v/8)*8).map(v=>Math.min(255,v).toString(16).padStart(2,"0")).join("")}`;
    if (max > 170 && sat > 0.35 && h >= 15 && h <= 55) { lamp.set(key,(lamp.get(key)??0)+1); nl++; }
    if (max > 190 && sat < 0.10) { slab.set(key,(slab.get(key)??0)+1); ns++; }
  }
}

const show = (m, total, label) => {
  console.log(`\n— ${label} — ${total} pixels`);
  for (const [k,v] of [...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,10)) console.log(`${k}  ${((v/total)*100).toFixed(1)} %`);
};
show(lamp, nl, "LAMPE (chaude, valeur > 170)");
show(slab, ns, "DALLE CLAIRE (valeur > 190, désaturée)");
