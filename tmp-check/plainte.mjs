#!/usr/bin/env node
/* LA PLAINTE — plafond de taille d'écriture, ordre du 2026-11-04 :
   « aucun texte ne doit depasser la taille de "Bienvenue au NUBI" », porté à
   « tout le site ».

   Dry-run par défaut : `node tmp-check/plainte.mjs --ecrire` pour appliquer.

   Deux leviers, pas de regex aveugle :
   1. les utilitaires nommés (`text-2xl` … `text-8xl`) se plafonnent dans le
      thème Tailwind, donc une seule valeur pour tout le site ;
   2. les valeurs arbitraires (`text-[clamp(...)]`, `text-[9rem]`) sont
   écrites dans le markup : chaque classe dont la plus Grande valeur dépasse
   la plainte est encadrée par `min(classe, var(--nubi-plainte))`.

   Sont hors jeu : la frappe elle-même (elle EST la plainte), les enseigne de
   marque (`/club`, `nubi-404`, `/loading`), et tout ce qui se lit sous 22 px.
   Les fichiers de sauvegarde (`.avant-…`, `…orchidee-…`) ne sont pas touchés. */

import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

const PLAINE = 22; // px, le plancher de la frappe à 390
const Ecrire = process.argv.includes("--ecrire");

const fichiers = execSync(
  "find src -name '*.tsx' ! -name '*.avant-*' ! -name '*orchidee-*'",
  { encoding: "utf8", cwd: "/home/ares/nubi" },
)
  .trim()
  .split("\n");

/* Les mots de marque tenus hors jeu : ce ne sont pas des textes qu'on lit, ce
   sont les enseignes (la loi du 2026-10-21, « le mot est le logo », n'a pas
   été abrogée sur `/club`, ni sur la page introuvable, ni sur l'ouverture). */
const Enseigne = new Set([
  "text-[clamp(5.5rem,18vw,17rem)]",
  "text-[clamp(4rem,11vw,10rem)]",
  "text-[clamp(5rem,14vw,13rem)]",
  "text-[clamp(6rem,18vw,13rem)]",
  "text-[clamp(3.4rem,11vw,8rem)]",
]);

const Haches = new Set();
const Ignorees = new Set();
const frappe = "text-[clamp(22px,4.5vw,47px)]";

function longueur(valeur) {
  // rend le PLUS GRAND pixel atteignable par une valeur arbitraire
  let max = 0;

  for (const m of valeur.matchAll(/([\d.]+)(rem|px|vw)/g)) {
    const n = Number(m[1]);
    const px = m[2] === "rem" ? n * 16 : m[2] === "vw" ? n * 14.4 : n;
    max = Math.max(max, px);
  }

  return max;
}

for (const f of fichiers) {
  const source = readFileSync(`/home/ares/nubi/${f}`, "utf8");
  let compteur = 0;

  const suite = source.replaceAll(
    /((?:[a-z]+:)*text-)\[([^\]\n]+)\]/g,
    (tout, prefixe, valeur) => {
      if (tout === frappe) {
        return `${prefixe}[var(--nubi-plainte)]`;
      }

      if (!/^(clamp\()|\d/.test(valeur)) return tout;
      if (!/(rem|px|vw)/.test(valeur)) return tout;
      if (Enseigne.has(`text-[${valeur}]`)) {
        Ignorees.add(`${f} · ${tout} (enseigne)`);
        return tout;
      }

      if (longueur(valeur) <= PLAINE) return tout;

      compteur += 1;
      Haches.add(`${f} · ${tout}`);

      return `${prefixe}[min(${valeur},var(--nubi-plainte))]`;
    },
  );

  if (Ecrire && compteur) {
    writeFileSync(`/home/ares/nubi/${f}`, suite);
  }
}

console.log(Ecrire ? "ÉCRIT" : "SEC (rien n'est écrit)");
console.log(`${Haches.size} classes distinctes plafonnées`);
for (const h of [...Haches].sort()) console.log("  " + h);
console.log(`${Ignorees.size} lignes hors jeu`);
for (const i of [...Ignorees].sort()) console.log("  " + i);
