import { NUBI_IMAGES } from "./images";
import { PHOTOS_LIBRES } from "./menu-photos-libres";

/* =========================================================
   LES PHOTOS DU MENU COMPLET — 2026-11-13
   Chaque plat de `menu-complet.ts` reprend, quand il existe, la photo du
   dossier `public/images` (via `NUBI_IMAGES`). Les rendus sont les cartes
   imprimées du bar : jamais de photos avec des convives qui mangent (loi du
   2026-10-28). Un plat sans photo reçoit une vignette neutre, pas une photo
   « à peu près » : on ne montre pas un autre plat pour celui-là.

   Les alias disent quelle photo sert à quel nom de la carte papier.
========================================================= */

const c = NUBI_IMAGES.cocktails;
const p = NUBI_IMAGES.plats;

const ALIAS: Record<string, string> = {
  /* cocktails */
  margarita: c.margarita,
  mojito: c.mojitoKiwi,
  "long island ice tea": c.longIslandIceTea,
  "red mojito": c.mojitoPassion,
  "pornstar martini": c.pornstarMartini,
  "bourbon sour vanille": c.bourbonSourVanille,
  tentation: c.tentation,
  "aperol spritz": c.aperolSpritz,
  "st-germain spritz": c.stGermainSpritz,
  "passion spritz": c.passionSpritz,
  "nubi vibes": c.nubiVibes,
  "fresh up": c.freshUp,
  "tropical sunset": c.strawberrySunset,
  "virgin mojito": c.mojitoMyrtille,
  "a decouvrir (cocktail sur-mesure)": c.dragonKiss,
  /* plats */
  "neems poulets": p.neemsPoulets,
  "calamars a l'ail et au persil": p.calamars,
  "poisson braise": p.poissonBraise,
  "poulet braise": p.pouletGrille,
  "ailes de poulet marinees": p.ailesPoulet,
  "brochettes de boeuf": p.brochettes,
  "brochettes de poisson": p.brochettes,
  "chachenga de boeuf": p.brochettes,
  "chachenga de mouton": p.brochettes,
  "gambas facon nubi": p.fruitsDeMer,
  "nubi signature": p.burgerPhoto,
  cheeseburger: p.burgerFrites,
  "chicken classic": p.burgerFrites,
  "chicken kebab": p.burgerFrites,
  reine: p.pizzaReine,
  margherita: p.pizzaGarnie,
  carnivore: p.pizzaGarnie,
  texane: p.pizzaGarnie,
  "nubi seafood": NUBI_IMAGES.plateauFruitsDeMer,
  "nubi crispy & grill": p.pouletGrille,
  "royal nubi": NUBI_IMAGES.plateauFruitsDeMer,
};

function normalise(nom: string): string {
  return nom
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’‘]/g, "'")
    .replace(/œ/g, "oe")
    .trim();
}

export function photoDuPlat(nom: string): string | null {
  /* La photo du lieu d'abord ; sinon une photo libre de droits (crédits sur
     `/menu`) ; sinon rien : la vignette neutre. */
  const cle = normalise(nom);
  return ALIAS[cle] ?? PHOTOS_LIBRES[cle] ?? null;
}
