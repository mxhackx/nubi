import { MENU_COMPLET, formatPrixDuMenu } from "./menu-archive";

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
