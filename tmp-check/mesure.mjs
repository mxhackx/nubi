// Mesure une expression JavaScript dans le DOM rendu, à une largeur donnée.
// Usage: node tmp-check/mesure.mjs <port> <path> <largeur> <hauteur> "<expression>"
// L'expression doit retourner une valeur sérialisable (JSON.stringify est fait pour toi).
import { spawn } from "node:child_process";

const [, , portArg = "3055", path = "/", wArg = "1440", hArg = "900", expr = "document.title"] =
  process.argv;
const W = Number(wArg);
const H = Number(hArg);
const PORT = 9335;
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

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: W,
  height: H,
  deviceScaleFactor: 1,
  mobile: false,
});
await send("Page.navigate", { url: `http://localhost:${portArg}${path}` });
await sleep(3500);

const res = await send("Runtime.evaluate", {
  expression: `JSON.stringify((() => { ${expr} })())`,
  returnByValue: true,
  awaitPromise: true,
});
console.log(res.result?.value ?? JSON.stringify(res));
ws.close();
chrome.kill();
process.exit(0);
