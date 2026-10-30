/* Capture une bande de page : node tmp-check/shot.mjs <port> <path> <y> <h> <out> */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";

const [, , port = "3066", path = "/", yArg = "0", hArg = "900", out = "/tmp/opencode/shot.png"] = process.argv;
const y = Number(yArg);
const h = Number(hArg);
const PORT = 9344;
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

const r = await send("Page.captureScreenshot", {
  format: "png",
  captureBeyondViewport: true,
  clip: { x: 0, y, width: 1440, height: h, scale: 1 },
});
writeFileSync(out, Buffer.from(r.data, "base64"));
console.log(out);
ws.close();
chrome.kill();
process.exit(0);
