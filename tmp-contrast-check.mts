import { spawn } from "node:child_process";

const PORT = 9335;
const chrome = spawn(
  "/usr/bin/google-chrome",
  ["--headless=new", "--disable-gpu", "--no-sandbox", `--remote-debugging-port=${PORT}`, "about:blank"],
  { stdio: "ignore" }
);

async function wsUrl() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const p = list.find((t) => t.type === "page");
      if (p) return p.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("debug indisponible");
}

const ws = new WebSocket(await wsUrl());
await new Promise((r) => ws.addEventListener("open", r));
let n = 0;
const waiting = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) {
    waiting.get(m.id)(m);
    waiting.delete(m.id);
  }
});
const cmd = (method, params = {}) => {
  const id = ++n;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((r) => waiting.set(id, r));
};
const run = async (expression) => {
  const r = await cmd("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  return r.result?.result?.value;
};

const PROBE = `
(() => {
  const parse = (c) => {
    const m = c.match(/[\\d.]+/g);
    return m ? m.slice(0,3).map(Number) : null;
  };
  const lum = ([r,g,b]) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); };
    return 0.2126*f(r) + 0.7152*f(g) + 0.0722*f(b);
  };
  const bgOf = (el) => {
    let node = el;
    while (node && node !== document.documentElement) {
      const cs = getComputedStyle(node);
      const a = cs.backgroundColor === 'transparent' ? 0 : (parse(cs.backgroundColor) ? 1 : 0);
      if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && a) {
        const rgb = parse(cs.backgroundColor);
        const alpha = parseFloat(cs.backgroundColor.split('/')[4] ?? 1) || (cs.backgroundColor.startsWith('oklab') ? 1 : 1);
        return { rgb, cs };
      }
      node = node.parentElement;
    }
    return { rgb: [28,27,26], cs: null };
  };
  const bad = [];
  for (const el of document.querySelectorAll('h1,h2,h3,h4,p,span,a,li,td,th,label,button')) {
    const text = (el.textContent || '').trim();
    if (!text || text.length > 90) continue;
    if (el.querySelector('h1,h2,h3,p,span,a')) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const fg = parse(cs.color);
    if (!fg) continue;
    const bg = bgOf(el).rgb;
    const l1 = lum(fg), l2 = lum(bg);
    const ratio = (Math.max(l1,l2) + 0.05) / (Math.min(l1,l2) + 0.05);
    const size = parseFloat(cs.fontSize);
    const bold = parseInt(cs.fontWeight || 400, 10) >= 700;
    // Seuils WCAG : 4.5 normal, 3 pour le grand texte (>=24px, ou >=19px en gras).
    const large = size >= 24 || (size >= 19 && bold);
    const need = large ? 3 : 4.5;
    if (ratio < need) {
      bad.push({ t: text.slice(0,40), ratio: Math.round(ratio*100)/100, size, fg: cs.color, bg: 'rgb('+bg.join(',')+')', need });
    }
  }
  return JSON.stringify(bad.slice(0, 14));
})()
`;

const pages = [
  "/", "/carte", "/about", "/terrasse", "/club", "/restaurant",
  "/contact", "/blog", "/events", "/book", "/login",
  "/carte/cocktails/aperol-spritz",
];

await cmd("Page.enable");
await cmd("Runtime.enable");

for (const path of pages) {
  await cmd("Page.navigate", { url: "http://localhost:3000" + path });
  await new Promise((r) => setTimeout(r, 3800));
  const out = await run(PROBE);
  const list = JSON.parse(out || "[]");
  console.log(`\n### ${path} — ${list.length} contraste(s) insuffisant(s)`);
  for (const b of list) {
    console.log(
      `   ${String(b.ratio).padStart(4)} < ${b.need}  ${b.size}px  "${b.t}"  fg=${b.fg} bg=${b.bg}`
    );
  }
}

ws.close();
chrome.kill();
process.exit(0);
