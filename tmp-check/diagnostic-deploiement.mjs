#!/usr/bin/env node
/* DIAGNOSTIC PUBLIC — déploiement / base de données
   =================================================

   « Il y a un souci au déploiement au niveau des events, au niveau de la
   base. » Ce script ne répare rien et n'écrit rien : il pose la question que
   le site pose déjà, sept fois, et dit laquelle de ses lectures échoue.

   Il se lance contre UNE BASE DE RENDU — l'URL de la production, ou le port
   local — et lit les mêmes chemins que `src/lib/nubi/api.ts` :

     node tmp-check/diagnostic-deploiement.mjs https://<domaine-de-prod>
     node tmp-check/diagnostic-deploiement.mjs http://localhost:3055

   Pourquoi ces chemins : les rendez-vous (accueil, /blog, /terrasse, /club,
   la fiche événement) viennent tous de `/api/news`, qui joint l'espace. Or
   depuis la migration du 18-10 (`add_space_deposit_amount`), l'objet `Space`
   a une colonne de plus. Si la base visée n'a pas reçu cette migration, le
   client Prisma généré demande une colonne qui n'existe pas : la requête
   tombe en P2022, la route répond 500, et la page se remplit de son repli
   local — soit, pour les événements, rien du tout. Le symptôme n'est donc pas
   « les events sont cassés » mais « toutes les lectures qui joignent un
   espace sont cassées » ; ce script le montre en une passe.

   Ce qu'il NE peut pas voir : une base correctement migrée mais VIDE (le seed
   n'a jamais été joué). La réponse est alors un 200 avec un tableau vide —
   d'où la ligne `lignes` à côté du statut. 200 + 0 ligne = il faut seeder ;
   500 = il faut migrer.

   Sortie : une ligne par chemin, puis le verdict. Code de sortie 0 si tout
   répond 2xx, 1 sinon. */

const BASE = (process.argv[2] ?? "http://localhost:3055").replace(/\/+$/, "");

/* Les chemins que le visiteur emprunte, dans l'ordre où ils remplissent une
   page. `/api/news` est celui qui porte les événements. */
const CHEMINS = [
  { path: "/api/news?status=PUBLISHED", porte: "les rendez-vous (accueil, /blog)" },
  { path: "/api/news?space=BOITE", porte: "la bande « Le prochain soir » de /club" },
  { path: "/api/menu", porte: "la carte" },
  { path: "/api/menu?space=TERRASSE", porte: "la carte des Terrasses" },
  { path: "/api/reviews?limit=3", porte: "les avis" },
  { path: "/api/gallery/albums", porte: "la galerie" },
  { path: "/api/spaces", porte: "les trois espaces" },
];

/* Une réponse d'erreur se lit dans `message`, et parfois dans `error` :
   `/api/payments/create` écrit dans la seconde. */
function detail(payload) {
  if (!payload || typeof payload !== "object") return "";

  return String(payload.message ?? payload.error ?? "").slice(0, 180);
}

function compteLignes(payload) {
  if (!payload || typeof payload !== "object") return null;

  for (const cle of ["news", "menu", "reviews", "albums", "spaces", "items"]) {
    if (Array.isArray(payload[cle])) return payload[cle].length;
  }

  return null;
}

const resultats = [];

for (const { path, porte } of CHEMINS) {
  const url = BASE + path;

  try {
    const t0 = Date.now();
    const reponse = await fetch(url, { cache: "no-store" });
    const payload = await reponse.json().catch(() => null);

    resultats.push({
      path,
      porte,
      statut: reponse.status,
      ms: Date.now() - t0,
      lignes: compteLignes(payload),
      message: detail(payload),
      type: reponse.headers.get("content-type") ?? "",
    });
  } catch (erreur) {
    resultats.push({ path, porte, statut: 0, message: String(erreur).slice(0, 180) });
  }
}

console.log(`\nBase sondée : ${BASE}\n`);

let enDefaut = 0;

for (const r of resultats) {
  const ok = r.statut >= 200 && r.statut < 300;

  if (!ok) enDefaut += 1;

  const lignes = r.lignes === null ? "" : ` · ${r.lignes} ligne${r.lignes > 1 ? "s" : ""}`;
  const drapeau = ok ? (r.lignes === 0 ? "VIDE" : "ok  ") : "ÉCHEC";

  console.log(
    `${drapeau}  ${String(r.statut).padStart(3)}  ${r.path.padEnd(34)} ${r.porte}${lignes}`
  );

  if (!ok && r.message) console.log(`      ↳ ${r.message}`);

  if (ok && r.lignes === 0) {
    console.log("      ↳ la route répond mais ne trouve aucune ligne pour ce filtre");
  }

  if (ok && !r.type.includes("json")) {
    console.log(`      ↳ réponse ${r.type || "?"} : ce n'est pas la route, c'est un renvoi (proxy, login, 404 HTML)`);
  }
}

console.log(
  `\n${enDefaut === 0 ? "Les sept lectures publiques répondent." : `${enDefaut} lecture(s) publique(s) en échec.`}\n`
);

console.log("Lecture du résultat");
console.log(
  "  500 sur /api/news et /api/menu ensemble → la base visée n'a pas la migration\n" +
    "  du 18-10 (`add_space_deposit_amount`) : le client demande `Space.depositAmount`.\n" +
    "  Réparation, avec DATABASE_URL pointing sur CETTE base :\n" +
    "      npx prisma migrate deploy\n" +
    "  200 mais VIDE → le schéma est bon, le contenu manque :\n" +
    "      npm run db:seed\n" +
    "  401/302/HTML → l'URL sondée n'est pas la route publique (domaine, protection de\n" +
    "  déploiement Vercel, ou environnement sans DATABASE_URL).\n"
);

process.exit(enDefaut === 0 ? 0 : 1);
