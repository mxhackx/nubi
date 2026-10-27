// Diff des deux passes `couleurs.expr` — loi du 2026-10-23.
// Usage: node tmp-check/diff-palettes.mjs [route ...]
import { readFileSync } from "node:fs";

const dir = process.env.DIR || "tmp-check/palettes";
const load = (n) => {
  try {
    return JSON.parse(readFileSync(`${dir}/${n}.json`, "utf8"));
  } catch {
    return null;
  }
};
const P1 = process.env.AVANT || "froid";
const P2 = process.env.APRES || "chaud";
const routes = process.argv.slice(2).length
  ? process.argv.slice(2)
  : [
      "acceuil", "club", "terrasse", "restaurant", "carte", "book",
      "privatisation", "blog", "contact", "gallery",
    ];

const isHex = (v) => /^#[0-9a-f]{3,8}$/i.test(String(v).trim());
const hex = (v) => String(v).trim().toLowerCase();

// oklab(L a b) -> sRGB, puis delta de perceptibilité entre deux couleurs rendues
function parse(v) {
  const s = String(v).trim();
  let m = s.match(/^rgba?\(([^)]+)\)$/i);
  if (m) {
    const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 };
  }
  m = s.match(/^#([0-9a-f]{6})$/i);
  if (m) {
    const n = parseInt(m[1], 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }
  m = s.match(/^oklab\(([^)]+)\)$/i);
  if (m) {
    const [l, a, b] = m[1].split(/[\s]+/).filter(Boolean);
    const L = l.endsWith("%") ? Number(l.slice(0, -1)) / 100 : Number(l);
    return oklabToRgb(L, Number(a), Number(b));
  }
  return null;
}
function oklabToRgb(L, A, B) {
  const l_ = L + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = L - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = L - 0.0894841775 * A - 1.291485548 * B;
  const l3 = l_ ** 3, m3 = m_ ** 3, s3 = s_ ** 3;
  let r = 4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  let g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  let b = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3;
  const f = (x) => {
    x = x <= 0.0031308 ? 12.92 * x : 1.055 * Math.max(x, 0) ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, x)) * 255);
  };
  return { r: f(r), g: f(g), b: f(b), a: 1 };
}
const dist = (x, y) => {
  const a = parse(x), b = parse(y);
  if (!a || !b) return null;
  return Math.round(Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2) * 10) / 10;
};

let echappees = 0;
for (const r of routes) {
  const froid = load(`${P1}-${r}`);
  const chaud = load(`${P2}-${r}`);
  if (!froid || !chaud) {
    console.log(`\n### ${r}: baseline ou passe chaude absente`);
    continue;
  }
  // Une baseline prise sur une URL differente n'est pas comparable (la galerie a
  // ete saluee a /gallery avant de devenir /galerie : le froid est une 404).
  if (froid.url !== chaud.url) {
    console.log(
      `\n### ${r}: HORS COMPARAISON — baseline ${froid.url}, passe chaude ${chaud.url}`
    );
    continue;
  }
  console.log(`\n### ${r}  (${froid.url} -> ${chaud.url})`);
  // 1. les jetons, par surface
  for (const surface of Object.keys(chaud.jetons)) {
    const a = froid.jetons[surface] || {};
    const b = chaud.jetons[surface] || {};
    const diffs = [];
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      if (hex(a[k]) !== hex(b[k])) diffs.push(`${k}: ${a[k] || "—"} -> ${b[k] || "—"}`);
    }
    const identiques = Object.keys(b).length - diffs.length;
    console.log(
      `  jetons ${surface}: ${identiques}/${Object.keys(b).length} identiques` +
        (diffs.length ? `\n    ${diffs.join("\n    ")}` : "")
    );
  }
  // 2. les écritures: table « couleur | fond | cerne »
  const ec = (o) => {
    const m = new Map();
    for (const [cle, n] of Object.entries(o)) m.set(cle, n);
    return m;
  };
  const fa = ec(froid.ecritures), fb = ec(chaud.ecritures);
  const touches = [];
  for (const [cle, n] of fb) if (!fa.has(cle)) touches.push(`+ ${n}x ${cle}`);
  for (const [cle, n] of fa) if (!fb.has(cle)) touches.push(`- ${n}x ${cle}`);
  console.log(`  ecritures: ${fb.size}/${fa.size} cles, ${touches.length} changees`);
  for (const t of touches.slice(0, 40)) console.log(`    ${t}`);
  // 3. les portes
  const pa = froid.portes, pb = chaud.portes;
  let gate = 0;
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i], y = pb[i];
    if (!x || !y) { console.log(`  porte ${i}: ${x ? "-" : "+"} ${(y || x).nom}`); gate++; continue; }
    for (const champ of ["ecriture", "cerne", "fond"]) {
      if (hex(x[champ]) !== hex(y[champ])) { console.log(`  porte «${y.nom}» ${champ}: ${x[champ]} -> ${y[champ]}`); gate++; }
    }
    if (dist(x.glace, y.glace) !== null && dist(x.glace, y.glace) > 6) {
      console.log(`  porte «${y.nom}» glace deplacee (dE ${dist(x.glace, y.glace)})`);
      gate++;
    }
    if (hex(x.nom) !== hex(y.nom) || x.cls !== y.cls) { console.log(`  porte ${i}: libelle/classe changes`); gate++; }
  }
  console.log(`  portes: ${pb.length}/${pa.length}, ${gate} differences`);
  // La boîte ne se juge que sur les surfaces qui portent de l'encre : `racine`
  // est la balise <html>, et sous `.nubi-club` elle ne rend rien — toute la page
  // est peinte par la portée. Les valeurs chaudes y figurent donc sans jamais
  // paraitre ; la fuite est cherchée ailleurs, par `club-fuite.expr`.
  const boisson =
    r === "club" &&
    (touches.length ||
      gate ||
      ["main", "bandeau", "pied"].some(
        (s) => JSON.stringify(froid.jetons[s]) !== JSON.stringify(chaud.jetons[s])
      ));
  if (boisson) echappees++;
}
console.log(
  `\n${echappees ? "ECHEC — la boîte a bougé (" + echappees + ")" : "OK — signature de /club identique (main, bandeau, pied)"}`
);
