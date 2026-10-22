// Mesure la luminance rendue d'une region d'une capture et le contraste d'une écriture posée dessus.
// Usage: node tmp-check/bandepix.mjs <png> "x,y,w,h,#fg" ["x,y,w,h,#fg" ...]
import sharp from "sharp";

const [, , file, ...regions] = process.argv;
const lin = (r, g, b) => {
  const f = (c) => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const cr = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const ch = info.channels;
console.log(`${file} — image ${W}x${H}`);

for (const spec of regions) {
  const [x, y, w, h, fg] = spec.split(",");
  const [X, Y, WW, HH] = [x, y, w, h].map(Number);
  const fgr = parseInt(fg.slice(1, 3), 16);
  const fgg = parseInt(fg.slice(3, 5), 16);
  const fgb = parseInt(fg.slice(5, 7), 16);
  const lum = [];
  let glyphe = 0;
  for (let j = Y; j < Math.min(Y + HH, H); j++) {
    for (let i = X; i < Math.min(X + WW, W); i++) {
      const k = (j * W + i) * ch;
      const r = data[k], g = data[k + 1], b = data[k + 2];
      // les pixels proches de la couleur d'écriture sont le glyphe, pas le fond
      if (Math.abs(r - fgr) + Math.abs(g - fgg) + Math.abs(b - fgb) < 60) {
        glyphe++;
        continue;
      }
      lum.push(lin(r, g, b));
    }
  }
  lum.sort((a, b) => a - b);
  const pct = (p) => lum[Math.floor(p * (lum.length - 1))];
  const fgl = lin(fgr, fgg, fgb);
  console.log(
    `y=${Y}..${Y + HH} x=${X}..${X + WW} écriture ${fg} | fond ${(
      (100 * lum.length) /
      (WW * HH)
    ).toFixed(0)}% de pixels (glyphe exclu) L médian=${pct(0.5).toFixed(3)} p95=${pct(
      0.95
    ).toFixed(3)} | contraste médian=${cr(fgl, pct(0.5)).toFixed(
      2
    )} pire(p95)=${cr(fgl, pct(0.95)).toFixed(2)}`
  );
}
