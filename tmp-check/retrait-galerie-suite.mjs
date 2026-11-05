import { readFileSync, writeFileSync } from "node:fs";
const fichier = "src/app/(app)/galerie/page.tsx";
let texte = readFileSync(fichier, "utf8");
const lignes = [
  'import { surInscription } from "@/lib/nubi/inscriptions";\n',
  "  fetchNews,\n",
  "  type ApiNews,\n",
  "  const [news, setNews] = useState<ApiNews[] | null>(null);\n",
  "  const [maintenant, setMaintenant] = useState<number | null>(null);\n",
];
const sorts = [];
for (const ligne of lignes) {
  const i = texte.indexOf(ligne);
  if (i === -1) throw new Error("LIGNE INTROUVABLE: " + JSON.stringify(ligne));
  texte = texte.slice(0, i) + texte.slice(i + ligne.length);
  sorts.push(ligne.trim());
}
writeFileSync(fichier, texte);
console.log("lignes retirées :\n  " + sorts.map((s) => s || "(vide)").join("\n  "));
