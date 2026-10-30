/* Rend la fiche d'un rendez-vous AVEC une jauge, sans écrire en base : la
   réponse de `/api/news/<slug>` est interceptée au niveau réseau (CDP
   `Fetch`) et réécrite avant que la page ne la lise. C'est donc le vrai
   composant, avec ses vrais calculs, qui rend le compteur ou « Complet ».
   node tmp-check/jauge.mjs <capacite> <inscrits> */
import { spawn } from "node:child_process";

const PORT = 9337;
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

const capacite = Number(process.argv[2] ?? 3);
const inscrits = Number(process.argv[3] ?? 1);
const slug = process.argv[4] ?? "nubi-halloween";

const page = await target();
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => {
  ws.addEventListener("open", r, { once: true });
  ws.addEventListener("error", j, { once: true });
});

let id = 0;
const pend = new Map();
let send = null;

ws.addEventListener("message", async (e) => {
  const m = JSON.parse(e.data);

  if (m.id && pend.has(m.id)) {
    pend.get(m.id)(m);
    pend.delete(m.id);
    return;
  }

  if (m.method === "Fetch.requestPaused") {
    const { requestId, request } = m.params;
    try {
      const real = await fetch(`http://127.0.0.1:3055${new URL(request.url).pathname}`);
      const data = await real.json();
      data.news.registrationCapacity = capacite;
      data.news.registeredGuests = inscrits;
      await send("Fetch.fulfillRequest", {
        requestId,
        responseCode: 200,
        responseHeaders: [{ name: "Content-Type", value: "application/json" }],
        body: Buffer.from(JSON.stringify(data)).toString("base64"),
      });
    } catch (error) {
      await send("Fetch.continueRequest", { requestId }).catch(() => {});
    }
  }
});

send = (method, params = {}) =>
  new Promise((res) => {
    const i = ++id;
    pend.set(i, res);
    ws.send(JSON.stringify({ id: i, method, params }));
  });

const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  return r.result.result?.value ?? r.result;
};

await send("Emulation.setDeviceMetricsOverride", {
  width: 1440,
  height: 900,
  deviceScaleFactor: 1,
  mobile: false,
});

await send("Fetch.enable", {
  patterns: [{ urlPattern: `*api/news/${slug}*`, requestStage: "Request" }],
});

await send("Page.navigate", { url: `http://127.0.0.1:3055/events/${slug}` });
await sleep(4500);

const probe = await evaluate(`(() => {
  const section = document.querySelector("#inscription");
  if (!section) return { href: location.pathname, inscription: false };
  const texte = section.innerText.replace(/\\s+/g, " ");
  const plus = section.querySelector('button[aria-label="Un convive de plus"]');
  const delta = section.querySelector('p[aria-live] span[class*="font-revolve"]')?.innerText;
  return {
    href: location.pathname,
    inscription: true,
    formulaire: !!section.querySelector("form"),
    compteur: (texte.match(/(\\d+) places? restantes? sur (\\d+)/) || []).slice(1),
    complet: /Complet/.test(texte),
    panneau: texte.slice(0, 300),
    convives: delta,
    plusDesactive: plus ? plus.disabled : null,
  };
})()`);

console.log(JSON.stringify(probe, null, 1));

await send("Runtime.evaluate", {
  expression: `document.querySelector("#inscription")?.scrollIntoView({block:"center"})`,
});
await sleep(500);

const shot = await send("Page.captureScreenshot", { format: "png" });
const { writeFileSync } = await import("node:fs");
writeFileSync(
  `/home/ares/nubi/tmp-check/jauge-${capacite}-${inscrits}.png`,
  Buffer.from(shot.result.data, "base64")
);

ws.close();
chrome.kill();
