"use client";

import { HeroClair } from "../components/hero-clair";
import {
  SelectionDefilante,
  type PartieDuMenu,
} from "../components/selection-defilante";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { MENU_COMPLET, type GroupeDuMenu } from "@/lib/nubi/menu-archive";

/* =========================================================
   LA CARTE

   ORDRE DU 2026-11-11 — « une photo de plat puis une section avec les
   textes et informations d'une partie du menu ». Puis, le 2026-11-12 :
   « retire les liens sur les plats de la carte ».

   La page quitte les longues listes et les fiches à pastilles. Sous le
   fronton, deux bandes seulement avancent seules, comme la galerie de
   l'accueil : la photographie d'un plat, puis la page d'une partie de la
   carte — Tapas, Salades, Grillades, Burgers, Plateaux, Pizzas, puis les
   familles du bar. Chaque page porte ses plats, leurs descriptions et
   leurs prix, telle que la carte imprimée les donne.

   Aucun plat n'est cliquable : la carte se lit sur place. Les données
   viennent de `menu-archive`, la réserve complète transcrite depuis les
   pages fournies par la direction.
========================================================= */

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
): PartieDuMenu | null {
  const groupe = source.find((entree) => entree.titre === titre);

  return groupe ? { ...groupe, id, photo, alt } : null;
}

const estUnePartie = (valeur: PartieDuMenu | null): valeur is PartieDuMenu =>
  valeur !== null;

const PLATS: PartieDuMenu[] = [
  partie(food, "Tapas", "tapas", NUBI_IMAGES.plats.neemsPoulets, "Neems poulets et sauce de la maison"),
  partie(food, "Salades", "salades", NUBI_IMAGES.plats.bowlLegumes, "Salade fraîche du NUBI"),
  partie(food, "Grillades · Terre", "grillades-terre", NUBI_IMAGES.plats.brochettes, "Brochettes grillées et leurs sauces"),
  partie(food, "Grillades · Mer", "grillades-mer", NUBI_IMAGES.plats.poissonBraise, "Poisson braisé au feu de bois"),
  partie(food, "Burgers", "burgers", NUBI_IMAGES.plats.burgerFrites, "Burger du NUBI et frites maison"),
  partie(food, "Plateaux", "plateaux", NUBI_IMAGES.plateauFruitsDeMer, "Plateau de fruits de mer à partager"),
  partie(food, "Pizzas", "pizzas", NUBI_IMAGES.plats.pizzaGarnie, "Pizza sortie du four"),
].filter(estUnePartie);

const COCKTAILS: PartieDuMenu[] = [
  partie(drinks, "Classiques revisités", "classiques", NUBI_IMAGES.cocktails.margarita, "Margarita du NUBI"),
  partie(drinks, "Old school", "old-school", NUBI_IMAGES.cocktails.longIslandIceTea, "Long Island Ice Tea"),
  partie(drinks, "Cocktails signatures", "signatures", NUBI_IMAGES.cocktails.dragonKiss, "Dragon Kiss, cocktail signature"),
  partie(drinks, "Spécial signature", "sur-mesure", NUBI_IMAGES.cocktails.tentation, "Cocktail sur-mesure du mixologue"),
  partie(drinks, "Spritz", "spritz", NUBI_IMAGES.cocktails.aperolSpritz, "Aperol Spritz"),
  partie(drinks, "NUBI — Mocktails", "mocktails", NUBI_IMAGES.cocktails.freshUp, "Fresh Up sans alcool"),
].filter(estUnePartie);

const REFERENCES = MENU_COMPLET.reduce(
  (total, rubrique) =>
    total +
    rubrique.feuilles.reduce(
      (sousTotal, feuille) =>
        sousTotal +
        feuille.groupes.reduce(
          (compte, groupe) => compte + groupe.items.length,
          0,
        ),
      0,
    ),
  0,
);

export default function CartePage() {
  return (
    <main className="nubi-jour min-h-screen bg-blanc text-encre">
      <HeroClair
        reperes={["La carte", "Chaque soir dès 18:00"]}
        title="Ce que nous"
        accent="servons."
        lead="Une cuisine généreuse à partager et des cocktails pensés comme des ambiances : braisés, grillades, pizzas, signatures et classiques."
        image={NUBI_IMAGES.plateauFruitsDeMer}
        alt="Un plateau de gambas grillées, pommes de terre et sauces, servi à la table du NUBI"
        principale={{ label: "Réserver une table", href: "/book" }}
        secondaire={{ label: "Voir les cocktails", href: "#cocktails" }}
        note="Sur place, du mardi au dimanche"
        fiche={{ label: "À la carte", value: `${REFERENCES} références` }}
      />

      <SelectionDefilante
        id="plats"
        parties={PLATS}
        eyebrow="La table"
        titre="Notre sélection"
        accent="de plats."
        intro="Une cuisine qui se partage au centre de la table, de la braise au four à pizza. Une photographie, puis une page de la carte : faites défiler."
      />

      <SelectionDefilante
        id="cocktails"
        parties={COCKTAILS}
        eyebrow="Le bar"
        titre="Notre sélection"
        accent="de cocktails."
        intro="Des signatures de la maison aux grands classiques, chaque verre a son ambiance. Une photographie, puis une page de la carte : laissez le bar guider la soirée."
      />
    </main>
  );
}
