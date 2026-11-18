
import { HeroClair } from "../components/hero-clair";
import { CarteSections, type SectionDeCarte } from "../components/carte-sections";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { MENU_COMPLET, type GroupeDuMenu } from "@/lib/nubi/menu-archive";

/* La carte */

const food =
  MENU_COMPLET.find((rubrique) => rubrique.id === "food")?.feuilles.flatMap(
    (feuille) => feuille.groupes,
  ) ?? [];

const drinks =
  MENU_COMPLET.find((rubrique) => rubrique.id === "drinks")?.feuilles.flatMap(
    (feuille) => feuille.groupes,
  ) ?? [];

function partie(
  source: GroupeDuMenu[],
  titre: string,
  id: string,
  photo: string,
  alt: string,
  famille: "food" | "drinks",
): SectionDeCarte | null {
  const groupe = source.find((entree) => entree.titre === titre);

  return groupe ? { ...groupe, id, photo, alt, famille } : null;
}

const estUnePartie = (valeur: SectionDeCarte | null): valeur is SectionDeCarte =>
  valeur !== null;

const terre = partie(food, "Grillades · Terre", "plats", NUBI_IMAGES.plats.brochettes, "Brochettes grillées et leurs sauces", "food");
const poisson = food
  .find((groupe) => groupe.titre === "Grillades · Mer")
  ?.items.find((plat) => plat.nom === "Poisson braisé");

const PLATS: SectionDeCarte[] = terre
  ? [
      {
        ...terre,
        titre: "Notre sélection de plats",
        sous: undefined,
        items: [terre.items[0], terre.items[3], terre.items[4], ...(poisson ? [poisson] : [])],
      },
    ]
  : [];

const COCKTAILS: SectionDeCarte[] = [
  partie(drinks, "Cocktails signatures", "signatures", NUBI_IMAGES.cocktails.dragonKiss, "Dragon Kiss, cocktail signature", "drinks"),
].filter(estUnePartie);

export default function CartePage() {
  return (
    <main className="nubi-jour min-h-screen bg-blanc text-encre">
      <HeroClair
        etiquette="La carte"
        title="Ce que nous"
        accent="servons."
        lead="Une cuisine généreuse à partager et des cocktails pensés comme des ambiances : braisés, grillades, pizzas, signatures et classiques."
        image={NUBI_IMAGES.plateauFruitsDeMer}
        alt="Un plateau de gambas grillées, pommes de terre et sauces, servi à la table du NUBI"
        principale={{ label: "Réserver une table", href: "/book" }}
        secondaire={{ label: "Voir tout le menu", href: "/menu" }}
      />

      <CarteSections sections={[...PLATS, ...COCKTAILS]} />
    </main>
  );
}
