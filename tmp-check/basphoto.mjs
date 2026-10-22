// Luminance du TIERS DU BAS d'une photographie (là où le hero écrit) et contraste
// rendu pour l'or clair de la portée et pour le blanc de la marque.
// Usage: node tmp-check/basphoto.mjs public/images/xxx.webp [...]
import sharp from "sharp";

const lin = (r, g, b) => {
  const f = (c) => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const cr = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const OR = lin(0xe2, 0xc4, 0x7b);
const BLANC = lin(255, 255, 255);
const OR_PROFOND = lin(0x8a, 0x6a, 0x1e);

for (const file of process.argv.slice(2)) {
  const { data, info } = await sharp(file)
    .resize(160, 160, { fit: "inside" })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: ch } = info;
  const lum = [];
  for (let y = Math.floor(H * 0.5); y < Math.floor(H * 0.92); y++) {
    for (let x = 0; x < W; x++) {
      const k = (y * W + x) * ch;
      lum.push(lin(data[k], data[k + 1], data[k + 2]));
    }
  }
  lum.sort((a, b) => a - b);
  const pct = (p) => lum[Math.floor(p * (lum.length - 1))];
  const m = pct(0.5);
  console.log(
    `${file.split("/").pop().padEnd(34)} bas de cadre L médian=${m.toFixed(3)} p95=${pct(
      0.95
    ).toFixed(3)} | or clair ${cr(OR, m).toFixed(2)} · blanc ${cr(
      BLANC,
      m
    ).toFixed(2)} · or profond ${cr(OR_PROFOND, pct(0.95)).toFixed(2)} (sur p95)`
  );
}
