// Contraste des écritures du fronton sur la photographie de fond, mesuré sur
// les pixels réellement rendus : les écritures sont levées, la capture donne
// le fond seul, et chaque rectangle de texte est lu dedans.
// Usage: node /tmp/hero-contraste.mjs <port> <largeur> <hauteur>
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const [, , portArg = "3055", wArg = "1440", hArg = "900"] = process.argv;
const W = Number(wArg);
const H = Number(hArg);
const PORT = 9334;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(
  "/usr/bin/google-chrome",
  ["--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", `--remote-debugging-port=${PORT}`, "about:blank"],
  { stdio: "ignore" },
);

async function targets() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page;
    } catch {}
    await sleep(250);
  }
  throw new Error("chrome introuvable");
}

const page = await targets();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => {
  ws.addEventListener("open", r, { once: true });
  ws.addEventListener("error", j, { once: true });
});
let id = 0;
const pending = new Map();
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, { resolve, reject });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const ev = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  return r.result?.value;
};

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: `http://localhost:${portArg}/` });
await sleep(7000);

// Les cibles : ce qui s'écrit ou se pose sur la photographie, dans le `<section>`
// qui porte `bg-noir`.
const cibles = await ev(`(() => {
  const sec = document.querySelector('main > div > section');
  const img = sec.querySelector(':scope > img');
  const noms = {
    'lieu': 'span.text-\\\\[10px\\\\]',
    'mot (logo)': 'h1 img',
    'accroche': 'p.text-base',
    'porte pleine': 'a.nubi-bouton-pleine',
    'porte glace': 'a.nubi-bouton-fruste',
    'explorer': 'a[href="#worlds"]',
  };
  const out = [];
  for (const [nom, sel] of Object.entries(noms)) {
    const el = sec.querySelector(sel);
    if (!el) { out.push({ nom, absente: true }); continue; }
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    out.push({
      nom,
      x: Math.round(r.x), y: Math.round(r.y),
      w: Math.round(r.width), h: Math.round(r.height),
      couleur: cs.color,
      opacite: cs.opacity,
      texte: (el.alt || el.textContent || '').trim().slice(0, 24),
    });
  }
  return JSON.stringify({
    img: { src: img?.currentSrc || img?.src, complete: img?.complete, nw: img?.naturalWidth, nh: img?.naturalHeight,
           rect: img ? (({x,y,width,height}) => ({x: Math.round(x), y: Math.round(y), w: Math.round(width), h: Math.round(height)}))(img.getBoundingClientRect()) : null,
           opacite: img ? getComputedStyle(img).opacity : null },
    portee: getComputedStyle(sec).getPropertyValue('--nubi-ivoire').trim(),
    ciblees: out,
  });
})()`);

const data = JSON.parse(cibles);

// Fond seul : toutes les écritures du fronton levées, y compris le mot-image.
await ev(`(() => {
  const sec = document.querySelector('main > div > section');
  sec.querySelectorAll(':scope > div, :scope > *:not(img)').forEach(el => {
    if (el.tagName === 'IMG' && el.closest('h1')) return;
    el.style.visibility = 'hidden';
  });
  sec.querySelectorAll('h1, span, p, a, ul, li').forEach(el => { el.style.visibility = 'hidden'; });
  return 'leve';
})()`);
await sleep(1200);
const shot = await send("Page.captureScreenshot", { format: "png" });
writeFileSync("/tmp/hero-fond.png", Buffer.from(shot.data, "base64"));
ws.close();
chrome.kill();

// Lecture des pixels
const { data: px, info } = await sharp("/tmp/hero-fond.png").removeAlpha().raw().toBuffer({ resolveWithObject: true });
const lum = (r, g, b) => {
  const f = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const gris = (v) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
const ratio = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

const lignes = [];
for (const c of data.ciblees) {
  if (c.absente) { lignes.push(`${c.nom.padEnd(14)} ABSENTE`); continue; }
  const vals = [];
  const y0 = Math.max(0, c.y), y1 = Math.min(info.height - 1, c.y + c.h - 1);
  const x0 = Math.max(0, c.x), x1 = Math.min(info.width - 1, c.x + c.w - 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = (y * info.width + x) * info.channels;
    vals.push(gris([px[i], px[i + 1], px[i + 2]]));
  }
  vals.sort((a, b) => a - b);
  const q = (p) => vals[Math.min(vals.length - 1, Math.floor(vals.length * p))];
  const moyenne = vals.reduce((s, v) => s + v, 0) / vals.length;
  const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/.exec(c.couleur);
  const tc = m ? lum(+m[1], +m[2], +m[3]) : null;
  const alpha = /rgba\([^)]*?,\s*([\d.]+)\)/.test(c.couleur) ? +/rgba\([^)]*?,\s*([\d.]+)\)/.exec(c.couleur)[1] : 1;
  // Le fond est noir : une écriture semi-transparente se compose sur le gris lu.
  const compose = (fond) => tc * alpha + (fond / 255) * (1 - alpha);
  const l50 = q(0.5) / 255, l99 = q(0.99) / 255, lmax = q(1) / 255;
  lignes.push(
    `${c.nom.padEnd(14)} ${String(c.w).padStart(4)}×${String(c.h).padStart(3)} @${c.y}  ` +
    `fond gris p50 ${q(0.5).toFixed(0)} p99 ${q(0.99).toFixed(0)} max ${q(1).toFixed(0)} moy ${moyenne.toFixed(0)}  ` +
    `couleur ${c.couleur}  contraste p50 ${(tc === null ? NaN : ratio(compose(l50), l50)).toFixed(2)} ` +
    `p99 ${(tc === null ? NaN : ratio(compose(l99), l99)).toFixed(2)} max ${(tc === null ? NaN : ratio(compose(lmax), lmax)).toFixed(2)}`,
  );
}
console.log(`viewport ${W}×${H} — portée ivoire = ${data.portee}`);
console.log(`image : ${data.img?.src}  ${data.img?.nw}×${data.img?.nh}  opacite ${data.img?.opacite}  rectu ${JSON.stringify(data.img?.rect)}`);
console.log(lignes.join("\n"));
process.exit(0);
