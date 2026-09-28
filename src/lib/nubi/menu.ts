import { NUBI_IMAGES } from "./images";

/* =========================================================
   NUBI — LA CARTE

   Les produits listés sont ceux réellement servis au NUBI (les
   cartes photos de public/images portent leurs noms). Le format
   reprend le modèle Prisma MenuSection / MenuItem :

     MenuSection  ->  slug · title · subtitle · number · intro · image
     MenuItem     ->  slug · name · description · details · price · currency
                       · ingredients · preparation · note

   `price` est en XOF et laissé vide ici : personne ne nous l'a
   communiqué, et formatPrice() masque la ligne tant qu'elle n'est
   pas renseignée (admin ou seed).
========================================================= */

export type MenuItem = {
  slug: string;
  name: string;
  description: string;
  details?: string;
  price?: number;
  currency: string;
  image: string;
  /* Renseignés depuis la section : /carte/[category]/[slug]. */
  sectionSlug: string;
  category: string;
  categoryLabel: string;
  ingredients?: string[];
  preparation?: string;
  note?: string;
};

type DraftItem = Omit<MenuItem, "sectionSlug" | "category">;

export type MenuSection = {
  slug: string;
  title: string;
  subtitle: string;
  number: string;
  intro: string;
  image: string;
  items: MenuItem[];
};

export function formatPrice(item: MenuItem) {
  if (typeof item.price !== "number") {
    return null;
  }

  return `${item.price.toLocaleString("fr-FR")} ${
    item.currency === "XOF" ? "FCFA" : item.currency
  }`;
}

const cocktails: DraftItem[] = [
  {
    slug: "dragon-kiss",
    name: "Dragon Kiss",
    description: "Fruits rouges et coco, mousse légère sur fond de gin.",
    details:
      "Notre cocktail le plus photographié. Le gin rencontre les fruits rouges, la coco vient adoucir l'ensemble et une mousse aérienne pose le parfum dès le premier nez.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.dragonKiss,
    categoryLabel: "Le bar · Signatures",
    ingredients: ["Gin", "Sirop de fruits rouges", "Lait de coco", "Citron vert", "Blanc d'œuf"],
    preparation:
      "Shaken long avec glace pilée, double passée pour garder la mousse, servi dans un verre coupé très froid.",
    note: "Peut être préparé sans blanc d'œuf sur demande.",
  },
  {
    slug: "nubi-vibes",
    name: "Nubi Vibes",
    description: "Le cocktail maison, pensé pour l'apéritif de la terrasse.",
    details:
      "La signature de la maison. Un équilibre entre agrumes et épices douces, buvable, pensé pour accompagner la fin de journée sur la terrasse.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.nubiVibes,
    categoryLabel: "Le bar · Signatures",
    ingredients: ["Rhum ambré", "Ananas", "Gingembre", "Citron vert", "Sirop de canne"],
    preparation:
      "Construit au shaker puis versé sur glace entière, terminé d'une fine coupe de gingembre.",
  },
  {
    slug: "tentation",
    name: "Tentation",
    description: "Vanille et agrumes, une longueur douce et épicée.",
    details:
      "Un cocktail de fin de soirée. La vanille porte l'ensemble, les agrumes relèvent, et une pointe d'épice laisse une longueur chaude en bouche.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.tentation,
    categoryLabel: "Le bar · Signatures",
    ingredients: ["Vodka", "Vanille bourbon", "Orange", "Cannelle", "Jus de passion"],
    preparation: "Shaken puis servi sur glace cubique, finit d'un zeste d'orange pressé.",
  },
  {
    slug: "passion-royale",
    name: "Passion Royale",
    description: "Fruit de la passion et champagne, bulles fines.",
    details:
      "Le verre de célébration. Le fruit de la passion apporte l'acidité, le champagne la tension et les bulles maintiennent le cocktail léger du début à la fin.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.passionRoyale,
    categoryLabel: "Le bar · Signatures",
    ingredients: ["Champagne", "Purée de passion", "Citron vert", "Sucre de canne"],
    preparation: "Construit directement dans le flûte, remué délicatement pour préserver les bulles.",
  },
  {
    slug: "aperol-spritz",
    name: "Aperol Spritz",
    description: "Aperol, prosecco et orange, l'apéritif de la terrasse.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.aperolSpritz,
    categoryLabel: "Le bar · Spritz",
    ingredients: ["Aperol", "Prosecco", "Soda", "Orange"],
    preparation: "Versé sur glace, proportion 3-2-1, terminé d'une demi-rondelle d'orange.",
  },
  {
    slug: "passion-spritz",
    name: "Passion Spritz",
    description: "Passion et bulles, menthe fraîche.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.passionSpritz,
    categoryLabel: "Le bar · Spritz",
    ingredients: ["Vin pétillant", "Passion", "Soda", "Menthe fraîche"],
    preparation: "Construit au verre, menthe légèrement pressée au fond.",
  },
  {
    slug: "st-germain-spritz",
    name: "St-Germain Spritz",
    description: "Fleur de sureau, agrumes et bulles sèches.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.stGermainSpritz,
    categoryLabel: "Le bar · Spritz",
    ingredients: ["St-Germain", "Citron", "Prosecco", "Soda"],
    preparation: "Shaken pour le citron, allongé aux bulles au moment de servir.",
  },
  {
    slug: "pornstar-martini",
    name: "Pornstar Martini",
    description: "Vanille, passion et prosecco servi à part.",
    details:
      "Un classique de bar servi comme il doit l'être : le prosecco bien frais est présenté séparément, versé au moment de la première gorgée.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.pornstarMartini,
    categoryLabel: "Le bar · Signatures",
    ingredients: ["Vodka vanille", "Passion", "Lime", "Sirop de sucre", "Prosecco"],
    preparation: "Shaken et passé au chinois fin, servi en coupelle avec un demi fruit de la passion brûlé.",
  },
  {
    slug: "margarita",
    name: "Margarita",
    description: "Tequila, citron vert et sel, taillée serrée.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.margarita,
    categoryLabel: "Le bar · Classiques",
    ingredients: ["Tequila blanco", "Cointreau", "Citron vert", "Sel marin"],
    preparation: "Shaken fort, bord salé sur moitié du verre, servi sur glace pilée.",
  },
  {
    slug: "mojito-kiwi",
    name: "Mojito Kiwi",
    description: "Rhum, kiwi frais et menthe foulée.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.mojitoKiwi,
    categoryLabel: "Le bar · Mojitos",
    ingredients: ["Rhum blanc", "Kiwi", "Menthe", "Citron vert", "Sucre de canne", "Soda"],
    preparation: "Menthe foulée légèrement pour éviter l'amertume, kiwi écrasé au fond du highball.",
  },
  {
    slug: "mojito-myrtille",
    name: "Mojito Myrtille",
    description: "Rhum, myrtilles et menthe fraîche.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.mojitoMyrtille,
    categoryLabel: "Le bar · Mojitos",
    ingredients: ["Rhum blanc", "Myrtilles", "Menthe", "Citron vert", "Sucre de canne", "Soda"],
    preparation: "Myrtilles pressées, remontage au soda et glace pilée.",
  },
  {
    slug: "mojito-passion",
    name: "Mojito Passion",
    description: "Rhum, fruit de la passion et menthe.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.mojitoPassion,
    categoryLabel: "Le bar · Mojitos",
    ingredients: ["Rhum blanc", "Passion", "Menthe", "Citron vert", "Sucre de canne", "Soda"],
    preparation: "Construit au verre, graines de passion conservées pour le visuel.",
  },
  {
    slug: "mojito-pitaya",
    name: "Mojito Pitaya",
    description: "Rhum, pitaya rose et menthe fraîche.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.mojitoPitaya,
    categoryLabel: "Le bar · Mojitos",
    ingredients: ["Rhum blanc", "Pitaya", "Menthe", "Citron vert", "Sucre de canne", "Soda"],
    preparation: "Pitaya mixé puis passé, remonté au soda sur glace pilée.",
    note: "Sa couleur rose vient uniquement du fruit.",
  },
  {
    slug: "bourbon-sour-vanille",
    name: "Bourbon Sour Vanille",
    description: "Bourbon, citron et vanille, texture soyeuse.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.bourbonSourVanille,
    categoryLabel: "Le bar · Classiques",
    ingredients: ["Bourbon", "Citron jaune", "Sirop de vanille", "Blanc d'œuf", "Angostura"],
    preparation: "Dry shake sans glace pour la mousse, puis shaken glacé et passé, deux traits d'Angostura.",
  },
  {
    slug: "long-island-ice-tea",
    name: "Long Island Ice Tea",
    description: "Les cinq spiritueux, citron vert et cola.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.longIslandIceTea,
    categoryLabel: "Le bar · Classiques",
    ingredients: ["Vodka", "Gin", "Rhum", "Tequila", "Cointreau", "Citron vert", "Cola"],
    preparation: "Construit au highball, remué une fois pour ne pas casser les bulles.",
    note: "À partager ou à consommer avec modération : c'est le plus fort de la carte.",
  },
  {
    slug: "strawberry-sunset",
    name: "Strawberry Sunset",
    description: "Fraise, bulles et citron vert, dégradé rouge.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.strawberrySunset,
    categoryLabel: "Le bar · Signatures",
    ingredients: ["Vodka fraise", "Bulles", "Citron vert", "Purée de fraise"],
    preparation: "Versé doucement pour garder le dégradé, servi sans paille.",
  },
  {
    slug: "fresh-up",
    name: "Fresh Up",
    description: "Agrumes, menthe et concombre, sans alcool.",
    details:
      "Notre référence sans alcool. Concombre et agrumes pressés à la minute, menthe fraîche et une pointe de citron vert : le même rituel qu'un cocktail, sans alcool.",
    currency: "XOF",
    image: NUBI_IMAGES.cocktails.freshUp,
    categoryLabel: "Le bar · Sans alcool",
    ingredients: ["Concombre", "Citron", "Orange", "Menthe", "Soda"],
    preparation: "Muddled au shaker, passé, remonté au soda.",
    note: "Également disponible en carafe à partager pour la table.",
  },
];

const dishes: DraftItem[] = [
  {
    slug: "poisson-braise",
    name: "Poisson braisé",
    description: "Poisson braisé à la maison, sauce et riz de la journée.",
    details:
      "Le plat de la maison. Le poisson est braisé au feu de bois puis nappé d'une sauce tomate pimentée préparée chaque matin. Servi avec riz ou attiéké.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.poissonBraise,
    categoryLabel: "La table · Braisés",
    ingredients: ["Poisson du jour", "Tomate", "Oignon", "Piment", "Riz ou attiéké"],
    preparation:
      "Braisé lentement au feu de bois, sauce réduite à part, dressé avec son accompagnement.",
    note: "L'espèce de poisson change selon l'arrivage du marché de Fidjrossè.",
  },
  {
    slug: "calamars-ail-persil",
    name: "Calamars à l'ail et au persil",
    description: "Calamars sautés, ail confit, persil et citron.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.calamars,
    categoryLabel: "La table · Fruits de mer",
    ingredients: ["Calamars", "Ail", "Persil plat", "Citron", "Huile d'olive"],
    preparation: "Sautés très à feu vif pour rester tendres, finis à l'huile d'olive et au citron.",
    note: "Cuisson minute : ils ne attendent pas.",
  },
  {
    slug: "neems-poulets",
    name: "Neems poulets",
    description: "Roulés croustillants au poulet, sauce piment doux.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.neemsPoulets,
    categoryLabel: "La table · À partager",
    ingredients: ["Poulet", "Nems", "Légumes croquants", "Sauce piment douce"],
    preparation: "Roulés à la commande puis frits, servis avec leur sauce et une salade de légumes.",
  },
  {
    slug: "pizza-reine",
    name: "Pizza Reine",
    description: "Tomate, mozzarella, champignons et poulet.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.pizzaReine,
    categoryLabel: "La table · Pizzas",
    ingredients: ["Pâte fermentée 24 h", "Tomate", "Mozzarella", "Champignons", "Poulet"],
    preparation: "Cuite au four à pierre, servie découpée au centre de la table.",
    note: "Le week-end, elle se commande sur la terrasse pendant les matchs.",
  },
  {
    slug: "pizza-garnie",
    name: "Pizza garnie",
    description: "Garniture généreuse sur pâte fine.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.pizzaGarnie,
    categoryLabel: "La table · Pizzas",
    ingredients: ["Pâte fermentée 24 h", "Tomate", "Fromages", "Garnitures du moment"],
    preparation: "Cuite au four à pierre.",
  },
  {
    slug: "poulet-grille-sauces",
    name: "Poulet grillé & sauces",
    description: "Marinade NUBI, sauces au choix.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.pouletGrille,
    categoryLabel: "La table · Grillades",
    ingredients: ["Poulet mariné", "Piment", "Gingembre", "Ail", "Sauces maison"],
    preparation: "Mariné la veille puis grillé au feu de bois, arrosé de sa marinade en cours de cuisson.",
  },
  {
    slug: "brochettes-sauces",
    name: "Brochettes & sauces",
    description: "Viande marinée, oignons grillés.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.brochettes,
    categoryLabel: "La table · Grillades",
    ingredients: ["Bœuf", "Oignons", "Marinade maison", "Sauces"],
    preparation: "Enfilées à la commande et grillées sur braise.",
  },
  {
    slug: "ailes-poulet",
    name: "Ailes de poulet",
    description: "Laquées, sésame et citron vert.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.ailesPoulet,
    categoryLabel: "La table · À partager",
    ingredients: ["Ailes de poulet", "Miel", "Sauce soja", "Sésame", "Citron vert"],
    preparation: "Cuites puis laquées dans une poêle très chaude, grain de sésame au dernier moment.",
  },
  {
    slug: "burger-nubi-frites",
    name: "Burger NUBI & frites",
    description: "Steak haché, cheddar et sauce maison.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.burgerFrites,
    categoryLabel: "La table · Grillades",
    ingredients: ["Brioche", "Steak haché", "Cheddar", "Salade", "Sauce maison", "Frites"],
    preparation: "Steak saisi à la commande, frites fraîches coupées et cuites deux fois.",
  },
  {
    slug: "fruits-de-mer-deux-sauces",
    name: "Fruits de mer, deux sauces",
    description: "Gambas et calamars, sauce cocktail et sauce piment.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.fruitsDeMer,
    categoryLabel: "La table · Fruits de mer",
    ingredients: ["Gambas", "Calamars", "Sauce cocktail", "Sauce piment"],
    preparation: "Grillés séparément pour préserver chaque texture, présentés sur glace.",
  },
  {
    slug: "plateau-fruits-de-mer",
    name: "Plateau à partager",
    description: "Gambas, calamars et crevettes pour la table.",
    currency: "XOF",
    image: NUBI_IMAGES.plateauFruitsDeMer,
    categoryLabel: "La table · Fruits de mer",
    ingredients: ["Gambas", "Calamars", "Crevettes", "Citron", "Sauces maison"],
    preparation: "Dressé sur glace, à commander pour deux personnes et plus.",
    note: "Compter une vingtaine de minutes pour le dressage.",
  },
  {
    slug: "bowl-riz-poke",
    name: "Bowl riz & poke",
    description: "Riz vinaigré, légumes croquants et sauce sésame.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.bowlRiz,
    categoryLabel: "La table · Bowls",
    ingredients: ["Riz vinaigré", "Légumes croquants", "Sésame", "Sauce soja"],
    preparation: "Monté à la commande, riz tiède au fond du bowl.",
  },
  {
    slug: "bowl-legumes",
    name: "Bowl végétaux",
    description: "Légumes de saison, graines et huile verte.",
    currency: "XOF",
    image: NUBI_IMAGES.plats.bowlLegumes,
    categoryLabel: "La table · Bowls",
    ingredients: ["Légumes de saison", "Graines torréfiées", "Herbes", "Huile d'olive"],
    preparation: "Légumes travaillés crus et cuits pour garder les textures.",
    note: "Sans viande ni poisson.",
  },
];

/* Le slug de section et son numéro pilotent les URLs /carte/[category]/[slug] :
   ils sont déduits ici plutôt que répétés sur chaque fiche. */
function withSection(slug: string, number: string, items: DraftItem[]): MenuItem[] {
  return items.map((item) => ({ ...item, sectionSlug: slug, category: number }));
}

export const menuSections: MenuSection[] = [
  {
    slug: "cocktails",
    title: "Cocktails",
    subtitle: "Signatures, spritz & mojitos",
    number: "01",
    intro:
      "Dix-sept recettes préparées à la commande par notre bar, de l'apéritif sur la terrasse jusqu'à la fermeture de la nuit.",
    image: NUBI_IMAGES.cocktailsNeon,
    items: withSection("cocktails", "01", cocktails),
  },
  {
    slug: "la-table",
    title: "La table",
    subtitle: "Braisés, grillades & à partager",
    number: "02",
    intro:
      "Une cuisine généreuse qui se commande au milieu de la table : braisés au feu de bois, grillades, pizzas et fruits de mer.",
    image: NUBI_IMAGES.evenementGrandeTable,
    items: withSection("la-table", "02", dishes),
  },
];

export const allMenuItems: MenuItem[] = menuSections.flatMap(
  (section) => section.items,
);

export function findSection(slug: string) {
  return menuSections.find((section) => section.slug === slug);
}

export function findItem(sectionSlug: string, itemSlug: string) {
  const section = findSection(sectionSlug);

  return section?.items.find((item) => item.slug === itemSlug);
}

export function itemHref(item: MenuItem) {
  return `/carte/${item.sectionSlug}/${item.slug}`;
}

/* Sélection courante : la fiche précédente et la suivante, en boucle
   sur l'ensemble de la carte, pour la navigation des pages détail. */
export function neighboursOf(item: MenuItem) {
  const index = allMenuItems.findIndex(
    (entry) =>
      entry.slug === item.slug && entry.sectionSlug === item.sectionSlug
  );

  if (index === -1) {
    return null;
  }

  const previous =
    allMenuItems[(index - 1 + allMenuItems.length) % allMenuItems.length];
  const next = allMenuItems[(index + 1) % allMenuItems.length];

  return { previous, next, index };
}
