// Déplace la bande « L'expérience » de l'accueil en fin de page, avant la
// bande « ENTER NUBI ». Les bornes sont cherchées par contenu, jamais par un
// numéro de ligne mémorisé, et tout ce qui sort est rendu avant écriture.
import { readFileSync, writeFileSync } from "node:fs";

const CHEMIN = "src/app/(app)/page.tsx";
const lignes = readFileSync(CHEMIN, "utf8").split("\n");

const cherche = (test, depart = 0, fin = lignes.length) => {
  for (let i = depart; i < fin; i++) if (test(lignes[i], i)) return i;
  throw new Error("borne introuvable");
};

/* --- Le bloc à déplacer : du commentaire « INTRO » au `</div>` du garde --- */

const ligneSection = cherche((l) => l.trim() === 'id="nubi"');
const garde = cherche((l) => l.trim() === '<div className="nubi-quai nubi-quai-rideau">', ligneSection - 4, ligneSection);
const ligneIntro = cherche((l) => l.trim() === "INTRO", garde - 8, garde);
const entete = cherche((l) => l.includes("/* ====="), ligneIntro - 4, ligneIntro);

let fin = garde;
while (!(lignes[fin] === "      </div>" && lignes[fin - 1] === "      </section>")) fin++;

const bloc = lignes.slice(entete, fin + 1);
const apres = lignes[fin + 1];

if (apres.trim() !== "") throw new Error(`ligne inattendue après le bloc : ${JSON.stringify(apres)}`);
if (lignes[garde - 1].trim() !== "") throw new Error(`ligne inattendue avant le garde : ${JSON.stringify(lignes[garde - 1])}`);

/* --- Le point d'insertion : l'en-tête de la bande de fin --- */

const ligneFinalCta = cherche((l) => l.trim().startsWith("FINAL CTA —"));
const insertion = cherche((l) => l.includes("/* ====="), ligneFinalCta - 4, ligneFinalCta);
if (insertion <= fin) throw new Error("le point d'insertion est avant le bloc");

console.log("— tête du bloc retiré —");
console.log(bloc.slice(0, 6).join("\n"));
console.log("— queue du bloc retiré —");
console.log(bloc.slice(-4).join("\n"));
console.log("— inséré avant —");
console.log(lignes.slice(insertion, insertion + 3).join("\n"));

/* Reconstruction explicite : on retire le bloc, on le reinsère à l'en-tête de
   la bande de fin telle qu'elle se présente dans le tableau amputé. */
const ampute = [...lignes.slice(0, entete), ...lignes.slice(fin + 1)];
const cibleAmpute = ampute.findIndex((l, i) => i >= entete && l.trim().startsWith("FINAL CTA —"));
if (cibleAmpute < 0) throw new Error("bande de fin perdue de vue");
const enteteAmpute = (() => {
  for (let i = cibleAmpute; i > 0; i--) if (ampute[i].includes("/* =====")) return i;
  throw new Error("en-tête de la bande de fin introuvable");
})();

const resultat = [
  ...ampute.slice(0, enteteAmpute),
  ...bloc,
  "",
  ...ampute.slice(enteteAmpute),
];

if (!process.env.ECRIRE) {
  console.log(`\n${bloc.length} lignes déplacées avant la ligne ${enteteAmpute + 1} du tableau amputé.`);
  console.log("(aucune écriture — relancer avec ECRIRE=1)");
  process.exit(0);
}

writeFileSync(CHEMIN, resultat.join("\n"));
console.log(`\nécrit : ${bloc.length} lignes déplacées avant « FINAL CTA ».`);
