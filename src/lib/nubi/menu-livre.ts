/* =========================================================
   LE MENU EN LIVRE — 2026-11-11

   La page `/menu` ne rend plus les fiches de la carte : les plats, les
   cocktails et leurs prix sont archivés dans `menu-archive.ts`. Ce fichier
   ne porte que la CHARPENTE du livre — les chapitres, leurs rubriques et
   leurs textes d'ouverture — pour qu'on puisse revoir la mise en page et
   l'ouverture du livre sans être noyé par les références.

   Chaque page nomme les rubriques de la carte, sans aucun plat : quand la
   maquette sera arrêtée, les items de l'archive reviendront sous ces titres.
========================================================= */

export type RubriqueDuLivre = {
  numero: string;
  titre: string;
  sous?: string;
};

export type PageDuLivre = {
  numero: string;
  chapitre: string;
  titre: string;
  intro: string;
  rubriques: RubriqueDuLivre[];
  note?: string;
  lien?: { label: string; href: string };
};

export const LIVRE = {
  couverture: {
    surtitre: "Bar & Restaurant",
    titre: "La carte",
    lieu: "Cotonou · Bénin",
    invitation: "Ouvrir le menu",
  },
  pages: [
    {
      numero: "I",
      chapitre: "La table",
      titre: "À partager",
      intro:
        "Une cuisine généreuse, posée au centre de la table. Les plats arrivent quand ils sont prêts, et chacun se sert au fil de la soirée.",
      rubriques: [
        { numero: "01", titre: "Tapas", sous: "Selon disponibilité" },
        { numero: "02", titre: "Salades" },
        { numero: "03", titre: "Accompagnements" },
        { numero: "04", titre: "Menu enfants", sous: "Moins de 12 ans" },
      ],
      note: "Chaque accompagnement donne droit à une sauce.",
    },
    {
      numero: "II",
      chapitre: "La braise",
      titre: "Le feu & la mer",
      intro:
        "Grillades à la braise, burgers, plateaux et pizzas : la part la plus directe de la carte, celle qui se partage sans façon.",
      rubriques: [
        { numero: "05", titre: "Grillades · Terre" },
        { numero: "06", titre: "Grillades · Mer" },
        { numero: "07", titre: "Burgers" },
        { numero: "08", titre: "Plateaux", sous: "3 à 6 personnes" },
        { numero: "09", titre: "Pizzas" },
        { numero: "10", titre: "Desserts" },
      ],
      note: "Le plateau Royal Nubi se commande 24 h à l'avance.",
    },
    {
      numero: "III",
      chapitre: "Le bar",
      titre: "Cocktails & sans alcool",
      intro:
        "Des classiques revisités aux signatures de la maison, chaque verre a son ambiance. Les mocktails tiennent la même exigence, sans alcool.",
      rubriques: [
        { numero: "11", titre: "Cocktails" },
        { numero: "12", titre: "Spritz", sous: "Bulles et fraîcheur" },
        { numero: "13", titre: "Mocktails" },
        { numero: "14", titre: "Softs" },
        { numero: "15", titre: "Bières" },
        { numero: "16", titre: "Cafés" },
      ],
    },
    {
      numero: "IV",
      chapitre: "La cave",
      titre: "Spiritueux & vins",
      intro:
        "Au verre ou à la bouteille, une sélection de spiritueux, de vins et de champagnes pour prolonger la table.",
      rubriques: [
        { numero: "17", titre: "Spiritueux" },
        { numero: "18", titre: "Vins" },
        { numero: "19", titre: "Champagnes" },
        { numero: "20", titre: "Cognac" },
        { numero: "21", titre: "Milkshakes" },
        { numero: "22", titre: "Thés" },
      ],
      note: "Les prix des bouteilles et des verres se lisent dans la carte en salle.",
    },
    {
      numero: "V",
      chapitre: "Les signatures",
      titre: "Le geste du mixologue",
      intro:
        "Six familles composent la carte des cocktails. Elles se lisent comme des humeurs : le classique, le temps long, la signature, l'inattendu.",
      rubriques: [
        { numero: "01", titre: "Classiques revisités" },
        { numero: "02", titre: "Old school" },
        { numero: "03", titre: "Cocktails signatures" },
        { numero: "04", titre: "Spécial signature", sous: "Sur mesure" },
        { numero: "05", titre: "Spritz" },
        { numero: "06", titre: "Mocktails" },
      ],
      note: "Un cocktail sur-mesure se compose selon vos goûts et l'inspiration du bar.",
    },
    {
      numero: "VI",
      chapitre: "Nous trouver",
      titre: "À ce soir",
      intro:
        "Togbin, Route des Pêches. Le NUBI ouvre du mardi au dimanche, dès 18:00, et la nuit se prolonge le week-end.",
      rubriques: [
        { numero: "01", titre: "Adresse", sous: "Togbin · Route des Pêches" },
        { numero: "02", titre: "Téléphone", sous: "+229 01 67 21 03 32" },
        { numero: "03", titre: "WhatsApp", sous: "Écrire à la maison" },
        { numero: "04", titre: "Instagram", sous: "@nubi.cotonou" },
      ],
      lien: { label: "Réserver une table", href: "/book" },
    },
  ] satisfies PageDuLivre[],
} as const;
