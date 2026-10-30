/* Mesure la garde latérale du pied face à celle du corps de page, à 1440.
   Une seule passe, toutes les routes : c'est la question « où le pied et la
   page ne s'alignent-ils pas, et sur quelles routes ? » */
import { spawn } from "node:child_process";

const PORT = 9338;
const chrome = spawn(
  "/usr/bin/google-chrome",
  ["--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
    `--remote-debugging-port=${PORT}`, "about:blank"],
  { stdio: "ignore" }
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function target() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const l = await r.json();
      const p = l.find((t) => t.type === "page");
      if (p) return p;
    } catch {}
    await sleep(250);
  }
  throw new Error("no chrome");
}

const page = await target();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => {
  ws.addEventListener("open", r, { once: true });
  ws.addEventListener("error", j, { once: true });
});

let id = 0;
const pend = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) {
    pend.get(m.id)(m);
    pend.delete(m.id);
  }
});
const send = (method, params = {}) =>
  new Promise((res) => {
    const i = ++id;
    pend.set(i, res);
    ws.send(JSON.stringify({ id: i, method, params }));
  });

const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  return r.result.result?.value ?? r.result;
};

const width = Number(process.argv[2] ?? 1440);
const routes = ["/", "/contact", "/club", "/terrasse", "/restaurant", "/galerie", "/blog", "/carte", "/book"];

await send("Emulation.setDeviceMetricsOverride", {
  width, height: 900, deviceScaleFactor: 1, mobile: width < 600,
});

const out = [];

for (const route of routes) {
  await send("Page.navigate", { url: `http://127.0.0.1:3055${route}` });
  await sleep(2600);

  const probe = await evaluate(`(() => {
    const footer = [...document.querySelectorAll("footer")].pop();
    if (!footer) return { route: ${JSON.stringify(route)}, footer: null };

    const f = footer.getBoundingClientRect();
    const fs = getComputedStyle(footer);
    const grid = footer.querySelector("footer > div, div.relative > div");
    const g = grid ? grid.getBoundingClientRect() : null;

    /* La première colonne du pied : là où le logo / l'adresse commencent. */
    const brand = footer.querySelector("div.relative > div > div");
    const b = brand ? brand.getBoundingClientRect() : null;

    /* La garde du corps : les conteneurs nubi-shell visibles de main. */
    const shells = [...document.querySelectorAll("main .nubi-shell")]
      .map((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return { x: Math.round(r.x), pad: Math.round(parseFloat(s.paddingLeft)), w: Math.round(r.width) };
      })
      .filter((v, i, a) => a.findIndex((u) => u.x === v.x && u.pad === v.pad) === i)
      .slice(0, 4);

    /* Le premier texte éditorial de main, pour la même raison. */
    const first = document.querySelector("main h1, main h2, main p");

    return {
      route: ${JSON.stringify(route)},
      footer: { x: Math.round(f.x), w: Math.round(f.width), pad: Math.round(parseFloat(fs.paddingLeft)), top: Math.round(f.y + scrollY) },
      grid: g ? { x: Math.round(g.x), w: Math.round(g.width) } : null,
      brand: b ? { x: Math.round(b.x), w: Math.round(b.width) } : null,
      shells,
      firstText: first ? Math.round(first.getBoundingClientRect().x) : null,
      path: location.pathname,
    };
  })()`);

  out.push(probe);
}

console.log(JSON.stringify(out, null, 1));
ws.close();
chrome.kill();
