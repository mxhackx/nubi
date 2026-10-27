// Captures scrolled viewport screenshots of the local NUBI site through Chrome DevTools Protocol.
// Usage: node tmp-check/shoot.mjs <port> <path> <name> [width] [height] [scrollY...]
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";

const [, , portArg = "3055", path = "/", name = "shot", wArg = "1440", hArg = "900", ...scrolls] = process.argv;
const W = Number(wArg);
const H = Number(hArg);
const PORT = 9333;
const OUT = "tmp-check/shots";
mkdirSync(OUT, { recursive: true });

const chrome = spawn(
  "/usr/bin/google-chrome",
  ["--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", `--remote-debugging-port=${PORT}`, "about:blank"],
  { stdio: "ignore" },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function targets() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await r.json();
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

await send("Page.enable");
// `DPR=2` rend l'écran retina : c'est là qu'une source de 146 px de haut se
// paie 2,85 fois son propre trait. À 1, on voit ce que voit un écran simple.
const dpr = Number(process.env.DPR || 1);
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: dpr, mobile: false });
const url = path.startsWith("http") || path.startsWith("file:") ? path : `http://localhost:${portArg}${path}`;
await send("Page.navigate", { url });
await sleep(6500);

const ys = scrolls.length ? scrolls : ["0"];
for (const y of ys) {
  if (y.startsWith("clic:")) {
    // Un clic d'abord, la capture ensuite : le déroulant et le tiroir ne
    // s'ouvrent que par l'état React, pas par une classe posée à la main.
    const sel = y.slice(5);
    await send("Runtime.evaluate", {
      expression: `(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return "absent"; el.click(); return "cliqué"; })()`,
      returnByValue: true,
    });
  } else if (y.startsWith("js:")) {
    // Une expression avant la capture : c'est le seul moyen de figer une
    // vidéo à l'instant voulu (`v.pause(); v.currentTime = 3`) ou de lever
    // une écriture pour mesurer le fond seul (`h1.style.visibility =
    // "hidden"`). Elle est évaluée telle quelle, puis on attend 1,4 s.
    await send("Runtime.evaluate", {
      expression: y.slice(3),
      returnByValue: true,
      awaitPromise: true,
    });
  } else if (/^-?\d+$/.test(y)) {
    await send("Runtime.evaluate", { expression: `window.scrollTo(0, ${y}); document.documentElement.scrollTop = ${y};`, returnByValue: true });
  }
  await sleep(1400);
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  // Une expression `js:` ne tient pas dans un nom de fichier : la pastille
  // prend le rang de la capture, l'expression reste dans la commande.
  const patte = y.startsWith("js:") ? `@p${ys.indexOf(y)}` : `@${y.replace(/[^a-z0-9]/gi, "-")}`;
  const file = `${OUT}/${W}px-${name}${patte}.png`;
  writeFileSync(file, Buffer.from(data, "base64"));
  console.log(file);
}

ws.close();
chrome.kill();
process.exit(0);
