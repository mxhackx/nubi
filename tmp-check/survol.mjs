// Survole une tuile et lit la couleur RÉELLEMENT rendue de son « Découvrir ».
// Usage: node tmp-check/survol.mjs <port> <path> <largeur> <hauteur> <selecteur-sonde>
import { spawn } from "node:child_process";

const [
  ,
  ,
  portArg = "3055",
  path = "/",
  wArg = "1440",
  hArg = "900",
  sonde = "Découvrir",
] = process.argv;
const W = Number(wArg);
const H = Number(hArg);
const PORT = 9336;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(
  "/usr/bin/google-chrome",
  ["--headless=new", "--disable-gpu", "--no-sandbox", `--remote-debugging-port=${PORT}`, "about:blank"],
  { stdio: "ignore" },
);

async function target() {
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

const page = await target();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => {
  ws.addEventListener("open", r, { once: true });
  ws.addEventListener("error", j, { once: true });
});
let id = 0;
const pending = new Map();
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id);
    pending.delete(m.id);
    m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, { resolve, reject });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const run = async (expr) => {
  const r = await send("Runtime.evaluate", {
    expression: `JSON.stringify((() => { ${expr} })())`,
    returnByValue: true,
  });
  return JSON.parse(r.result?.value ?? "null");
};

await send("Page.enable");
await send("Runtime.enable");
/* Chrome sans fenêtre rend `hover: none` : les variantes `group-hover:` de
   Tailwind v4 sont enveloppées dans `@media (hover: hover)` et ne s'appliquent
   donc pas. On émule une vraie souris de bureau avant de survoler. */
await send("Emulation.setEmulatedMedia", {
  features: [
    { name: "hover", value: "hover" },
    { name: "pointer", value: "fine" },
    { name: "any-hover", value: "hover" },
  ],
});
await send("Emulation.setDeviceMetricsOverride", {
  width: W,
  height: H,
  deviceScaleFactor: 1,
  mobile: false,
});
await send("Page.navigate", { url: `http://localhost:${portArg}${path}` });
await sleep(3500);

// Une sonde hors de toute portée : elle dit ce que `text-or` rendrait ici.
const theme = await run(`
  const s = document.createElement('div');
  s.style.color = 'var(--color-or)';
  document.body.appendChild(s);
  const t = document.createElement('div');
  t.style.color = 'var(--nubi-or)';
  document.body.appendChild(t);
  const out = {
    colorOr: getComputedStyle(s).color,
    colorNubiOr: getComputedStyle(t).color,
    hoverCapable: window.matchMedia("(hover: hover)").matches,
  };
  s.remove(); t.remove();
  window.__nubiSondes = [];
  for (const el of document.querySelectorAll('div,a,span,p,li')) {
    if (el.textContent.trim() === ${JSON.stringify(sonde)}) window.__nubiSondes.push(el);
  }
  window.__nubiSondes[0]?.scrollIntoView({ block: 'center' });
  return { ...out, nb: window.__nubiSondes.length };
`);

const sondes = await run(`
  return window.__nubiSondes.map((el, i) => {
    const r = el.getBoundingClientRect();
    return { i, x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), repos: getComputedStyle(el).color };
  });
`);

const results = [];
for (const s of sondes) {
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: s.x, y: s.y, button: "none" });
  await sleep(600);
  const apres = await run(`
    const el = window.__nubiSondes[${s.i}];
    const r = el.getBoundingClientRect();
    return { survol: getComputedStyle(el).color, x: Math.round(r.left), y: Math.round(r.top) };
  `);
  results.push({ ...s, ...apres });
  await send("Input.dispatchMouseEvent", {
    type: "mouseMoved",
    x: 4,
    y: 4,
    button: "none",
  });
  await sleep(300);
}

console.log(JSON.stringify({ largeur: W, theme, results }, null, 2));
ws.close();
chrome.kill();
process.exit(0);
