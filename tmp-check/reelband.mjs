import sharp from "sharp";
import fs from "node:fs";
const dossier = "tmp-check/reelframes";
const fichiers = fs.readdirSync(dossier).filter(f => f.endsWith(".jpg")).sort();
const L = (r,g,b) => 0.2126*r + 0.7152*g + 0.0722*b;
const lignes = [];
for (const f of fichiers) {
  const t = Number(f.replace(/\D/g,"")) - 1;
  const { data, info } = await sharp(`${dossier}/${f}`).raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  // bande de lecture rendue : l'image couvre le hero, les 6 % de chaque côté
  // sont rognés et toute la hauteur se montre -> on sonde le centre 60 % × 70 %.
  const x0 = Math.round(W*0.20), x1 = Math.round(W*0.80);
  const y0 = Math.round(H*0.20), y1 = Math.round(H*0.95);
  let somme = 0, n = 0, max = 0;
  const hist = new Array(256).fill(0);
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y*W + x)*info.channels;
    const l = L(data[i], data[i+1], data[i+2]);
    somme += l; n++; if (l > max) max = l;
    hist[Math.min(255, Math.round(l))]++;
  }
  // médiane + part de pixels au-dessus de 171 (le plafond de la loi)
  let cum = 0, med = 0;
  for (let v = 0; v < 256; v++) { cum += hist[v]; if (cum >= n/2) { med = v; break; } }
  const clairs = hist.slice(172).reduce((a,b)=>a+b,0) / n;
  lignes.push({ t, moyenne: +(somme/n).toFixed(1), mediane: med, max: +max.toFixed(0), auDessusDuPlafond: +(clairs*100).toFixed(1) });
}
for (const l of lignes) console.log(`${String(l.t).padStart(2)}s  moy=${String(l.moyenne).padStart(5)}  med=${String(l.mediane).padStart(3)}  max=${String(l.max).padStart(3)}  >171=${l.auDessusDuPlafond}%`);
// meilleures fenêtres glissantes de 7 s (moyenne des moyennes)
const F = 7;
const fenetres = [];
for (let d = 0; d + F <= lignes.length; d++) {
  const g = lignes.slice(d, d + F);
  fenetres.push({ d, moy: +(g.reduce((a,x)=>a+x.moyenne,0)/F).toFixed(1), pire: Math.max(...g.map(x=>x.auDessusDuPlafond)) });
}
fenetres.sort((a,b)=>a.moy-b.moy);
console.log("\nFenêtres de 7 s les plus sombres :");
for (const f of fenetres.slice(0,10)) console.log(`  départ ${f.d}s → ${f.d+F}s  moyenne=${f.moy}  pire>171=${f.pire}%`);
