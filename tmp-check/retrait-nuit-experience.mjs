/* Retire deux bandes de l'accueil (instruction du 2026-10-27) :
   - NUIT  : la pause « 04 / Le lieu », le bandeau noir portant le logo NUBI
   - INTRO : la bande « 06 / L'expérience » (#nubi) et ses quatre piliers
   - le `const piliers` devenu sans emploi

   Découpe ancrée sur le contenu (jamais sur des indices de lignes mémorisés),
   et le script ÉCRIT ce qu'il retire pour audit avant qu'on ne l'appelle. */

import { readFileSync, writeFileSync } from "node:fs";

const CHEMIN = "src/app/(app)/page.tsx";
const source = readFileSync(CHEMIN, "utf8");

const OUVERTURE = "      {/* =========================================================\n";

function ouvertureAvant(index) {
  const i = source.lastIndexOf(OUVERTURE, index);
  if (i < 0) throw new Error("ouverture de bande introuvable avant " + index);
  return i;
}

function segment(nom, marqueDebut, marqueFin) {
  const debutMarque = source.indexOf(marqueDebut);
  const finMarque = source.indexOf(marqueFin);
  if (debutMarque < 0) throw new Error(`marque de début absente : ${marqueDebut}`);
  if (finMarque < debutMarque) throw new Error(`marque de fin introuvable après le début : ${marqueFin}`);
  const debut = ouvertureAvant(debutMarque);
  const fin = ouvertureAvant(finMarque);
  return { nom, debut, fin, texte: source.slice(debut, fin) };
}

/* Dans l'ordre du fichier : NUIT (entre galerie et avis), puis INTRO (entre avis
   et CTA final). On retire du plus bas vers le plus haut pour que les indices
   du premier segment restent valides. */
const segments = [
  segment("INTRO / L'expérience", "          INTRO", "          FINAL CTA"),
  segment("NUIT / Le lieu", "          NUIT — la pause typographique", "          REVIEWS"),
];

const piliersDebut = source.indexOf("/* Les quatre piliers de la bande");
if (piliersDebut < 0) throw new Error("const piliers introuvable");
const piliersFin = source.indexOf("\n];\n", piliersDebut);
if (piliersFin < 0) throw new Error("fin de const piliers introuvable");
const piliersSegment = {
  nom: "const piliers",
  debut: piliersDebut,
  fin: piliersFin + 4 + (source[piliersFin + 4] === "\n" ? 1 : 0),
  texte: source.slice(piliersDebut, piliersFin + 4),
};

const retirés = [...segments, piliersSegment].sort((a, b) => b.debut - a.debut);

for (const s of retirés) {
  const lignes = s.texte.split("\n");
  console.log(`\n=== ${s.nom} — ${lignes.length} lignes, ${s.texte.length} octets ===`);
  console.log("première ligne :", JSON.stringify(lignes[0]));
  console.log("dernière ligne :", JSON.stringify(lignes[lignes.length - 2]));
  console.log("titre de la bande :", lignes.find((l) => l.includes("04 / Le lieu") || l.includes("expérience") || l.includes("piliers"))?.trim() ?? "(aucun)");
}

const REMPLACEMENT_NUIT = `      {/* =========================================================
          NUIT — RETIRÉE sur instruction du 2026-10-27 (« la partie en noir
          avec NUBI, retire aussi »). La pause sombre, le logo qu'elle portait
          et ses deux ellipses ne coupent plus le jour entre la galerie et les
          avis. L'état d'avant est lu dans
          \`page.tsx.avant-retrait-nuit-experience-27-10\`.
      ========================================================= */}

`;

const REMPLACEMENT_INTRO = `      {/* =========================================================
          L'EXPÉRIENCE — RETIRÉE sur instruction du 2026-10-27 (« retire :
          06 / L'expérience »). Le titre, son propos et les quatre piliers
          sont les trois choses que la page dit déjà ailleurs : le nom est au
          chrome, le produit est dans les trois carreaux des univers, et la
          privatisation a sa porte. État d'avant :
          \`page.tsx.avant-retrait-nuit-experience-27-10\`.
      ========================================================= */}

`;

let nouveau = source;
for (const s of retirés) {
  const bout =
    s.nom === "NUIT / Le lieu"
      ? REMPLACEMENT_NUIT
      : s.nom === "INTRO / L'expérience"
        ? REMPLACEMENT_INTRO
        : "";
  nouveau = nouveau.slice(0, s.debut) + bout + nouveau.slice(s.fin);
}

writeFileSync(CHEMIN, nouveau);

console.log(
  `\n=== écrit ===\n${source.split("\n").length} lignes -> ${nouveau.split("\n").length} lignes ` +
    `(${source.length} -> ${nouveau.length} octets, -${source.length - nouveau.length})`
);
