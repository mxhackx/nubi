/* Contact sheet d'un hero : chaque fichier est rogné comme le fera le
   navigateur (PageHero = `absolute inset-0 h-full w-full object-cover`,
   position par défaut = centre), puis légendé.

   Usage: node tmp-check/crop-hero.mjs <sortie.png> <largeur> <hauteur> <slug> [<slug> ...]
   (les slugs sont des fichiers de public/images, sans extension) */
import sharp from "sharp";

const [, , sortie = "/tmp/hero-sheet.png", wl = "480", hl = "300", ...slugs] =
  process.argv;

if (slugs.length === 0) {
  console.error("aucun slug fourni");
  process.exit(1);
}

const W = Number(wl);
const H = Number(hl);
const LAB = 26;
const cols = Math.min(3, slugs.length);
const rows = Math.ceil(slugs.length / cols);

const tiles = [];

for (let i = 0; i < slugs.length; i++) {
  const slug = slugs[i];
  const file = `public/images/${slug}.webp`;

  const crop = await sharp(file)
    .resize({ width: W, height: H, fit: "cover", position: "centre" })
    .composite([
      {
        input: Buffer.from(
          `<svg width="${W}" height="${LAB}"><rect width="${W}" height="${LAB}" fill="#000"/><text x="8" y="17" font-family="monospace" font-size="13" fill="#fff">${slug} · ${i + 1}</text></svg>`
        ),
        top: 0,
        left: 0,
      },
    ])
    .png()
    .toBuffer();

  tiles.push({
    input: crop,
    left: (i % cols) * W,
    top: Math.floor(i / cols) * (H + LAB),
  });
}

await sharp({
  create: {
    width: cols * W,
    height: rows * (H + LAB),
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 1 },
  },
})
  .composite(tiles)
  .png()
  .toFile(sortie);

console.log(sortie);

for (const slug of slugs) {
  const m = await sharp(`public/images/${slug}.webp`).metadata();
  console.log(`${slug}  ${m.width}x${m.height}`);
}
