// Clic VRAI (Input.dispatchMouseEvent) sur le bouton de la piste, puis lecture.
// Usage: node tmp-check/play.mjs <port> <path>
import { spawn } from "node:child_process";
const [, , port = "3055", path = "/club"] = process.argv;
const PORT = 9334;
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn("/usr/bin/google-chrome",
  ["--headless=new", "--disable-gpu", "--no-sandbox", `--remote-debugging-port=${PORT}`, "about:blank"],
  { stdio: "ignore" });
let page;
for (let i = 0; i < 40; i++) {
  try {
    const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
    page = l.find((t) => t.type === "page");
    if (page) break;
  } catch {}
  await sleep(250);
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.addEventListener("open", r, {once:true}); ws.addEventListener("error", j, {once:true}); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const {resolve,reject}=pending.get(m.id); pending.delete(m.id); m.error?reject(new Error(JSON.stringify(m.error))):resolve(m.result);} });
const send = (method, params = {}) => new Promise((res, rej) => { const n = ++id; pending.set(n, {resolve:res,reject:rej}); ws.send(JSON.stringify({id:n,method,params})); });
const evalJS = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.value;
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: `http://localhost:${port}${path}` });
await sleep(4000);
const boite = await evalJS(`(() => { const b = document.querySelector('button[aria-label="Lire la vidéo de la piste"]'); b.scrollIntoView({block:'center'}); const r = b.getBoundingClientRect(); return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2}); })()`);
await sleep(900);
const { x, y } = JSON.parse(await evalJS(`(() => { const b = document.querySelector('button[aria-label="Lire la vidéo de la piste"]'); const r = b.getBoundingClientRect(); return JSON.stringify({x: r.x + r.width/2, y: r.y + r.height/2}); })()`));
console.log("clic prévu à", Math.round(x), Math.round(y), "=>", await evalJS(`((el)=>el?el.tagName+"."+el.className.slice(0,60):"rien")(document.elementFromPoint(,))`));
await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
await sleep(2500);
console.log(await evalJS(`(() => { const v = document.querySelector('section video'); return v ? \`clip lu : paused=\${v.paused} t=\${v.currentTime.toFixed(2)} rs=\${v.readyState} muet=\${v.muted}\` : 'aucun clip'; })()`));
ws.close(); chrome.kill(); process.exit(0);
