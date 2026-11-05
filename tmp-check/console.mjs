/* Capture la console et les exceptions d'un chargement de page.
   Usage: node tmp-check/console.mjs <port> <path> <largeur> <hauteur> [secondes] */
import { spawn } from "node:child_process";

const [, , portArg = "3001", path = "/", wArg = "1440", hArg = "900", waitArg = "7"] =
  process.argv;
const W = Number(wArg);
const H = Number(hArg);
const PORT = 9345;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(
  "/usr/bin/google-chrome",
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--hide-scrollbars",
    `--remote-debugging-port=${PORT}`,
    "about:blank",
  ],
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
const jour = [];
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.method === "Runtime.consoleAPICalled") {
    const texte = (m.params.args || [])
      .map((a) => a.value ?? a.description ?? a.type)
      .join(" ");
    jour.push(`${m.params.type}: ${texte}`);
  }
  if (m.method === "Runtime.exceptionThrown") {
    jour.push(
      "exception: " +
        (m.params.exceptionDetails.exception?.description ||
          m.params.exceptionDetails.text),
    );
  }
  if (m.method === "Log.entryAdded") {
    jour.push(`log[${m.params.entry.level}]: ${m.params.entry.text}`);
  }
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
await send("Log.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: W,
  height: H,
  deviceScaleFactor: 1,
  mobile: W < 500,
});
await send("Page.navigate", { url: `http://127.0.0.1:${portArg}${path}` });
await sleep(Number(waitArg) * 1000);

const r = await send("Runtime.evaluate", {
  expression:
    "JSON.stringify({bande: !!document.querySelector('.nubi-bande-soiree'), classe: document.querySelector('.nubi-bande-soiree')?.className ?? null})",
  returnByValue: true,
});
console.log("dom:", r.result?.value);
console.log(jour.join("\n") || "(console vide)");
ws.close();
chrome.kill();
process.exit(0);
