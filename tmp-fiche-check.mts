import { spawn } from "node:child_process";

const PORT = 9333;
const chrome = spawn(
  "/usr/bin/google-chrome",
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    `--remote-debugging-port=${PORT}`,
    "about:blank",
  ],
  { stdio: "ignore" }
);

async function getWsUrl() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("debug endpoint indisponible");
}

const ws = new WebSocket(await getWsUrl());
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m);
    pending.delete(m.id);
  }
});
const send = (method, params = {}) => {
  const cur = ++id;
  ws.send(JSON.stringify({ id: cur, method, params }));
  return new Promise((r) => pending.set(cur, r));
};
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  return r.result?.result?.value;
};

await send("Page.enable");
await send("Runtime.enable");

for (const url of [
  "http://localhost:3000/carte/cocktails/aperol-spritz",
  "http://localhost:3000/carte/la-table/plateau-fruits-de-mer",
  "http://localhost:3000/carte/la-table/pizza-reine",
  "http://localhost:3000/carte/cocktails/inexistant",
]) {
  await send("Page.navigate", { url });
  await new Promise((r) => setTimeout(r, 3500));
  const out = await evaluate(
    `JSON.stringify({
      titre: document.querySelector('h1')?.textContent.trim().slice(0,60),
      progression: ([...document.querySelectorAll('span')].map(s=>s.textContent.trim())
        .find(t=>/^[0-9]+ \\/ [0-9]+$/.test(t))) ?? null,
      selection: !!document.querySelector('button[aria-label*="Ajouter"]'),
      introuvable: document.body.textContent.includes('introuvable') || document.body.textContent.includes('Aucune référence'),
      imagesCassees: [...document.querySelectorAll('img')].filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.getAttribute('src')),
    })`
  );
  console.log(url.replace("http://localhost:3000", ""), "->", out);
}

ws.close();
chrome.kill();
process.exit(0);
