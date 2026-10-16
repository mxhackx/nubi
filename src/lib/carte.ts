/* =========================================================
   NUBI — LA CARTE COMPLÈTE

   Reprise du catalogue de nubi_murex (src/lib/nubi/carte.ts) : les
   produits réellement servis, avec leur fiche bar/cuisine. Deux
   sections, chacune groupée par famille.

   Aucun prix : comme dans la source, personne ne les a communiqués,
   et la carte imprimée remise en salle fait foi. Le site n'invente
   donc pas une grille tarifaire — il liste ce qu'il y a à commander.
========================================================= */

export type CarteItem = {
  slug: string;
  name: string;
  /** Une ligne, celle qu'on lit sans s'arrêter. */
  description: string;
  /** Deux ou trois phrases, dévoilées à la demande. */
  details?: string;
  ingredients?: string[];
  preparation?: string;
  note?: string;
  image: string;
  alt: string;
};

export type CarteFamily = {
  label: string;
  items: CarteItem[];
};

/** Une carte de bar : la fiche et sa famille de service. */
type Fiche = CarteItem & { family: string };

export type CarteSection = {
  slug: string;
  title: string;
  subtitle: string;
  intro: string;
  image: string;
  alt: string;
  families: CarteFamily[];
};

const img = (slug: string) => `/images/${slug}.webp`;

/* ---------------------------------------------------------
   01 — COCKTAILS
--------------------------------------------------------- */

const cocktails: Fiche[] = [
  {
    slug: "dragon-kiss",
    name: "Dragon Kiss",
    description: "Fruits rouges et coco, mousse légère sur fond de gin.",
    details:
      "Notre cocktail le plus photographié. Le gin rencontre les fruits rouges, la coco vient adoucir l’ensemble et une mousse aérienne pose le parfum dès le premier nez.",
    image: img("cocktail-dragon-kiss"),
    alt: "Cocktail Dragon Kiss",
    family: "Signatures",
    ingredients: ["Gin", "Sirop de fruits rouges", "Lait de coco", "Citron vert", "Blanc d’œuf"],
    preparation:
      "Shaken long avec glace pilée, double passée pour garder la mousse, servi dans un verre coupé très froid.",
    note: "Peut être préparé sans blanc d’œuf sur demande.",
  },
  {
    slug: "nubi-vibes",
    name: "Nubi Vibes",
    description: "Le cocktail maison, pensé pour l’apéritif de la terrasse.",
    details:
      "La signature de la maison. Un équilibre entre agrumes et épices douces, buvable, pensé pour accompagner la fin de journée sur la terrasse.",
    image: img("cocktail-nubi-vibes"),
    alt: "Cocktail Nubi Vibes",
    family: "Signatures",
    ingredients: ["Rhum ambré", "Ananas", "Gingembre", "Citron vert", "Sirop de canne"],
    preparation:
      "Construit au shaker puis versé sur glace entière, terminé d’une fine coupe de gingembre.",
  },
  {
    slug: "tentation",
    name: "Tentation",
    description: "Vanille et agrumes, une longueur douce et épicée.",
    details:
      "Un cocktail de fin de soirée. La vanille porte l’ensemble, les agrumes relèvent, et une pointe d’épice laisse une longueur chaude en bouche.",
    image: img("cocktail-tentation"),
    alt: "Cocktail Tentation",
    family: "Signatures",
    ingredients: ["Vodka", "Vanille bourbon", "Orange", "Cannelle", "Jus de passion"],
    preparation: "Shaken puis servi sur glace cubique, finit d’un zeste d’orange pressé.",
  },
  {
    slug: "passion-royale",
    name: "Passion Royale",
    description: "Fruit de la passion et champagne, bulles fines.",
    details:
      "Le verre de célébration. Le fruit de la passion apporte l’acidité, le champagne la tension et les bulles maintiennent le cocktail léger du début à la fin.",
    image: img("cocktail-passion-royale"),
    alt: "Cocktail Passion Royale",
    family: "Signatures",
    ingredients: ["Champagne", "Purée de passion", "Citron vert", "Sucre de canne"],
    preparation:
      "Construit directement dans le flûte, remué délicatement pour préserver les bulles.",
  },
  {
    slug: "strawberry-sunset",
    name: "Strawberry Sunset",
    description: "Fraise, bulles et citron vert, dégradé rouge.",
    image: img("cocktail-strawberry-sunset"),
    alt: "Cocktail Strawberry Sunset",
    family: "Signatures",
    ingredients: ["Vodka fraise", "Bulles", "Citron vert", "Purée de fraise"],
    preparation: "Versé doucement pour garder le dégradé, servi sans paille.",
  },
  {
    slug: "pornstar-martini",
    name: "Pornstar Martini",
    description: "Vanille, passion et prosecco servi à part.",
    details:
      "Un classique de bar servi comme il doit l’être : le prosecco bien frais est présenté séparément, versé au moment de la première gorgée.",
    image: img("cocktail-pornstar-martini"),
    alt: "Cocktail Pornstar Martini",
    family: "Classiques",
    ingredients: ["Vodka vanille", "Passion", "Lime", "Sirop de sucre", "Prosecco"],
    preparation:
      "Shaken et passé au chinois fin, servi en coupelle avec un demi fruit de la passion brûlé.",
  },
  {
    slug: "margarita",
    name: "Margarita",
    description: "Tequila, citron vert et sel, taillée serrée.",
    image: img("cocktail-margarita"),
    alt: "Cocktail Margarita",
    family: "Classiques",
    ingredients: ["Tequila blanco", "Cointreau", "Citron vert", "Sel marin"],
    preparation: "Shaken fort, bord salé sur moitié du verre, servi sur glace pilée.",
  },
  {
    slug: "bourbon-sour-vanille",
    name: "Bourbon Sour Vanille",
    description: "Bourbon, citron et vanille, texture soyeuse.",
    image: img("cocktail-bourbon-sour-vanille"),
    alt: "Cocktail Bourbon Sour Vanille",
    family: "Classiques",
    ingredients: ["Bourbon", "Citron jaune", "Sirop de vanille", "Blanc d’œuf", "Angostura"],
    preparation:
      "Dry shake sans glace pour la mousse, puis shaken glacé et passé, deux traits d’Angostura.",
  },
  {
    slug: "long-island-ice-tea",
    name: "Long Island Ice Tea",
    description: "Les cinq spiritueux, citron vert et cola.",
    image: img("cocktail-long-island-ice-tea"),
    alt: "Long Island Ice Tea",
    family: "Classiques",
    ingredients: ["Vodka", "Gin", "Rhum", "Tequila", "Cointreau", "Citron vert", "Cola"],
    preparation: "Construit au highball, remué une fois pour ne pas casser les bulles.",
    note: "À partager ou à consommer avec modération : c’est le plus fort de la carte.",
  },
  {
    slug: "aperol-spritz",
    name: "Aperol Spritz",
    description: "Aperol, prosecco et orange, l’apéritif de la terrasse.",
    image: img("cocktail-aperol-spritz"),
    alt: "Aperol Spritz",
    family: "Spritz",
    ingredients: ["Aperol", "Prosecco", "Soda", "Orange"],
    preparation: "Versé sur glace, proportion 3-2-1, terminé d’une demi-rondelle d’orange.",
  },
  {
    slug: "passion-spritz",
    name: "Passion Spritz",
    description: "Passion et bulles, menthe fraîche.",
    image: img("cocktail-passion-spritz"),
    alt: "Passion Spritz",
    family: "Spritz",
    ingredients: ["Vin pétillant", "Passion", "Soda", "Menthe fraîche"],
    preparation: "Construit au verre, menthe légèrement pressée au fond.",
  },
  {
    slug: "st-germain-spritz",
    name: "St-Germain Spritz",
    description: "Fleur de sureau, agrumes et bulles sèches.",
    image: img("cocktail-st-germain-spritz"),
    alt: "St-Germain Spritz",
    family: "Spritz",
    ingredients: ["St-Germain", "Citron", "Prosecco", "Soda"],
    preparation: "Shaken pour le citron, allongé aux bulles au moment de servir.",
  },
  {
    slug: "mojito-kiwi",
    name: "Mojito Kiwi",
    description: "Rhum, kiwi frais et menthe foulée.",
    image: img("cocktail-mojito-kiwi"),
    alt: "Mojito Kiwi",
    family: "Mojitos",
    ingredients: ["Rhum blanc", "Kiwi", "Menthe", "Citron vert", "Sucre de canne", "Soda"],
    preparation:
      "Menthe foulée légèrement pour éviter l’amertume, kiwi écrasé au fond du highball.",
  },
  {
    slug: "mojito-myrtille",
    name: "Mojito Myrtille",
    description: "Rhum, myrtilles et menthe fraîche.",
    image: img("cocktail-mojito-myrtille"),
    alt: "Mojito Myrtille",
    family: "Mojitos",
    ingredients: ["Rhum blanc", "Myrtilles", "Menthe", "Citron vert", "Sucre de canne", "Soda"],
    preparation: "Myrtilles pressées, remontage au soda et glace pilée.",
  },
  {
    slug: "mojito-passion",
    name: "Mojito Passion",
    description: "Rhum, fruit de la passion et menthe.",
    image: img("cocktail-mojito-passion"),
    alt: "Mojito Passion",
    family: "Mojitos",
    ingredients: ["Rhum blanc", "Passion", "Menthe", "Citron vert", "Sucre de canne", "Soda"],
    preparation: "Construit au verre, graines de passion conservées pour le visuel.",
  },
  {
    slug: "mojito-pitaya",
    name: "Mojito Pitaya",
    description: "Rhum, pitaya rose et menthe fraîche.",
    image: img("cocktail-mojito-pitaya"),
    alt: "Mojito Pitaya",
    family: "Mojitos",
    ingredients: ["Rhum blanc", "Pitaya", "Menthe", "Citron vert", "Sucre de canne", "Soda"],
    preparation: "Pitaya mixé puis passé, remonté au soda sur glace pilée.",
    note: "Sa couleur rose vient uniquement du fruit.",
  },
  {
    slug: "fresh-up",
    name: "Fresh Up",
    description: "Agrumes, menthe et concombre, sans alcool.",
    details:
      "Notre référence sans alcool. Concombre et agrumes pressés à la minute, menthe fraîche et une pointe de citron vert : le même rituel qu’un cocktail, sans alcool.",
    image: img("cocktail-fresh-up"),
    alt: "Cocktail sans alcool Fresh Up",
    family: "Sans alcool",
    ingredients: ["Concombre", "Citron", "Orange", "Menthe", "Soda"],
    preparation: "Muddled au shaker, passé, remonté au soda.",
    note: "Également disponible en carafe à partager pour la table.",
  },
];

/* ---------------------------------------------------------
   02 — LA TABLE
--------------------------------------------------------- */

const plats: Fiche[] = [
  {
    slug: "poisson-braise",
    name: "Poisson braisé",
    description: "Poisson braisé à la maison, sauce et riz de la journée.",
    details:
      "Le plat de la maison. Le poisson est braisé au feu de bois puis nappé d’une sauce tomate pimentée préparée chaque matin. Servi avec riz ou attiéké.",
    image: img("plat-poisson-braise"),
    alt: "Poisson braisé",
    family: "Braisés",
    ingredients: ["Poisson du jour", "Tomate", "Oignon", "Piment", "Riz ou attiéké"],
    preparation:
      "Braisé lentement au feu de bois, sauce réduite à part, dressé avec son accompagnement.",
    note: "L’espèce de poisson change selon l’arrivage du marché de Fidjrossè.",
  },
  {
    slug: "calamars-ail-persil",
    name: "Calamars à l’ail et au persil",
    description: "Calamars sautés, ail confit, persil et citron.",
    image: img("plat-calamars-ail-persil"),
    alt: "Calamars à l’ail et au persil",
    family: "Fruits de mer",
    ingredients: ["Calamars", "Ail", "Persil plat", "Citron", "Huile d’olive"],
    preparation: "Sautés très à feu vif pour rester tendres, finis à l’huile d’olive et au citron.",
    note: "Cuisson minute : ils n’attendent pas.",
  },
  {
    slug: "fruits-de-mer-deux-sauces",
    name: "Fruits de mer, deux sauces",
    description: "Gambas et calamars, sauce cocktail et sauce piment.",
    image: img("plat-fruits-mer-deux-sauces"),
    alt: "Fruits de mer deux sauces",
    family: "Fruits de mer",
    ingredients: ["Gambas", "Calamars", "Sauce cocktail", "Sauce piment"],
    preparation: "Grillés séparément pour préserver chaque texture, présentés sur glace.",
  },
  {
    slug: "plateau-fruits-de-mer",
    name: "Plateau à partager",
    description: "Gambas, calamars et crevettes pour la table.",
    image: img("plateau-fruits-mer-partage"),
    alt: "Plateau de fruits de mer à partager",
    family: "Fruits de mer",
    ingredients: ["Gambas", "Calamars", "Crevettes", "Citron", "Sauces maison"],
    preparation: "Dressé sur glace, à commander pour deux personnes et plus.",
    note: "Compter une vingtaine de minutes pour le dressage.",
  },
  {
    slug: "neems-poulets",
    name: "Neems poulets",
    description: "Roulés croustillants au poulet, sauce piment doux.",
    image: img("plat-neems-poulets"),
    alt: "Neems au poulet",
    family: "À partager",
    ingredients: ["Poulet", "Nems", "Légumes croquants", "Sauce piment douce"],
    preparation: "Roulés à la commande puis frits, servis avec leur sauce et une salade de légumes.",
  },
  {
    slug: "ailes-poulet",
    name: "Ailes de poulet",
    description: "Laquées, sésame et citron vert.",
    image: img("plat-ailes-poulet"),
    alt: "Ailes de poulet laquées",
    family: "À partager",
    ingredients: ["Ailes de poulet", "Miel", "Sauce soja", "Sésame", "Citron vert"],
    preparation: "Cuites puis laquées dans une poêle très chaude, grain de sésame au dernier moment.",
  },
  {
    slug: "poulet-grille-sauces",
    name: "Poulet grillé & sauces",
    description: "Marinade NUBI, sauces au choix.",
    image: img("plat-poulet-grille-sauces"),
    alt: "Poulet grillé et sauces",
    family: "Grillades",
    ingredients: ["Poulet mariné", "Piment", "Gingembre", "Ail", "Sauces maison"],
    preparation:
      "Mariné la veille puis grillé au feu de bois, arrosé de sa marinade en cours de cuisson.",
  },
  {
    slug: "brochettes-sauces",
    name: "Brochettes & sauces",
    description: "Viande marinée, oignons grillés.",
    image: img("plat-brochettes-sauces"),
    alt: "Brochettes et sauces",
    family: "Grillades",
    ingredients: ["Bœuf", "Oignons", "Marinade maison", "Sauces"],
    preparation: "Enfilées à la commande et grillées sur braise.",
  },
  {
    slug: "burger-nubi-frites",
    name: "Burger NUBI & frites",
    description: "Steak haché, cheddar et sauce maison.",
    image: img("plat-burger-frites"),
    alt: "Burger NUBI et frites",
    family: "Grillades",
    ingredients: ["Brioche", "Steak haché", "Cheddar", "Salade", "Sauce maison", "Frites"],
    preparation: "Steak saisi à la commande, frites fraîches coupées et cuites deux fois.",
  },
  {
    slug: "pizza-reine",
    name: "Pizza Reine",
    description: "Tomate, mozzarella, champignons et poulet.",
    image: img("plat-pizza-reine"),
    alt: "Pizza Reine",
    family: "Pizzas",
    ingredients: ["Pâte fermentée 24 h", "Tomate", "Mozzarella", "Champignons", "Poulet"],
    preparation: "Cuite au four à pierre, servie découpée au centre de la table.",
    note: "Le week-end, elle se commande sur la terrasse pendant les matchs.",
  },
  {
    slug: "pizza-garnie",
    name: "Pizza garnie",
    description: "Garniture généreuse sur pâte fine.",
    image: img("plat-pizza-garnie"),
    alt: "Pizza garnie",
    family: "Pizzas",
    ingredients: ["Pâte fermentée 24 h", "Tomate", "Fromages", "Garnitures du moment"],
    preparation: "Cuite au four à pierre.",
  },
  {
    slug: "bowl-riz-poke",
    name: "Bowl riz & poke",
    description: "Riz vinaigré, légumes croquants et sauce sésame.",
    image: img("plat-bowl-riz-poke"),
    alt: "Bowl riz et poke",
    family: "Bowls",
    ingredients: ["Riz vinaigré", "Légumes croquants", "Sésame", "Sauce soja"],
    preparation: "Monté à la commande, riz tiède au fond du bowl.",
  },
  {
    slug: "bowl-legumes",
    name: "Bowl végétaux",
    description: "Légumes de saison, graines et huile verte.",
    image: img("plat-bowl-legumes"),
    alt: "Bowl végétaux",
    family: "Bowls",
    ingredients: ["Légumes de saison", "Graines torréfiées", "Herbes", "Huile d’olive"],
    preparation: "Légumes travaillés crus et cuits pour garder les textures.",
    note: "Sans viande ni poisson.",
  },
];

/* La famille vit sur la fiche, pas dans un tableau d'ordre : grouper ici
   conserve l'ordre de première apparition, donc celui du service. */
function parFamille(items: Fiche[]): CarteFamily[] {
  const familles = new Map<string, CarteItem[]>();

  for (const { family, ...item } of items) {
    const groupe = familles.get(family);
    if (groupe) groupe.push(item);
    else familles.set(family, [item]);
  }

  return Array.from(familles, ([label, groupe]) => ({ label, items: groupe }));
}

export const CARTE: CarteSection[] = [
  {
    slug: "cocktails",
    title: "Cocktails",
    subtitle: "Signatures, spritz & mojitos",
    intro:
      "Des recettes préparées à la commande par notre bar, de l’apéritif sur la terrasse jusqu’à la fermeture de la nuit.",
    image: img("bar-cocktails-neon"),
    alt: "Cocktails alignés au comptoir",
    families: parFamille(cocktails),
  },
  {
    slug: "la-table",
    title: "Restaurant gastronomique · bientôt",
    subtitle: "Braisés, grillades & à partager",
    intro:
      "Une cuisine généreuse qui se commande à partager : braisés au feu de bois, grillades, pizzas et fruits de mer.",
    image: img("evenement-grande-table"),
    alt: "Grande table dressée au NUBI",
    families: parFamille(plats),
  },
];

/* L'entrée en matière de la page : quatre fiches, deux du bar, deux de la
   cuisine. Les slugs sont la seule clé — l'ordre du catalogue ne décide pas. */
export const ICONIQUES = [
  "cocktails/dragon-kiss",
  "cocktails/bourbon-sour-vanille",
  "la-table/poisson-braise",
  "la-table/calamars-ail-persil",
] as const;

export function findItem(key: string) {
  const [sectionSlug, itemSlug] = key.split("/");
  const section = CARTE.find((s) => s.slug === sectionSlug);
  return section?.families.flatMap((f) => f.items).find((i) => i.slug === itemSlug);
}

export const COUNTS = {
  cocktails: CARTE[0].families.reduce((n, f) => n + f.items.length, 0),
  table: CARTE[1].families.reduce((n, f) => n + f.items.length, 0),
};

/* ---------------------------------------------------------
   OÙ MÈNE CHAQUE FICHE

   La section d'une fiche est une donnée du catalogue, pas une devinette
   d'URL : `/carte/cocktails/dragon-kiss` n'existe que parce que le
   dragon-kiss est rangé là. Cette table est donc établie une fois en
   parcourant CARTE, par identité et jamais par position — n'importe
   quelle grille (les incontournables, une page de catégorie, l'accueil)
   y retrouve le chemin de la fiche et sa famille de service.
--------------------------------------------------------- */

const FICHE: Record<string, { chemin: string; famille: string; section: string }> = {};

for (const section of CARTE) {
  for (const famille of section.families) {
    for (const item of famille.items) {
      FICHE[item.slug] = {
        chemin: `/carte/${section.slug}/${item.slug}`,
        famille: famille.label,
        section: section.slug,
      };
    }
  }
}

/** Le chemin complet d'une fiche ; à défaut, la page de la carte. */
export function cheminFiche(slug: string) {
  return FICHE[slug]?.chemin ?? "/carte";
}

/** La famille de service d'une fiche, telle qu'elle est notée au comptoir. */
export function familleFiche(slug: string) {
  return FICHE[slug]?.famille ?? "La carte";
}

/* La carte complète ne vit pas sur ce site : elle est sur celui du bar. Une
   seule adresse dans le dépôt, pour ne pas avoir à la reprendre à chaque
   endroit où elle se montre. */
export const CARTE_COMPLETE = "https://nubibar.com";
