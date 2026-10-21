// Mesure sur la timeline de défilement : navigue, scroll, évalue une expression.
// Usage: node tmp-check/mesure.mjs <url> <y1> <y2> ...   (expression: window.__mesure())
import { spawn } from "node:child_process";

const [, , url = "about:blank", ...scrolls] = process.argv;
const EXPR = process.env.EXPR || "window.__mesure()";
const PORT = 9334;
const W = Number(process.env.W || 1440);
const H = Number(process.env.H || 900);

const chrome = spawn(
  "/usr/bin/google-chrome",
  ["--headless=new", "--disable-gpu", "--no-sandbox", `--remote-debugging-port=${PORT}`, `--window-size=${W},${H}`, "about:blank"],
  { stdio: "ignore" },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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

const ws = new WebSocket((await target()).webSocketDebuggerUrl);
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

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
if (process.env.MEDIA) {
  const features = process.env.MEDIA.split(",").map((p) => {
    const [name, value] = p.split("=");
    return { name, value };
  });
  await send("Emulation.setEmulatedMedia", { features });
}
await send("Page.navigate", { url });
await sleep(4000);

for (const y of scrolls.map(Number)) {
  if (y >= 0) await send("Runtime.evaluate", { expression: `scrollTo(0, ${y})` });
  await sleep(1200);
  const r = await send("Runtime.evaluate", { expression: EXPR, returnByValue: true });
  console.log(r.result?.value ?? JSON.stringify(r));
}

ws.close();
chrome.kill();
process.exit(0);
