/* =========================================================
   ARCHIVE DU MENU — 2026-11-11
   Transcrit des pages de la carte papier (nubibar.com) fournies par la
   direction : « sers-toi de ça pour faire le menu ». Les prix sont en FCFA.

   ORDRE DU 2026-11-11 — « retire tous les plats cocktails et autre et
   stocke-les quelque part pour qu'on puisse revoir la mise en page ».
   Le fichier n'est plus lu par la page : c'est la réserve complète de la
   carte (plats, cocktails, vins, spiritueux, prix et descriptions), gardée
   telle quelle le temps de refaire le menu en livre. Rien n'a été supprimé.

   Un `prix` est une liste : un nombre est formaté (`8000` → « 8.000 »), une
   chaîne est écrite telle quelle (« Demi 7.500 »). Plusieurs valeurs se lisent
   « bouteille / verre / shot », dans l'ordre de l'en-tête de la feuille.
   `verre` ajoute « (verre 3.000) » après le prix d'une bouteille de vin.

   À RELIRE contre la carte papier avant publication : la transcription vient
   de captures d'écran, quelques descriptions étaient petites.
========================================================= */

export type PlatDuMenu = {
  nom: string;
  desc?: string;
  prix?: (number | string)[];
  verre?: number;
  /* Mention sous le plat (« sur commande 24 h à l'avance »). */
  note?: string;
};

export type GroupeDuMenu = {
  titre: string;
  sous?: string;
  items: PlatDuMenu[];
  /* Texte posé sous la liste. */
  note?: string;
};

export type FeuilleDuMenu = {
  id: string;
  titre?: string;
  /* Ce que disent les colonnes de prix (« Bouteille / verre 4 cl / shot 2 cl »). */
  entete?: string;
  /* `centre` : titres de groupe centrés entre deux filets (cocktails, plats) ;
     `gauche` : titres en police de marque, alignés à gauche (boissons). */
  style: "centre" | "gauche";
  groupes: GroupeDuMenu[];
};

export type RubriqueDuMenu = {
  id: "food" | "drinks";
  titre: string;
  feuilles: FeuilleDuMenu[];
};

/* ------------------------------------------------------------------ DRINKS */

const drinks: FeuilleDuMenu[] = [
  {
    id: "cocktails",
    titre: "Carte des cocktails",
    style: "centre",
    groupes: [
      {
        titre: "Classiques revisités",
        sous: "L'élégance des grands classiques",
        items: [
          { nom: "Caipirinha", desc: "Cachaça, citron vert, sucre de canne", prix: [8000] },
          { nom: "Margarita", desc: "Tequila, triple sec, citron vert", prix: [8000] },
          { nom: "Mojito", desc: "Rhum blanc, menthe fraîche, citron vert, sucre de canne", prix: [8000] },
        ],
      },
      {
        titre: "Old school",
        sous: "L'élégance des grands classiques",
        items: [
          { nom: "Old Fashioned", desc: "Bourbon ou rye, sucre de canne, bitters", prix: [9000] },
          { nom: "Whiskey Sour", desc: "Whiskey, citron vert, sucre de canne, blanc d'œuf en option", prix: [9000] },
          { nom: "Long Island Ice Tea", desc: "Tequila, vodka, gin, rhum blanc, triple sec, citron vert, shot de Coca-Cola", prix: [9000] },
        ],
      },
      {
        titre: "Cocktails signatures",
        items: [
          { nom: "Red Mojito", desc: "Rhum blanc, purée de fruits rouges, citron vert, menthe fraîche", prix: [10000] },
          { nom: "Pornstar Martini", desc: "Vodka, jus de passion, sirop de vanille", prix: [10000] },
          { nom: "Bourbon Sour Vanille", desc: "Bourbon, citron vert, sirop de vanille de Madagascar, blanc d'œuf", prix: [10000] },
          { nom: "Tentation", desc: "Rhum épicé, jus d'ananas, purée de tangerine, sirop de grenadine", prix: [10000] },
        ],
      },
      {
        titre: "Spécial signature",
        items: [
          {
            nom: "À découvrir (cocktail sur-mesure)",
            desc: "Votre cocktail, élaboré selon vos goûts et l'inspiration du mixologue",
            prix: [12000],
          },
        ],
      },
      {
        titre: "Spritz",
        sous: "Bulles et fraîcheur",
        items: [
          { nom: "Aperol Spritz", desc: "Aperol, prosecco, eau pétillante", prix: [10000] },
          { nom: "St-Germain Spritz", desc: "Liqueur St-Germain, prosecco, eau pétillante", prix: [10000] },
          { nom: "Passion Spritz", desc: "Liqueur de passion, prosecco, eau pétillante", prix: [10000] },
        ],
      },
      {
        titre: "NUBI — Mocktails",
        sous: "Fraîcheur, créativité et plaisir sans alcool",
        items: [
          { nom: "Nubi Vibes", desc: "Fruit du dragon, purée de passion, jus de litchi, limonade", prix: [7000] },
          { nom: "Fresh Up", desc: "Sirop de jasmin, jus de pomme, citron vert, purée de green apple", prix: [7000] },
          { nom: "Tropical Sunset", desc: "Jus d'ananas, sirop de passion, jus de carotte", prix: [7000] },
          { nom: "Virgin Mojito", desc: "Myrtille, pomme ou mandarine, menthe fraîche, sucre de canne, eau pétillante", prix: [7000] },
        ],
      },
    ],
  },
  {
    id: "softs",
    style: "gauche",
    groupes: [
      {
        titre: "Eaux",
        items: [
          { nom: "Eau minérale plate (50 cl)", prix: [1000] },
          { nom: "Eau minérale plate (1 L)", prix: [1500] },
          { nom: "Eau gazeuse (1 L)", prix: [2000] },
        ],
      },
      {
        titre: "Softs",
        items: [
          { nom: "Coca-Cola", prix: [1500] },
          { nom: "Sprite / Youzou", prix: [1500] },
          { nom: "Eku", prix: [1500] },
          { nom: "Youki cocktail", prix: [1500] },
          { nom: "Fizzi pamplemousse", prix: [1500] },
          { nom: "Fanta", prix: [1500] },
          { nom: "Cocktail de fruits", prix: [1500] },
          { nom: "World Cola", prix: [1500] },
          { nom: "Coca-Cola Zero", prix: [2000] },
          { nom: "Red Bull", prix: [2000] },
        ],
      },
      {
        titre: "Jus frais & boissons maison",
        sous: "Préparés sur place selon la disponibilité",
        items: [
          { nom: "Jus d'ananas frais", prix: [2000] },
          { nom: "Jus d'orange pressé", prix: [2000] },
          { nom: "Jus de pastèque", prix: [2000] },
          { nom: "Bissap frais", prix: [2000] },
          { nom: "Cocktail de jus maison", desc: "Ananas-orange ou ananas-gingembre", prix: [2000] },
        ],
      },
    ],
  },
  {
    id: "bieres",
    style: "gauche",
    groupes: [
      {
        titre: "Bières et panachés",
        items: [
          { nom: "Despérados", prix: [2000] },
          { nom: "Beaufort", prix: [2000] },
          { nom: "Béninoise", prix: [2000] },
          { nom: "Chill", prix: [2000] },
          { nom: "Heineken", prix: [2500] },
          { nom: "Castel", prix: [2500] },
          { nom: "Dopel", prix: [2500] },
          { nom: "Guinness", prix: [2500] },
        ],
      },
      {
        titre: "Cafés",
        items: [
          { nom: "Espresso", prix: [3000] },
          { nom: "Latte", prix: [3500] },
          { nom: "Cappuccino", prix: [3500] },
          { nom: "Ice Latte aromatisée", prix: [4000] },
        ],
        note:
          "Déclinaisons disponibles : Vanilla Iced Latte (espresso, lait froid, sirop vanille) · Caramel Iced Latte (espresso, lait froid, sauce ou sirop caramel) · Coconut Iced Latte (espresso, lait de coco, lait classique, sirop de coco) · Mocha Iced Latte (espresso, lait froid, sauce chocolat).",
      },
    ],
  },
  {
    id: "milkshakes",
    style: "gauche",
    groupes: [
      {
        titre: "Milkshakes",
        items: [
          { nom: "Milkshake (Sweet)", desc: "Frappé de vanille, lait demi-écrémé, sirop de vanille, chantilly", prix: [6000] },
          { nom: "Milkshake (Vanilla Espresso Frappé)", desc: "Frappé de vanille, double espresso, sirop de vanille, lait", prix: [7000] },
          { nom: "Milkshake (Dark)", desc: "Frappé de chocolat, lait demi-écrémé, whisky, sirop de cookies, chantilly", prix: [7500] },
        ],
      },
      {
        titre: "Thés",
        sous: "Des thés soigneusement choisis, dont les saveurs et les marques varient au fil des saisons",
        items: [
          { nom: "Nubi Detox", desc: "Gingembre, citron, miel, épices légères. Infusion chaude purifiante et apaisante", prix: [2500] },
          { nom: "Red Ginger Fusion", desc: "Hibiscus, gingembre, citron. Acidulé, épicé et stimulant", prix: [2500] },
          { nom: "Thé Mojito", desc: "Thé vert, citron, feuilles de menthe fraîche. Mentholé et légèrement acidulé", prix: [2500] },
          { nom: "Thé à la cannelle", desc: "Thé noir, cannelle, miel. Chaud, doux et épicé", prix: [2500] },
        ],
      },
    ],
  },
  {
    id: "spiritueux",
    titre: "Spiritueux",
    entete: "Bouteille / verre 4 cl / shot 2 cl",
    style: "gauche",
    groupes: [
      {
        titre: "Gin",
        items: [
          { nom: "Gordon's Gin", prix: [25000, 2500, 1500] },
          { nom: "Sapphire Gin", prix: [50000, 5000, 3500] },
        ],
      },
      {
        titre: "Vodka",
        items: [
          { nom: "Absolut Vodka", prix: [45000, 4500, 3000] },
          { nom: "Grey Goose Vodka", prix: [70000, 7000, 4500] },
        ],
      },
      {
        titre: "Whisky / Scotch",
        items: [
          { nom: "Johnnie Walker Red Label", prix: [25000, 2500, 1500] },
          { nom: "Johnnie Walker Black Label", prix: [50000, 5000, 3000] },
          { nom: "Johnnie Walker Double Black", prix: [70000, 7000, 4500] },
          { nom: "Glenfiddich 12 ans", prix: [80000, 8000, 5000] },
          { nom: "Talisker Distillers Edition", prix: [95000, 9000, 6000] },
          { nom: "Glenfiddich 15 ans", prix: [105000, 10000, 6000] },
          { nom: "Lagavulin 16 ans", prix: [130000, 13000, 8000] },
          { nom: "Johnnie Walker 21 ans", prix: [140000, 14000, 9000] },
        ],
      },
      {
        titre: "Bourbon / Tennessee whiskey",
        items: [
          { nom: "Jack Daniel's Old No. 7", prix: [45000, 4500, 3000] },
          { nom: "Jack Daniel's Tennessee Honey", prix: [50000, 5000, 3000] },
          { nom: "Four Roses Bourbon", prix: [70000, 7000, 4500] },
          { nom: "Wild Turkey Bourbon", prix: [90000, 8500, 5500] },
        ],
      },
      {
        titre: "Rhum",
        items: [
          { nom: "Admiral Jack", prix: [15000, 1500, 1000] },
          { nom: "Bacardi Carta Blanca", prix: [30000, 3000, 2000] },
          { nom: "Captain Morgan Spiced Gold", prix: [40000, 4000, 2500] },
          { nom: "Diplomático Reserva Exclusiva", prix: [90000, 9000, 5000] },
          { nom: "Don Papa Baroko", prix: [110000, 11000, 6000] },
        ],
      },
    ],
  },
  {
    id: "spiritueux-suite",
    titre: "Spiritueux",
    entete: "Bouteille / verre 4 cl / shot 2 cl",
    style: "gauche",
    groupes: [
      {
        titre: "Tequila",
        items: [
          { nom: "Tequila Tiscaz", prix: [30000, 3000, 2000] },
          { nom: "Jose Cuervo Especial Silver", prix: [40000, 4000, 2500] },
        ],
      },
      {
        titre: "Liqueurs",
        items: [
          { nom: "Baileys Original Irish Cream", prix: [30000, 3000, 2000] },
          { nom: "Jägermeister", prix: [30000, 3000, 2000] },
          { nom: "Cointreau", prix: [30000, 3000, 2000] },
          { nom: "Disaronno Originale", prix: [40000, 4000, 2500] },
        ],
      },
      {
        titre: "Apéritifs / vins fortifiés",
        items: [
          { nom: "Martini blanc & rouge", prix: [2500] },
          { nom: "Campari", prix: [2500] },
          { nom: "Suze", prix: [2500] },
          { nom: "Martini Bianco", prix: [2500] },
          { nom: "Rhum crème", prix: [3000] },
          { nom: "Cointreau", prix: [3000] },
          { nom: "Ricard", prix: [3500] },
        ],
      },
      {
        titre: "Eaux-de-vie",
        items: [
          { nom: "Cachaça", prix: [25000, 2500, 1500] },
          { nom: "Calvados", prix: [60000, 5500, 3500] },
        ],
      },
    ],
  },
  {
    id: "vins",
    titre: "Vins",
    entete: "Bouteille 75 cl — verre 12,5 cl",
    style: "gauche",
    groupes: [
      {
        titre: "Vins rouges",
        items: [
          { nom: "Belles Vignes", prix: [15000], verre: 3000 },
          { nom: "Pinot Noir 2021 (Bourgogne)", prix: [15000] },
          { nom: "Cuvée Prestige 2022 (Château Mermoz)", prix: [24000] },
          { nom: "Mouton Cadet Bordeaux", prix: [25000] },
          { nom: "Médoc 2016 (Haut Belfort)", prix: [25000] },
          { nom: "Saint-Émilion 2020 (Château Gachon)", prix: [25000] },
          { nom: "Margaux 2013 (Marquis de Mons)", prix: [25000] },
          { nom: "Domaine de la Baume", prix: [20000] },
          { nom: "Haut-Médoc 2024 (Château Coronne Sainte-Gemme)", prix: [30000] },
          { nom: "Lalande-de-Pomerol 2023 (Château Béchereau)", prix: [40000] },
          { nom: "Saint-Estèphe 2018 (Frank Phélan)", prix: [55000] },
          { nom: "Pomerol 2013 (Château Mazeyres)", prix: [85000] },
        ],
      },
      {
        titre: "Vins blancs",
        items: [
          { nom: "Saumur (Val de Loire)", prix: [15000] },
          { nom: "Belles Vignes — blanc sec", prix: [15000], verre: 3000 },
          { nom: "Belles Vignes — blanc moelleux", prix: [15000], verre: 3000 },
          { nom: "Saint-Émilion 2020 (Réserve Mouton Cadet)", prix: [30000] },
          { nom: "Le Mouton Cadet 2022 (Baron Philippe de Rothschild)", prix: [25000] },
        ],
      },
    ],
  },
  {
    id: "roses",
    titre: "Vins",
    entete: "Bouteille 75 cl — verre 12,5 cl",
    style: "gauche",
    groupes: [
      {
        titre: "Vins rosés",
        items: [
          { nom: "DiVin Mix — rosé pêche", prix: [12000] },
          { nom: "Grain d'Amour", prix: [12000] },
          { nom: "Côtes de Provence", prix: [15000], verre: 3000 },
          { nom: "Listel « Grain de Gris »", prix: [20000], verre: 4000 },
          { nom: "Haussmann Rosé", prix: [25000] },
        ],
      },
    ],
  },
  {
    id: "champagnes",
    style: "gauche",
    groupes: [
      {
        titre: "Champagnes",
        sous: "Bouteille 75 cl",
        items: [
          { nom: "Pierre Grandet", prix: [65000] },
          { nom: "Champagne Trouillard Élexium", prix: [69000] },
          { nom: "Moët & Chandon — Brut Impérial", prix: [70000] },
          { nom: "Laurent-Perrier — Brut", prix: [85000] },
          { nom: "Veuve Clicquot — Brut (Yellow Label)", prix: [99000] },
          { nom: "Ruinart — Brut", prix: [115000] },
          { nom: "Ruinart — Rosé", prix: [125000] },
          { nom: "Ruinart — Blanc de Blancs", prix: [150000] },
          { nom: "Dom Pérignon — Vintage", prix: [225000] },
        ],
      },
      {
        titre: "Cognac",
        sous: "Bouteille 75 cl",
        items: [
          { nom: "Cognac Hennessy XO", prix: [300000] },
          { nom: "Cognac Martell XXO", prix: [800000] },
          { nom: "Cognac Hennessy VS", desc: "Bouteille / conso 4 cl / 2 cl", prix: [69000, 7500, 5000] },
          { nom: "Cognac Grand Marnier", desc: "Bouteille / conso 4 cl / 2 cl", prix: [69000, 7500, 5000] },
        ],
      },
    ],
  },
];

/* -------------------------------------------------------------------- FOOD */

const food: FeuilleDuMenu[] = [
  {
    id: "tapas",
    style: "centre",
    groupes: [
      {
        titre: "Tapas",
        sous: "Selon disponibilité",
        items: [
          { nom: "Accras de poisson", prix: [5000] },
          { nom: "Neems poulets", prix: [5000] },
          { nom: "Mozzarella sticks", prix: [5000] },
          { nom: "Tempura de crevettes", prix: [6000] },
        ],
      },
      {
        titre: "Salades",
        items: [
          { nom: "Caesar", desc: "Laitue croquante, poulet croustillant, croûtons maison, copeaux de parmesan, sauce caesar maison", prix: [8000] },
          { nom: "Tropicale", desc: "Laitue ou roquette, avocat, crevettes grillées, mangue fraîche, oignons rouges, noix de cajou", prix: [8000] },
          { nom: "Gourmande", desc: "Laitue, concombre, carottes, pommes de terre, betteraves, maïs, œuf dur, thon ou poulet", prix: [6000] },
        ],
      },
    ],
  },
  {
    id: "grillades",
    style: "centre",
    groupes: [
      {
        titre: "Grillades · Terre",
        sous: "Chaque grillade est servie avec un accompagnement",
        items: [
          { nom: "Chachenga de bœuf", desc: "Bœuf tendre braisé aux épices soya", prix: [6500] },
          { nom: "Chachenga de mouton", desc: "Brochettes de mouton épicées, grillées à la braise", prix: [8000] },
          { nom: "Brochettes de Wangashi", desc: "Fromage local légèrement fumé et grillé", prix: [5000] },
          { nom: "Brochettes de bœuf", desc: "Bœuf tendre cuit à la flamme", prix: [6500] },
          { nom: "Ailes de poulet marinées", desc: "Marinées et légèrement épicées", prix: [7000] },
          { nom: "Poulet braisé", desc: "Lentement grillé, délicatement assaisonné", prix: ["Demi 7.500", "Entier 13.500"] },
        ],
      },
      {
        titre: "Grillades · Mer",
        items: [
          { nom: "Poisson braisé", desc: "Bar, carpe rouge ou carpe grise selon disponibilité (selon le poids)", prix: ["8.000 – 12.000"] },
          { nom: "Brochettes de poisson", desc: "Grillées à la perfection, délicatement assaisonnées", prix: [8500] },
          { nom: "Gambas façon Nubi", desc: "Gambas fraîches grillées, parfumées aux épices maison", prix: [12000] },
          { nom: "Calamars à l'ail et au persil", desc: "Calamars sautés, relevés d'ail frais et de persil", prix: [9000] },
        ],
      },
    ],
  },
  {
    id: "accompagnements",
    style: "centre",
    groupes: [
      {
        titre: "Accompagnements",
        items: [
          { nom: "Frites maison", desc: "Nature ou paprika", prix: [2000] },
          { nom: "Frites de patates douces", prix: [2000] },
          { nom: "Frites d'ignames", prix: [2000] },
          { nom: "Bananes plantain frites", prix: [2000] },
          { nom: "Riz blanc", prix: [2000] },
          { nom: "Pommes sautées", prix: [2000] },
          { nom: "Légumes sautés", prix: [2000] },
          { nom: "Attiéké", prix: [2000] },
          { nom: "Salade verte", prix: [2000] },
        ],
        note: "Chaque accompagnement donne droit à une sauce.",
      },
      {
        titre: "Burgers",
        sous: "Frites incluses",
        items: [
          { nom: "Cheeseburger", desc: "Pain brioché, steak, cheddar, laitue, tomates fraîches, sauce spéciale", prix: [6500] },
          { nom: "Chicken Classic", desc: "Pain brioché, steak de poulet pané, cheddar, coleslaw, oignons confits, sauce aigre-douce", prix: [6500] },
          { nom: "Chicken Kebab", desc: "Pain brioché, poulet effiloché, cheddar, laitue, tomate fraîche et sauce fumée", prix: [7000] },
          { nom: "Nubi Signature", desc: "Pain brioché, double steak smash, œuf au plat, sauce fromagère, emmental, mozzarella, laitue et oignons caramélisés au miel", prix: [8500] },
        ],
      },
      {
        titre: "Menu enfants",
        sous: "Moins de 12 ans",
        items: [
          { nom: "Poulet pané et frites", prix: [4500] },
          { nom: "Burger et frites", prix: [4500] },
        ],
      },
    ],
  },
  {
    id: "plateaux",
    style: "centre",
    groupes: [
      {
        titre: "Plateaux",
        items: [
          {
            nom: "Nubi Crispy & Grill",
            desc: "3 à 4 personnes · 2 tapas au choix, 2 grillades terre au choix, 2 accompagnements, sauces spéciales incluses",
            prix: [26000],
          },
          {
            nom: "Nubi Seafood",
            desc: "3 à 4 personnes · 2 tapas au choix, 2 grillades mer au choix (hors poisson braisé), 2 accompagnements, sauces spéciales incluses",
            prix: [35000],
          },
          {
            nom: "Mixte",
            desc: "5 à 6 personnes · 2 tapas au choix, 2 grillades mer au choix (hors poisson braisé), 2 grillades terre au choix, 4 accompagnements, sauces spéciales incluses",
            prix: [45000],
          },
          {
            nom: "Royal Nubi",
            desc: "Assortiment généreux de grillades et d'accompagnements, selon l'inspiration du chef",
            prix: [80000],
            note: "Plateau disponible uniquement sur commande (24 h à l'avance)",
          },
        ],
      },
    ],
  },
  {
    id: "pizzas",
    style: "centre",
    groupes: [
      {
        titre: "Pizzas",
        items: [
          { nom: "Margherita", desc: "Sauce tomate, mozzarella, origan", prix: [6500] },
          { nom: "Reine", desc: "Sauce tomate, fromage, jambon, champignons", prix: [7500] },
          { nom: "Tonno", desc: "Sauce tomate, fromage, thon, oignons", prix: [7500] },
          { nom: "Chicken", desc: "Sauce tomate, fromage, poulet mariné, oignons", prix: [8000] },
          { nom: "4 Fromages", desc: "Sauce tomate, mozzarella, emmental, roquefort, chèvre", prix: [8000] },
          { nom: "Pepperoni", desc: "Sauce tomate, fromage, pepperoni", prix: [8000] },
          { nom: "Texane", desc: "Sauce tomate, fromage, bœuf épicé, poulet, oignons, poivrons", prix: [8500] },
          { nom: "Carnivore", desc: "Sauce tomate, mozzarella, viande hachée, poulet, merguez, champignons, oignons, piments verts", prix: [10000] },
        ],
      },
      {
        titre: "Desserts",
        items: [
          { nom: "Crêpes", desc: "Beurre sucre, chocolat", prix: [1500] },
          { nom: "Supplément", desc: "Chantilly ou glace", prix: [1000] },
          { nom: "Milkshake Sweet", desc: "Frappé de vanille, lait demi-écrémé, sirop de vanille, chantilly", prix: [6000] },
          { nom: "Milkshake Dark", desc: "Frappé de chocolat, lait demi-écrémé, sirop de cookies, whisky, chantilly", prix: [7500] },
          { nom: "Supplément", desc: "Coulis", prix: [500] },
        ],
      },
    ],
  },
];

export const MENU_COMPLET: RubriqueDuMenu[] = [
  { id: "food", titre: "Menu food", feuilles: food },
  { id: "drinks", titre: "Menu drinks", feuilles: drinks },
];

const formatNombre = new Intl.NumberFormat("de-DE");

/* « 8.000 » — la graphie de la carte papier, point des milliers. */
export function formatPrixDuMenu(plat: PlatDuMenu): string {
  const parts = (plat.prix ?? []).map((valeur) =>
    typeof valeur === "number" ? formatNombre.format(valeur) : valeur,
  );
  const base = parts.join(" / ");
  return plat.verre ? `${base} (verre ${formatNombre.format(plat.verre)})` : base;
}
