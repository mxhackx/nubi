import { MENU_COMPLET, formatPrixDuMenu } from "./menu-archive";

/* LES PRIX DES COCKTAILS — 2026-11-13, « mets les prix des cocktails sur la
   page Boîte également ». Les cocktails de la carte de la boîte viennent de la
   base, qui ne porte pas de prix : on les retrouve par le nom dans la carte
   papier (`menu-archive.ts`). Un cocktail qui n'y figure pas — un cocktail
   du moment — ne montre pas de prix plutôt qu'un prix deviné. */

function normalise(nom: string): string {
  return nom
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’‘]/g, "'")
    .trim();
}

const PRIX: Record<string, string> = {};

for (const rubrique of MENU_COMPLET) {
  if (rubrique.id !== "drinks") continue;
  for (const feuille of rubrique.feuilles) {
    for (const groupe of feuille.groupes) {
      for (const plat of groupe.items) {
        if (plat.prix?.length) PRIX[normalise(plat.nom)] = formatPrixDuMenu(plat);
      }
    }
  }
}

export function prixDuCocktail(nom: string): string | null {
  return PRIX[normalise(nom)] ?? null;
}
