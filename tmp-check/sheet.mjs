import sharp from "sharp";
const slugs = process.argv.slice(2);
const W=360,H=240;
const tiles = [];
for (const s of slugs) {
  const buf = await sharp(`public/images/${s}.webp`).resize({width:W,height:H,fit:"cover",position:"centre"}).png().toBuffer();
  tiles.push(buf);
}
const cols=3, rows=Math.ceil(tiles.length/cols);
const comp = sharp({create:{width:cols*W,height:rows*H,channels:4,background:{r:0,g:0,b:0,alpha:1}}});
const ov=[];
tiles.forEach((b,i)=>ov.push({input:b,left:(i%cols)*W,top:Math.floor(i/cols)*H}));
await comp.composite(ov).png().toFile("/tmp/sheet.png");
for (const s of slugs) { const m = await sharp(`public/images/${s}.webp`).metadata(); console.log(s, m.width+"x"+m.height); }
