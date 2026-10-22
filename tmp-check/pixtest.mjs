import sharp from "sharp";
const L = (r,g,b)=>{const f=c=>{c/=255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4};return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)};
const cr=(l1,l2)=>{const a=Math.max(l1,l2)+0.05,b=Math.min(l1,l2)+0.05;return (a/b)};
const file = process.argv[2];
const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
function region(x0,y0,w,h,label,fgHex){
  const acc=[];const seen=new Map();
  for(let y=y0;y<Math.min(y0+h,H);y++)for(let x=x0;x<Math.min(x0+w,W);x++){
    const i=(y*W+x)*info.channels;const r=data[i],g=data[i+1],b=data[i+2];
    acc.push(L(r,g,b));
    const k=`rgb(${r},${g},${b})`;seen.set(k,(seen.get(k)||0)+1);
  }
  acc.sort((a,b)=>a-b);
  const pct=(p)=>acc[Math.floor(p*(acc.length-1))];
  const fg=`#${fgHex.slice(1,3)}${fgHex.slice(3,5)}${fgHex.slice(5,7)}`;
  const fgl=L(parseInt(fgHex.slice(1,3),16),parseInt(fgHex.slice(3,5),16),parseInt(fgHex.slice(5,7),16));
  const top=[...seen.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>`${k} ${(100*v/acc.length).toFixed(1)}%`).join(" | ");
  console.log(`${label}: L p5=${pct(0.05).toFixed(3)} median=${pct(0.5).toFixed(3)} p95=${pct(0.95).toFixed(3)} | ${fgHex} vs median => ${cr(fgl,pct(0.5)).toFixed(2)}, vs p95 => ${cr(fgl,pct(0.95)).toFixed(2)} | dominant ${top}`);
}
region(64,533,417,125,"hero « Au soleil. »","#e2c47b");
region(64,414,219,16,"hero eyebrow","#e2c47b");
