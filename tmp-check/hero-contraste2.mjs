// Contraste des écritures d'un hero PageHero sur sa photographie, mesuré sur
// les pixels réellement rendus : les écritures sont levées, la capture donne le
// fond seul, et chaque rectangle de texte est lu dedans.
// Usage: node tmp-check/hero-contraste2.mjs <port> <chemin> <largeur> <hauteur>
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const [, , portArg = "3055", route = "/", wArg = "1440", hArg = "900"] = process.argv;
const W = Number(wArg);
const H = Number(hArg);
const PORT = 9335;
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
await send("Page.navigate", { url: `http://localhost:${portArg}${route}` });
await sleep(7000);

const brut = await ev(`(() => {
  const sec = document.querySelector('main h1') ? document.querySelector('main h1').closest('section') : null;
  if (!sec) return JSON.stringify({ erreur: 'pas de hero' });
  // Normalise n'importe quelle couleur CSS (oklab, color-mix, hex) : une
  // propriété personnalisée déclarée en <color> rend un rgb(r g b / a).
  try { CSS.registerProperty({ name: '--n', syntax: '<color>', inherits: false, initialValue: 'black' }); } catch (e) {}
  const norm = (el, c) => {
    el.style.setProperty('--n', c);
    const v = getComputedStyle(el).getPropertyValue('--n').replace(/\s+/g, " ").trim();
    const m = /^rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?\)/i.exec(v);
    return m ? { rgb: [+m[1], +m[2], +m[3]], a: m[4] === undefined ? 1 : +m[4], v } : { rgb: null, a: 1, v };
  };
  const cibles = [];
  const pousse = (nom, el) => {
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    cibles.push({ nom, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height),
      couleur: cs.color, ...(norm(el, cs.color)), opacite: cs.opacity, texte: (el.alt || el.textContent || '').trim().slice(0, 22) });
  };
  const h1 = sec.querySelector('h1');
  pousse('h1', h1);
  pousse('accent', h1 && h1.querySelector('span'));
  pousse('propos', sec.querySelector('h1 ~ div p, h1 + div p'));
  pousse('cta', sec.querySelector('a.nubi-bouton-pleine, a.nubi-bouton, div a[href]'));
  pousse('pied', sec.querySelector('.nubi-shell > div:last-child'));
  const img = sec.querySelector(':scope > img');
  return JSON.stringify({ src: img ? (img.currentSrc || img.src) : null, cibles });
})()`);

const data = JSON.parse(brut);
if (data.erreur) { console.log(data.erreur); process.exit(1); }

// Fond seul : le bloc d'écriture est levé, la bande dégradée reste — c'est
// elle qui compose le fond réellement vu sous le texte.
await ev(`(() => {
  const sec = document.querySelector('main h1').closest('section');
  const shell = sec.querySelector('.nubi-shell') || sec.querySelector('h1').closest('div');
  shell.style.visibility = 'hidden';
  return 'leve';
})()`);
await sleep(1200);
const shot = await send("Page.captureScreenshot", { format: "png" });
writeFileSync("/tmp/hero2-fond.png", Buffer.from(shot.data, "base64"));
ws.close();
chrome.kill();

const { data: px, info } = await sharp("/tmp/hero2-fond.png").removeAlpha().raw().toBuffer({ resolveWithObject: true });
const lum = (r, g, b) => {
  const f = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const gris = (v) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
const ratio = (l1, l2) => (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

const lignes = [];
for (const c of data.cibles) {
  const vals = [];
  const y0 = Math.max(0, c.y), y1 = Math.min(info.height - 1, c.y + c.h - 1);
  const x0 = Math.max(0, c.x), x1 = Math.min(info.width - 1, c.x + c.w - 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = (y * info.width + x) * info.channels;
    vals.push(gris([px[i], px[i + 1], px[i + 2]]));
  }
  if (!vals.length) { lignes.push(`${c.nom} : hors champ`); continue; }
  vals.sort((a, b) => a - b);
  const q = (p) => vals[Math.min(vals.length - 1, Math.floor(vals.length * p))];
  const moyenne = vals.reduce((s, v) => s + v, 0) / vals.length;
  const tc = c.rgb ? lum(...c.rgb) : null;
  const alpha = c.a === undefined ? 1 : c.a;
  const compose = (fond) => tc * alpha + (fond / 255) * (1 - alpha);
  const f = (p) => (tc === null ? NaN : ratio(compose(q(p) / 255), q(p) / 255)).toFixed(2);
  lignes.push(
    `${c.nom.padEnd(7)} ${String(c.w).padStart(4)}×${String(c.h).padStart(3)} @y${c.y}  ` +
      `fond p50 ${q(0.5).toFixed(0)} p99 ${q(0.99).toFixed(0)} max ${q(1).toFixed(0)} moy ${moyenne.toFixed(0)}  ` +
      `texte ${c.couleur} a=${alpha}  contraste p50 ${f(0.5)} p99 ${f(0.99)} pire ${f(1)}  « ${c.texte} »`,
  );
}
console.log(`${route} — ${data.src} — viewport ${W}×${H}`);
console.log(lignes.join("\n"));
process.exit(0);
