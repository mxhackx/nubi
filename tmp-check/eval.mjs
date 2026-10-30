/* Évalue une expression dans le DOM rendu, sur une page et un cadre.
   Version fiable de `mesure.mjs` : `Page.enable` d'abord, puis
   `Emulation.setDeviceMetricsOverride`, puis la navigation — sans quoi le
   cadre est ignoré et toutes les largeurs rendent le même chiffre.

   Usage: node tmp-check/eval.mjs <port> <path> <largeur> <hauteur> <fichier.expr> */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";

const [, , portArg = "3055", path = "/", wArg = "1440", hArg = "900", exprFile] = process.argv;
if (!exprFile) throw new Error("il faut un fichier .expr");
const W = Number(wArg);
const H = Number(hArg);
const EXPR = readFileSync(exprFile, "utf8");
const PORT = 9343;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(
  "/usr/bin/google-chrome",
  ["--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", `--remote-debugging-port=${PORT}`, "about:blank"],
  { stdio: "ignore" },
);

async function target() {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page;
    } catch {}
    await sleep(250);
  }
  throw new Error("chrome introuvable");
}

const pageTarget = await target();
const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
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
    m.error ? reject(new Error(m.error.message)) : resolve(m.result);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const i = ++id;
    pending.set(i, { resolve, reject });
    ws.send(JSON.stringify({ id: i, method, params }));
  });

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: W < 500 });
await send("Page.navigate", { url: `http://127.0.0.1:${portArg}${path}` });
await sleep(6000);

const r = await send("Runtime.evaluate", {
  expression: `JSON.stringify((${EXPR}))`,
  returnByValue: true,
  awaitPromise: true,
});
if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || "erreur d'expression");
console.log(JSON.stringify(JSON.parse(r.result.value), null, 1));
ws.close();
chrome.kill();
process.exit(0);
