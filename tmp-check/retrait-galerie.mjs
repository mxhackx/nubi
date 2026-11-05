import { readFileSync, writeFileSync } from "node:fs";
const fichier = "src/app/(app)/galerie/page.tsx";
let texte = readFileSync(fichier, "utf8");
const original = texte;
const coupes = [];

function couper(debut, fin, nom) {
  const i = texte.indexOf(debut);
  if (i === -1) throw new Error("ANCRE INTROUVABLE: " + nom + " | " + JSON.stringify(debut.slice(0, 60)));
  const j = texte.indexOf(fin, i);
  if (j === -1) throw new Error("FIN INTROUVABLE: " + nom);
  const finReelle = j + fin.length;
  coupes.push(nom + " : " + (finReelle - i) + " caracteres");
  texte = texte.slice(0, i) + texte.slice(finReelle);
}

/* 1 · Le bloc RENDEZ-VOUS tout entier, du bandeau de commentaire a la fin de
      `toHomeEvent`, tout ce qui suit le bloc est le bandeau « LA GALERIE EN
      PROFIL ». */
coupes.push("");
couper(
  "/* =========================================================\n   RENDEZ-VOUS",
  "\n\n\n/* =========================================================\n   LA GALERIE EN PROFIL",
  "bloc rendez-vous",
);
texte = texte.replace("\n\n\n/* =========================================================\n   LA GALERIE EN PROFIL", "\n\n/* =========================================================\n   LA GALERIE EN PROFIL");

/* 2 · Les deux états et l'appel qui les nourrissait. */
couper("  const [news, setNews] = useState<ApiNews[] | null>(null);\n", "", "etat news");
couper("  const [maintenant, setMaintenant] = useState<number | null>(null);\n", "", "etat maintenant");
couper("  useEffect(() => {\n    let cancelled = false;\n    fetchNews()", "\n  }, []);\n", "effet fetchNews");

/* 3 · Le mémoire des soirées épinglées. */
couper("  /* Les soirées à venir, épinglées en tête du fil. */", "\n  }, [news, maintenant]);\n", "memo epingles");

/* 4 · Les cellules épinglées dans la grille. */
couper("          {onglet === \"tout\" &&\n            epingles.map((soiree) => (", "\n            ))}\n", "cellules epinglees");

/* 5 · Les imports qui ne servent plus. La ligne lucide est d'un tenant :
      remplacement exact, pas de découpe. */
const avantLucide = 'import { ChevronLeft, ChevronRight, Pin, Play, X } from "lucide-react";';
const apresLucide = 'import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";';
if (!texte.includes(avantLucide)) throw new Error("ligne lucide introuvable");
texte = texte.replace(avantLucide, apresLucide);
coupes.push("import Pin : 5 caracteres");
couper("  fetchNews,\n", "", "import fetchNews");
couper("  type ApiNews,\n", "", "import ApiNews");
couper("import { surInscription } from \"@/lib/nubi/inscriptions\";\n", "", "import surInscription");

/* 6 · Deux rangées de trois de plus au premier affichage. */
const avantPas = "const PAS = 36;";
if (!texte.includes(avantPas)) throw new Error("PAS introuvable");
texte = texte.replace(
  "/* 2026-11-04 — « ajoute 2 rangées », deux fois : douze rangées de trois\n   au premier affichage. */\nconst PAS = 36;",
  "/* 2026-11-04 — « ajoute 2 rangées », deux fois : douze rangées de trois au\n   premier affichage ; puis « rajouter 2 ranges d'images sur la gallerie » le\n   même jour : quatorze rangées, donc quarante-deux cadres. Le pas de la suite\n   (« Voir plus de photos », +12) ne bouge pas.\n   Les soirées épinglées qui tenaient deux cadres en tête du fil sont retirées\n   par le même ordre (« retirer les evenements de la gallerie ») : le fil ne\n   montre plus que des images, et le compte du fronton reste le leur. */\nconst PAS = 42;",
);
if (!texte.includes("const PAS = 42;")) throw new Error("PAS non remplacé");

writeFileSync(fichier, texte);
console.log("coupes :\n  " + coupes.filter(Boolean).join("\n  "));
console.log("octets : " + original.length + " -> " + texte.length + " (−" + (original.length - texte.length) + ")");
