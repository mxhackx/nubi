// Balayage source : retire les commentaires, garde le texte visible (JSX et
// props littérales), et signale ce qui ressemble à de l'anglais.
import { readFileSync } from "node:fs";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const RACINES = ["src/app", "src/lib", "src/components"];

const EN = new Set(
  ("the and or of to in on at is are was were be been being this that these those our your you with from into onto over under about more all any some every each other new old good great best big long high low first last next now here there when where why how what who which whose can could will would shall should may must do does did done make take get go going come see saw view book reserve discover explore enjoy taste feel felt live open close hours time day days night nights week weekend party music food drink people energy movement vibe vibes menu eat table seat event events gallery contact send submit scroll read welcome join order find try let us one two three savor savour experience moment sound light dark black white red gold silver private host rent price love like today tonight simply since before after real true very just not only also than then them they its his her she him").split(
    " "
  )
);
// Homographes du français à ne pas signaler
const FR_OK = new Set(["contact", "menu", "live", "art", "case", "type", "top", "hot", "note", "cafe", "design", "format", "service", "surface", "unique", "general", "important", "different", "private", "experience"]);

function fichiers(dir, acc = []) {
  let ents;
  try {
    ents = readdirSync(dir);
  } catch {
    return acc;
  }
  for (const e of ents) {
    const p = join(dir, e);
    const st = statSync(p);
    if (st.isDirectory()) {
      if (e === "admin" || e === "node_modules" || e.startsWith(".")) continue;
      fichiers(p, acc);
    } else if (/\.tsx?$/.test(e) && !e.endsWith(".d.ts")) acc.push(p);
  }
  return acc;
}

const lignes = [];
for (const racine of RACINES) {
  for (const f of fichiers(racine)) {
    const brut = readFileSync(f, "utf8").split("\n");
    let dansCommentaire = false;
    brut.forEach((line, i) => {
      const t = line.trim();
      if (dansCommentaire) {
        if (t.includes("*/")) dansCommentaire = false;
        return;
      }
      if (t.startsWith("/*")) {
        if (!t.includes("*/")) dansCommentaire = true;
        return;
      }
      if (t.startsWith("//") || t.startsWith("*") || t.startsWith("{/*")) return;
      if (t.startsWith("<") && t.includes("*/}")) return;

      // texte visible : ce qui est entre balises, et les littéraux de props
      const morceaux = [];
      const jsx = t.replace(/<[^>]*>/g, "\n");
      for (const m of jsx.split("\n")) {
        const s = m.trim();
        if (s && !/^[{}()=;,[\]]/.test(s)) morceaux.push(s);
      }
      const props = t.matchAll(/(?:eyebrow|title|accent|subtitle|lead|cta|label|placeholder|aria-label|alt|description|name)\s*=\s*"([^"]{2,})"/g);
      for (const p of props) morceaux.push(p[1]);

      for (const morceau of morceaux) {
        if (/^(import|export|const|let|return|function|type|interface|from|require)/.test(morceau)) continue;
        if (/[{};`$]/.test(morceau) && !/^["']/.test(morceau)) continue;
        const mots = morceau.toLowerCase().split(/[^a-z'’-]+/).filter(Boolean);
        const hits = mots.filter((m) => EN.has(m) && !FR_OK.has(m));
        if (!hits.length) continue;
        // une ligne française qui porte un « live » de marque n'est pas anglaise
        if (/\b(le|la|les|des|du|au|aux|une|et|en|pour|sur|dans|avec|vos|votre|est|sont|vous|nous|qui|que|où|merci|soir|nuit|jour|lieu|table|carte|voir|chez|passé|très)\b/i.test(morceau)) continue;
        lignes.push(`${f}:${i + 1}  « ${morceau.slice(0, 90)} »  ${hits.join(",")}`);
      }
    });
  }
}
const vus = new Set();
const out = lignes.filter((l) => (vus.has(l) ? false : vus.add(l)));
console.log(out.join("\n"));
console.log(`TOTAL ${out.length}`);
