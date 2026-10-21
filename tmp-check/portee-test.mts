import { porteeChrome } from "../src/lib/nubi/chrome";
for (const p of ["/", "/terrasse", "/restaurant", "/club", "/galerie", "/blog",
  "/carte", "/carte/cocktails", "/carte/cocktails/mojito", "/events",
  "/events/soiree-blanche", "/book", "/contact", "/about", "/privatisation",
  "/reservation/payment"]) {
  console.log(p.padEnd(30), porteeChrome(p));
}
