/* ONE PASSE — ou sont les plaques (boutons) restantes en bas de page.
   But : s'assurer qu'apres le retrait des bandeaux d'appel, aucune page ne
   finit sur un final CTA — et nommer la porte qui reste quand il y en a une.

   Usage: node tmp-check/portes-bas.mjs [port] [largeur] [hauteur] "route,route,..." */
import { spawn } from "node:child_process";

const [, , portArg = "3055", wArg = "1440", hArg = "900", routesArg = "/"] = process.argv;
const W = Number(wArg);
const H = Number(hArg);
const PORT = 9342;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROUTES = routesArg.split(",").filter(Boolean);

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
async function evaluate(expression) {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || "erreur");
  return r.result.value;
}

await send("Page.enable");
await send("Runtime.enable");

const EXPR = `(() => {
  const doc = document.documentElement.scrollHeight;
  const chain = (el) => {
    const parts = [];
    let n = el;
    while (n && n.tagName !== "BODY") {
      const t = n.querySelector ? n.querySelector("h1,h2,h3") : null;
      const titre = t ? t.textContent.replace(/\\s+/g," ").trim().slice(0,40) : null;
      parts.push({ tag: n.tagName.toLowerCase(), cls: (typeof n.className === "string" ? n.className : "").slice(0,70), titre: titre && !parts.some(p => p.titre) ? titre : null });
      n = n.parentElement;
    }
    return parts;
  };
  return {
    url: location.pathname,
    doc,
    plaques: [...document.querySelectorAll("a.nubi-bouton")].map(a => {
      const r = a.getBoundingClientRect();
      return {
        libelle: a.textContent.replace(/\\s+/g," ").trim(),
        y: Math.round(r.top + scrollY),
        fond: Math.round((r.top + scrollY) / doc * 100),
        dans: chain(a).slice(0,4).map(p => p.tag + (p.titre ? "[" + p.titre + "]" : "")).join(" < "),
      };
    }),
  };
})()`;

const out = [];
for (let i = 0; i < ROUTES.length; i++) {
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: W < 500 });
  await send("Page.navigate", { url: `http://127.0.0.1:${portArg}${ROUTES[i]}` });
  await sleep(i === 0 ? 6000 : 3200);
  try {
    out.push(await evaluate(EXPR));
  } catch (e) {
    out.push({ url: ROUTES[i], erreur: String(e.message).slice(0, 120) });
  }
}
console.log(JSON.stringify({ largeur: W, routes: out }, null, 1));
ws.close();
chrome.kill();
process.exit(0);
