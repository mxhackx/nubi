// Vérifie la loi du 2026-10-29 — « pas de réservation ni de privatisation sur
// le gastro » — dans le DOM rendu : les portes du chrome, la popup rapide, les
// deux espaces de `/book`, et le tiroir mobile.
// Usage: node tmp-check/verif-gastro.mjs <port> <path> <largeur> <hauteur> [jour|tiroir]
import { spawn } from "node:child_process";

const [, , portArg = "3055", path = "/", wArg = "1440", hArg = "900", geste = ""] =
  process.argv;
const W = Number(wArg);
const H = Number(hArg);
const PORT = 9337;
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
const evaluate = async (expression) => {
  const res = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  return res.result?.value;
};

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: W,
  height: H,
  deviceScaleFactor: 1,
  mobile: false,
});
await send("Page.navigate", { url: `http://localhost:${portArg}${path}` });
await sleep(4000);

if (geste === "jour") {
  // Le calendrier de l'étape 01 : premier jour futur cliquable.
  await evaluate(`(() => { const b = [...document.querySelectorAll('button')].find((x) => !x.disabled && /^\\d{1,2}$/.test((x.textContent||'').trim())); if (b) b.click(); return b ? b.textContent.trim() : 'aucun'; })()`);
  await sleep(1200);
}

if (geste === "tiroir") {
  await evaluate(`(() => { const b = document.querySelector('button[aria-label="Ouvrir le menu"]'); if (b) b.click(); return !!b; })()`);
  await sleep(1000);
}

// La popup rapide ne se montre qu'après la bande de 88 px.
await evaluate(`window.scrollTo(0, 600)`);
await sleep(800);

if (geste === "rapide") {
  await evaluate(`(() => { const b = [...document.querySelectorAll('button')].find((x) => (x.textContent || '').trim() === 'Réserver' && (x.offsetWidth || x.offsetHeight)); if (b) b.click(); return !!b; })()`);
  await sleep(1000);
}

const result = await evaluate(`JSON.stringify((() => {
  const zone = (e) => e.closest('header') ? 'header' : e.closest('footer') ? 'footer' : 'body';
  const doors = [...document.querySelectorAll('a[href="/book"], a[href*="privatisation"]')].map((a) => ({
    text: (a.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40),
    href: a.getAttribute('href'),
    zone: zone(a),
    vis: !!(a.offsetWidth || a.offsetHeight),
  }));
  const paroles = [...document.querySelectorAll('a, button, p, span, h1, h2, h3')]
    .filter((e) => !e.children.length && /réserver|privatis/i.test(e.textContent || ''))
    .map((e) => ({ tag: e.tagName, text: (e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 50), zone: zone(e), vis: !!(e.offsetWidth || e.offsetHeight) }));
  const espaces = [...document.querySelectorAll('button')]
    .map((b) => (b.textContent || '').trim().replace(/\\s+/g, ' '))
    .filter((t) => /terrasses|gastronomique|boîte de nuit/i.test(t));
  const etape = [...document.querySelectorAll('main *')].find((e) => !e.children.length && /Étape 0\\d/i.test(e.textContent || ''));
  return {
    route: location.pathname + location.search,
    scrollY: Math.round(scrollY),
    etape: etape ? etape.textContent.trim() : null,
    doors,
    paroles,
    espaces,
    gastroDansLeDOM: /restaurant gastronomique/i.test(document.body.innerText),
    boutonsReserverVisibles: [...document.querySelectorAll('button')].filter((b) => /réserver/i.test(b.textContent || '') && (b.offsetWidth || b.offsetHeight)).length,
    tiroir: !!document.querySelector('[class*="z-[62]"]'),
  };
})())`);
console.log(result);
ws.close();
chrome.kill();
process.exit(0);
