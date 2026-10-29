// Un clic VRAI (Input.dispatchMouseEvent), pas `el.click()` : c'est le seul
// moyen de savoir si l'autoplay avec son est accordé après un geste utilisateur.
import { spawn } from "node:child_process";
const PORT = 9338;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chrome = spawn(
  "/usr/bin/google-chrome",
  ["--headless=new", "--disable-gpu", "--no-sandbox", `--remote-debugging-port=${PORT}`, "--window-size=1440,900", "about:blank"],
  { stdio: "ignore" },
);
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
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pend = new Map();
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) {
    const { res, rej } = pend.get(m.id);
    pend.delete(m.id);
    m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result);
  }
});
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const n = ++id;
    pend.set(n, { res, rej });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const ev = (expression) => send("Runtime.evaluate", { expression, returnByValue: true }).then((r) => r.result.value);

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await send("Page.navigate", { url: "http://localhost:3055/club" });
await sleep(6000);

const SEL = 'button[aria-label="Lire la vidéo de la piste"]';
await ev(`document.querySelector(${JSON.stringify(SEL)}).scrollIntoView({block:"center"}); null`);
await sleep(1200);
const pos = JSON.parse(
  await ev(`(() => { const r = document.querySelector(${JSON.stringify(SEL)}).getBoundingClientRect(); return JSON.stringify([r.x + r.width/2, r.y + r.height/2]); })()`),
);
const [x, y] = pos;
console.log("cible =", Math.round(x), Math.round(y), "element sous le point =", await ev(`document.elementFromPoint(${Math.round(x)},${Math.round(y)}).outerHTML.slice(0,70)`));
await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1, buttons: 1 });
await sleep(90);
await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1, buttons: 0 });
await sleep(2600);
console.log(
  await ev(
    `(() => { const v = document.querySelector("section > video"); if (!v) return "PAS DE VIDEO APRES LE CLIC";
      return "paused=" + v.paused + " temps=" + v.currentTime.toFixed(2) + "s volume=" + v.volume + " muted=" + v.muted + " duree=" + v.duration.toFixed(2) + "s taille=" + v.videoWidth + "x" + v.videoHeight + " err=" + (v.error ? v.error.code : "aucune"); })()`,
  ),
);
chrome.kill();
ws.close();
