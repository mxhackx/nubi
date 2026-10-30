/* Capture la fenêtre après défilement : node tmp-check/shot-scroll.mjs <port> <path> <scrollY> <out> */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";

const [, , port = "3066", path = "/", sArg = "0", out = "/tmp/opencode/shot.png"] = process.argv;
const scrollY = Number(sArg);
const PORT = 9346;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn(
  "/usr/bin/google-chrome",
  ["--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", `--remote-debugging-port=${PORT}`, "about:blank"],
  { stdio: "ignore" }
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
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: `http://127.0.0.1:${port}${path}` });
await sleep(6000);
await send("Runtime.evaluate", { expression: `document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, ${scrollY});` });
await sleep(1500);
const pos = await send("Runtime.evaluate", { expression: "JSON.stringify({ y: scrollY, h: document.documentElement.scrollHeight })", returnByValue: true });
console.log(pos.result.value);

const r = await send("Page.captureScreenshot", { format: "png" });
writeFileSync(out, Buffer.from(r.data, "base64"));
console.log(out);
ws.close();
chrome.kill();
process.exit(0);
