// Verification headless temporaire : lance Chrome, charge /carte, puis
// execute les clics de filtre et rend le DOM resultant.
import { spawn } from "node:child_process";

const PORT = 9333;
const chrome = spawn(
  "/usr/bin/google-chrome",
  [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--hide-scrollbars",
    `--remote-debugging-port=${PORT}`,
    "--window-size=1440,1000",
    "about:blank",
  ],
  { stdio: "ignore" }
);

async function getWsUrl() {
  for (let i = 0; i < 60; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      /* chrome pas encore pret */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("Chrome n'a pas expose son endpoint de debug");
}

const ws = new WebSocket(await getWsUrl());
await new Promise((r) => ws.addEventListener("open", r));

let id = 0;
const pending = new Map();

ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});

function send(method, params = {}) {
  const current = ++id;
  ws.send(JSON.stringify({ id: current, method, params }));
  return new Promise((resolve) => pending.set(current, resolve));
}

async function evaluate(expression) {
  const res = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (res.result?.exceptionDetails) {
    throw new Error(JSON.stringify(res.result.exceptionDetails));
  }
  return res.result?.result?.value;
}

await send("Page.enable");
await send("Runtime.enable");
await send("Page.navigate", { url: "http://localhost:3000/carte" });
await new Promise((r) => setTimeout(r, 4000));

const probe = `
  () => {
    const chips = [...document.querySelectorAll('button[aria-pressed]')];
    const press = (label) => {
      const b = chips.find((c) => c.textContent.trim() === label);
      if (!b) throw new Error('Puce absente: ' + label);
      b.click();
    };
    const read = () => ({
      actifs: [...document.querySelectorAll('button[aria-pressed]')]
        .filter((c) => c.getAttribute('aria-pressed') === 'true')
        .map((c) => c.textContent.trim()),
      cartes: document.querySelectorAll('a[href^="/carte/"]').length,
      sections: [...document.querySelectorAll('h2')].map((h) => h.textContent.trim()),
      compte: ([...document.querySelectorAll('p')]
        .map((p) => p.textContent.trim())
        .find((t) => /^[0-9]+ r[eé]f[eé]rences?$/i.test(t))) ?? null,
      vide: document.body.textContent.includes('Aucune référence'),
    });
    return { press, read };
  }
`;

const hydrated = await evaluate(
  `(() => document.querySelectorAll('button[aria-pressed]').length)()`
);

const active = await evaluate(
  `([...document.querySelectorAll('button[aria-pressed]')]
      .filter((c) => c.getAttribute('aria-pressed') === 'true')
      .map((c) => c.textContent.trim()))`
);
console.log("puces rendues:", hydrated);
console.log("actifs au chargement:", JSON.stringify(active));

const step = async (label) => {
  await evaluate(
    `(() => { const b = [...document.querySelectorAll('button[aria-pressed]')]
        .find((c) => c.textContent.trim() === ${JSON.stringify(label)});
       if (!b) return 'ABSENT'; b.setAttribute('data-probe','1');
       b.dispatchEvent(new MouseEvent('click', {bubbles:true, cancelable:true, view:window}));
       return 'ok'; })()`
  );
  await new Promise((r) => setTimeout(r, 600));
  const out = await evaluate(
    `JSON.stringify({
      actifs: [...document.querySelectorAll('button[aria-pressed]')]
        .filter((c) => c.getAttribute('aria-pressed') === 'true')
        .map((c) => c.textContent.trim()),
      cartes: document.querySelectorAll('a[href^="/carte/"]').length,
      sections: [...document.querySelectorAll('h2')].map((h) => h.textContent.trim()),
    })`
  );
  console.log(`apres clic "${label}":`, out);
};

await step("La table");
await step("Braisés");
await step("La nuit");
await step("Toute la carte");

const search = await evaluate(
  `(() => { const input = document.querySelector('input[type="search"]');
     if (!input) return 'pas de champ';
     const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
     setter.call(input, 'spritz');
     input.dispatchEvent(new Event('input', { bubbles: true }));
     return 'ok'; })()`
);
await new Promise((r) => setTimeout(r, 700));
console.log("recherche 'spritz':", search);
console.log(
  "  ->",
  await evaluate(
    `JSON.stringify({
      cartes: document.querySelectorAll('a[href^="/carte/"]').length,
      noms: [...document.querySelectorAll('a[href^="/carte/"] h3')].map((h) => h.textContent.trim()),
    })`
  )
);

ws.close();
chrome.kill();
process.exit(0);
