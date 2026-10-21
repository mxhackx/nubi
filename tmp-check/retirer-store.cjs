/* Retire le bloc CSS de l'ancien store d'ouverture dans `.retired/`,
   sans rien supprimer : le geste reste lisible, il n'est plus importé. */
const fs = require("fs");

const p = "src/app/globals.css";
const L = fs.readFileSync(p, "utf8").split("\n");

/* Le bloc va de son commentaire d'ouverture à la dernière accolade de
   `.nubi-ouverture-fil`, lignes 2940 à 3356 (1-indexées). */
const debut = 2939;
const fin = 3356;
const bloc = L.slice(debut, fin);

if (!bloc[0].startsWith("/* --- L'ouverture")) {
  console.error("borne haute inattendue:", JSON.stringify(bloc[0]));
  process.exit(1);
}
if (bloc[bloc.length - 1].trim() !== "}") {
  console.error("borne basse inattendue:", JSON.stringify(bloc[bloc.length - 1]));
  process.exit(1);
}
if (bloc.some((l) => /nubi-(enseigne|eclaire|traversee|jauge)/.test(l))) {
  console.error("le bloc déborde sur une autre règle");
  process.exit(1);
}

const entete = `/* =========================================================
   RETIRÉ LE 2026-10-20 (ter) — LE STORE D'OUVERTURE

   Le seuil de la première venue n'est plus un store d'encre qui se lève
   sur la gouttière gauche : c'est le lockup NUBI qui se pose au centre,
   de flou à net, puis se retire vers le haut — l'intro de nubi-blanc.
   Le geste d'avant est conservé ici, complet et commenté : le sceau
   gravé depuis le haut, l'enseigne qui tousse avant de tenir, la LED qui
   court sous le nom, les trois espaces qui s'écrivent au pied, le fil de
   compte à rebours, et la toile coupée par le bas en deux temps.

   Il n'est plus importé nulle part. Le remettre en jeu demanderait de
   réécrire le JSX d'origine : les classes .nubi-ouverture-* sont celles
   de l'ancien composant.
========================================================= */

`;

fs.writeFileSync(".retired/ouverture-store.css", entete + bloc.join("\n") + "\n");
fs.writeFileSync(p, [...L.slice(0, debut), ...L.slice(fin)].join("\n"));
console.log(`retiré ${bloc.length} lignes ; globals.css ${L.length} -> ${L.length - bloc.length}`);
