/* Mesure, sur `/restaurant`, ce que le pied demanderait à la photographie :
   la hauteur du cadre, le bas du bloc d'écriture du fronton, et la hauteur
   naturelle du pied à chaque largeur. Une seule passe, les quatre largeurs.

   C'est la question qui précède l'ordre du 2026-10-30 (« met le footer en fond
   de la photo du hero ») : si le pied traverse l'image, il lui faut de la
   place SOUS l'écriture, et cette place se chiffre avant de se poser. */
import { spawn } from "node:child_process";

const PORT = 9341;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(
  "/usr/bin/google-chrome",
  ["--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
    `--remote-debugging-port=${PORT}`, "about:blank"],
  { stdio: "ignore" }
);

async function target() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const l = await r.json();
      const p = l.find((t) => t.type === "page");
      if (p) return p;
    } catch {}
    await sleep(250);
  }
  throw new Error("no chrome");
}

const page = await target();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => {
  ws.addEventListener("open", r, { once: true });
  ws.addEventListener("error", j, { once: true });
});

let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m);
    pending.delete(m.id);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const n = ++id;
    pending.set(n, resolve);
    ws.send(JSON.stringify({ id: n, method, params }));
  });

const path = process.argv[2] ?? "/restaurant";
const largeurs = (process.argv[3] ?? "390x844,768x1024,1024x768,1280x720,1440x900,1920x1080")
  .split(",")
  .map((s) => s.split("x").map(Number));

await send("Page.enable");

const EXPR = `(() => {
  const r = (e) => {
    if (!e) return null;
    const b = e.getBoundingClientRect();
    return { top: Math.round(b.top + scrollY), bot: Math.round(b.bottom + scrollY), h: Math.round(b.height) };
  };
  const hero = document.querySelector('[data-nubi-chrome="fronton"]');
  const bloc = document.querySelector('h1')?.closest('.nubi-shell') ?? null;
  const f = document.querySelector('footer');
  const grille = f?.querySelector(':scope > div');
  return {
    vw: innerWidth, vh: innerHeight, docH: document.documentElement.scrollHeight,
    hero: r(hero), bloc: r(bloc), h1: r(document.querySelector('h1')),
    pied: r(f), piedHorsReserve: r(grille),
    piedPosition: f ? getComputedStyle(f).position : null,
    piedFond: f ? getComputedStyle(f).backgroundColor : null,
  };
})()`;

for (const [w, h] of largeurs) {
  await send("Emulation.setDeviceMetricsOverride", {
    width: w, height: h, deviceScaleFactor: 1, mobile: w < 600,
  });
  await send("Page.navigate", { url: `http://localhost:3055${path}` });
  await sleep(5000);
  const r = await send("Runtime.evaluate", {
    expression: EXPR, returnByValue: true, awaitPromise: true,
  });
  console.log(JSON.stringify(r.result.result?.value ?? r.result));
}

ws.close();
chrome.kill();
