/* ONE PASSE — les 12 routes rendues, une seule page Chrome.
   But : vérifier qu'il ne reste de bandeau d'appel en fin de page que sur
   l'accueil (« retire tous les final CTA sauf celui de la page d'accueil »),
   et dire pour chaque route où finit réellement le corps de page.

   Usage: node tmp-check/sorties.mjs [port] [largeur] [hauteur] */
import { spawn } from "node:child_process";

const [, , portArg = "3055", wArg = "1440", hArg = "900"] = process.argv;
const W = Number(wArg);
const H = Number(hArg);
const PORT = 9341;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ROUTES = [
  "/",
  "/restaurant",
  "/terrasse",
  "/club",
  "/carte",
  "/carte/la-table",
  "/carte/cocktails/dragon-kiss",
  "/blog",
  "/events",
  "/events/diner-a-quatre-mains",
  "/privatisation",
  "/galerie",
  "/about",
  "/contact",
];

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
  const r = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  if (r.exceptionDetails) {
    throw new Error(
      r.exceptionDetails.exception?.description || JSON.stringify(r.exceptionDetails),
    );
  }
  return r.result.value;
}

await send("Page.enable");
await send("Runtime.enable");

const EXPR = `(() => {
  const main = document.querySelector("main");
  const foot = document.querySelector("footer");
  const cs = (el) => getComputedStyle(el);
  const rect = (el) => { const r = el.getBoundingClientRect(); return {y: Math.round(r.top + scrollY), h: Math.round(r.height), w: Math.round(r.width)}; };
  const sections = [...main.querySelectorAll(":scope > section, :scope > div > section")];
  const last = sections[sections.length - 1];
  const titre = last ? (last.querySelector("h1,h2,h3")?.textContent || "").replace(/\\s+/g," ").trim().slice(0,60) : null;
  // Une porte d'appel se lit a sa plaque : la classe nubi-bouton est le
  // seul signe du bouton de la maison (sa couleur vit dans un ::before).
  const plaques = [...main.querySelectorAll("a.nubi-bouton")];
  const dansLaDerniere = last ? [...last.querySelectorAll("a.nubi-bouton")] : [];
  const piedTop = foot.getBoundingClientRect().top + scrollY;
  return {
    url: location.pathname,
    hauteurDoc: Math.round(document.documentElement.scrollHeight),
    sections: sections.length,
    derniere: { titre, xrect: rect(last || main) },
    plaquesTotal: plaques.length,
    plaquesDansLaDerniereSection: dansLaDerniere.map(a => a.textContent.replace(/\\s+/g," ").trim()),
    plaquesEnSortie: plaques.filter(a => a.getBoundingClientRect().top + scrollY > piedTop - 900).map(a => a.textContent.replace(/\\s+/g," ").trim()),
    liensDeSortie: [...(last ? last.querySelectorAll("a") : [])].map(a => a.textContent.replace(/\\s+/g," ").trim().slice(0,30)).filter(Boolean),
    pied: { position: cs(foot).position, fond: cs(foot).backgroundColor, rect: rect(foot) },
    heros: (() => { const h = document.querySelector("[data-nubi-chrome='fronton']") || main.querySelector("section"); const im = h && h.querySelector("img,video"); return im ? { rend: rect(h) } : null; })(),
  };
})()`;

const out = [];
for (let i = 0; i < ROUTES.length; i++) {
  const r = ROUTES[i];
  await send("Page.navigate", { url: `http://127.0.0.1:${portArg}${r}` });
  await sleep(i === 0 ? 6000 : 3200);
  await send("Emulation.setDeviceMetricsOverride", {
    width: W,
    height: H,
    deviceScaleFactor: 1,
    mobile: W < 500,
  });
  await sleep(700);
  try {
    out.push(await evaluate(EXPR));
  } catch (e) {
    out.push({ url: r, erreur: String(e.message).slice(0, 120) });
  }
}
console.log(JSON.stringify({ largeur: W, hauteur: H, routes: out }, null, 1));
ws.close();
chrome.kill();
process.exit(0);
