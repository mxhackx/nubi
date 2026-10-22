import sharp from "sharp";
const s = process.argv[2];
await sharp(`public/images/${s}.webp`).resize({width:700}).png().toFile(`/tmp/${s}.png`);
