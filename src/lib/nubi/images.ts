/* Nubi — catalogue de visuels */

const src = (slug: string) => `/images/${slug}.webp`;

export const NUBI_IMAGES = {
  /* --- Façade et lieu de nuit --- */
  facadeNuitLarge: src("facade-nuit-large"),
  facadeNuit2: src("facade-bar-neon-violet-nuit"),
  exterieurSoiree: src("terrasse-nuit-facade-parasols"),
  entreeSoiree: src("terrasse-nuit-facade-parasols"),
  /* --- Bar et nuit --- */
  neonViolet: src("bar-neon-violet"),
  neonEnseigne: src("bar-neon-enseigne"),
  neonComptoir: src("bar-neon-comptoir"),
  comptoirService: src("bar-comptoir-service"),
  lectureMenuNeon: src("bar-lecture-menu-neon"),
  cocktailsNeon: src("bar-cocktails-neon"),
  cocktailsEnMain: src("bar-cocktails-en-main"),
  cocktailRose: src("bar-cocktail-rose"),
  cocktailRougeNeon: src("cocktail-rouge-neon-bar"),
  cocktailRoseFleur: src("cocktail-rose-fleur-bar"),
  salleLumiereBleue: src("salle-comptoir-violet-escaliers"),
  salleNeonEscaliers: src("salle-comptoir-violet-escaliers"),
  /* --- Soirées --- */
  soireeRobeNoire: src("soiree-robe-noire-bar"),
  soireeNeon5: src("soiree-robe-noire-coupe-cocktail"),
  soireeTerrasseBar: src("soiree-terrasse-bar"),
  soireeMenuDrinksNeon: src("soiree-menu-drinks-neon"),
  soireeCocktailTerrasse: src("soiree-cocktail-terrasse"),
  soireeBarHote: src("soiree-robe-noire-verre-rouge-parasol"),
  soireeBarHote2: src("soiree-bar-hote-2"),
  /* --- Terrasse de jour --- */
  terrasseFacadeJour: src("terrasse-facade-jour"),
  terrasseVueJour: src("terrasse-vue-jour"),
  terrasseCabanesBlanches: src("terrasse-cabanes-blanches"),
  terrasseChaisesColoriees: src("terrasse-chaises-coloriees"),
  terrasseSalonNoir: src("terrasse-salon-noir"),
  terrasseCanapesTresses: src("terrasse-canapes-tresses"),
  terrasseVueMer: src("terrasse-vue-mer"),
  terrasseTablesOrange: src("terrasse-tables-orange"),
  terrasseCabanesAlignees: src("terrasse-cabanes-alignees"),
  terrasseTransats: src("terrasse-transats"),
  terrasseLounge: src("terrasse-lounge"),
  terrasseMobilierBlanc: src("terrasse-mobilier-blanc"),
  terrasseVegetationLounge: src("terrasse-lounge"),
  terrassePizzaWeekend: src("terrasse-amies-pizza-rire"),
  terrassePizzaWeekend2: src("terrasse-amies-pizza-partage"),
  terrassePizzaWeekend3: src("terrasse-amies-pizza-bouchee"),
  /* --- Événements privés --- */
  evenementTableFleurs: src("evenement-table-fleurs"),
  evenementDecorFleurs: src("evenement-decor-fleurs"),
  evenementGrandeTable: src("evenement-grande-table"),
  privatisationDuoRires: src("privatisation-duo-rires"),
  privatisationBurgerCuracao: src("privatisation-burger-curacao"),
  privatisationToastTerrasse: src("privatisation-toast-terrasse"),
  privatisationTableMenuFleurs: src("privatisation-table-menu-fleurs"),
  venirRobeSatin: src("venir-robe-satin-terrasse"),
  nuitFacadeDanseurs: src("nuit-facade-danseurs"),
  nuitTableConvives: src("nuit-table-convives"),
  nuitTerrasseTables: src("nuit-terrasse-tables"),
  nuitEcranGeant: src("nuit-ecran-geant"),
  nuitLumiereRouge: src("nuit-lumiere-rouge"),
  nuitTerrasseHaute: src("nuit-terrasse-haute"),
  nuitPisteFoule: src("nuit-piste-foule"),
  nuitDuoSurPiste: src("nuit-duo-sur-piste"),
  nuitCouplesFaceFacade: src("nuit-couples-face-facade"),
  tableRobeNoireFace: src("table-robe-noire-face"),
  tableRobeNoireCocktail: src("table-robe-noire-cocktail"),
  tableCoupleEclate: src("table-couple-eclate"),
  tableHommeCocktailBleu: src("table-homme-cocktail-bleu"),
  tablePartageTroisAges: src("table-partage-trois-ages"),
  tableToastsPergola: src("table-toasts-pergola"),
  /* --- Cuisine --- */
  plateauFruitsDeMer: src("plateau-fruits-mer-partage"),
  tablePartageNuit: src("table-partage-nuit"),
  plats: {
    pizzaReine: src("plat-pizza-reine"),
    pizzaGarnie: src("plat-pizza-garnie"),
    neemsPoulets: src("plat-neems-poulets"),
    calamars: src("plat-calamars-ail-persil"),
    poissonBraise: src("plat-poisson-braise"),
    pouletGrille: src("plat-poulet-grille-sauces"),
    ailesPoulet: src("plat-ailes-poulet"),
    bowlRiz: src("plat-bowl-riz-poke"),
    bowlLegumes: src("plat-bowl-legumes"),
    brochettes: src("plat-brochettes-sauces"),
    fruitsDeMer: src("plat-fruits-mer-deux-sauces"),
    burgerPhoto: src("plat-burger-photo"),
    fruitsMerPommesFondantesPhoto: src("plat-fruits-mer-pommes-fondantes-photo"),
  },
  /* --- Cocktails signatures (cartes verticales) --- */
  cocktails: {
    aperolSpritz: src("cocktail-aperol-spritz"),
    bourbonSourVanille: src("cocktail-bourbon-sour-vanille"),
    dragonKiss: src("cocktail-dragon-kiss"),
    freshUp: src("cocktail-fresh-up"),
    longIslandIceTea: src("cocktail-long-island-ice-tea"),
    margarita: src("cocktail-margarita"),
    mojitoKiwi: src("cocktail-mojito-kiwi"),
    mojitoMyrtille: src("cocktail-mojito-myrtille"),
    mojitoPassion: src("cocktail-mojito-passion"),
    mojitoPitaya: src("cocktail-mojito-pitaya"),
    nubiVibes: src("cocktail-nubi-vibes"),
    passionRoyale: src("cocktail-passion-royale"),
    passionSpritz: src("cocktail-passion-spritz"),
    pornstarMartini: src("cocktail-pornstar-martini"),
    strawberrySunset: src("cocktail-strawberry-sunset"),
    stGermainSpritz: src("cocktail-st-germain-spritz"),
    tentation: src("cocktail-tentation"),
    curacaoBleu: src("cocktail-curacao-bleu"),
  },
} as const;

/* Répartitions prêtes à l'emploi, une par univers */

export const TERRACE_GALLERY = [
  NUBI_IMAGES.terrasseCabanesAlignees,
  NUBI_IMAGES.tableToastsPergola,
  NUBI_IMAGES.nuitTerrasseTables,
  NUBI_IMAGES.tableHommeCocktailBleu,
  NUBI_IMAGES.nuitTerrasseHaute,
  NUBI_IMAGES.terrasseVueMer,
  NUBI_IMAGES.terrasseSalonNoir,
  NUBI_IMAGES.terrasseChaisesColoriees,
  NUBI_IMAGES.terrasseCanapesTresses,
  NUBI_IMAGES.terrasseLounge,
] as const;

export const NIGHT_GALLERY = [
  NUBI_IMAGES.salleNeonEscaliers,
  NUBI_IMAGES.nuitLumiereRouge,
  NUBI_IMAGES.nuitDuoSurPiste,
  NUBI_IMAGES.cocktailsNeon,
  NUBI_IMAGES.nuitEcranGeant,
  NUBI_IMAGES.neonEnseigne,
  NUBI_IMAGES.nuitFacadeDanseurs,
  NUBI_IMAGES.nuitPisteFoule,
  NUBI_IMAGES.soireeRobeNoire,
  NUBI_IMAGES.nuitCouplesFaceFacade,
  NUBI_IMAGES.salleLumiereBleue,
] as const;

export const TABLE_GALLERY = [
  NUBI_IMAGES.evenementGrandeTable,
  NUBI_IMAGES.tablePartageTroisAges,
  NUBI_IMAGES.tableRobeNoireFace,
  NUBI_IMAGES.soireeBarHote,
  NUBI_IMAGES.plateauFruitsDeMer,
  NUBI_IMAGES.evenementTableFleurs,
  NUBI_IMAGES.terrasseFacadeJour,
  NUBI_IMAGES.evenementDecorFleurs,
  NUBI_IMAGES.tableRobeNoireCocktail,
  NUBI_IMAGES.tableCoupleEclate,
] as const;

/* Légendes des visuels, par identité et non par position */

export const IMAGE_ALTS: Record<string, string> = {
  /* Les terrasses */
  "terrasse-cabanes-alignees": "Les cabanes alignées de la terrasse",
  "terrasse-vue-mer": "La terrasse en plein air",
  "terrasse-salon-noir": "Le salon noir de la terrasse",
  "terrasse-chaises-coloriees": "Les chaises colorées du lounge",
  "terrasse-canapes-tresses": "Les canapés tressés de la terrasse",
  "terrasse-lounge": "Le lounge de la terrasse en journée",
  "nuit-terrasse-tables": "Les tables de la terrasse dressées de nuit",
  "nuit-terrasse-haute": "La terrasse haute, vue depuis la nuit",
  /* La nuit */
  "salle-comptoir-violet-escaliers": "Les escaliers de la salle sous les néons",
  "nuit-lumiere-rouge": "Une soirée au NUBI, dans la lumière rouge de la nuit",
  "bar-neon-comptoir": "Le comptoir du bar sous les néons",
  "soiree-robe-noire-bar": "Une robe noire au comptoir",
  "bar-cocktails-neon": "Les cocktails du bar, lumière néon",
  "bar-neon-enseigne": "L'enseigne néon de la boîte",
  "nuit-facade-danseurs": "La façade éclairée, la piste devant",
  "nuit-table-convives": "Deux convives à une table de la terrasse, les fourchettes levées",
  "nuit-piste-foule": "La piste remplie devant la façade",
  "nuit-duo-sur-piste": "Deux danseurs au milieu de la piste",
  "nuit-couples-face-facade": "Les couples face à la façade",
  "nuit-ecran-geant": "L'écran géant au fond de la terrasse",
  "table-toasts-pergola": "Les verres levés sous la pergola",
  /* La table */
  "evenement-grande-table": "La grande table dressée pour l'événement",
  "plateau-fruits-mer-partage": "Le plateau de fruits de mer au centre de la table",
  "evenement-table-fleurs": "La table fleurie d'une soirée privée",
  "soiree-robe-noire-verre-rouge-parasol": "L'hôte de la soirée au comptoir",
  "terrasse-facade-jour": "La façade du NUBI en journée",
  "evenement-decor-fleurs": "Le décor floral d'une célébration",
  "table-robe-noire-face": "La tablée de jour, robe noire et pizza partagée",
  "table-robe-noire-cocktail": "Un verre rouge glacé à la terrasse de jour",
  "table-couple-eclate": "Un couple éclate de rire devant ses verres",
  "table-homme-cocktail-bleu": "Le cocktail bleu levé à la terrasse",
  "table-partage-trois-ages": "Trois convives autour des assiettes à partager",
};

export function altFor(url: string) {
  const slug = url.replace(/^\/images\//, "").replace(/\.webp$/, "");

  return IMAGE_ALTS[slug] ?? null;
}
