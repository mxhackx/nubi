/* =========================================================
   NUBI — CATALOGUE DE VISUELS

   Toutes les photos proviennent de public/images, générées par
   scripts/prepare-images.py à partir des originaux du lieu.
   Aucun visuel externe : l'identité passe par la photographie NUBI.
========================================================= */

const src = (slug: string) => `/images/${slug}.webp`;

export const NUBI_IMAGES = {
  /* --- Façade et lieu de nuit --- */
  facadeNuitLarge: src("facade-nuit-large"),
  facadeNuit1: src("facade-nuit-1"),
  facadeNuit2: src("facade-nuit-2"),
  facadeNuit3: src("facade-nuit-3"),
  facadeNuit4: src("facade-nuit-4"),
  facadeNuit5: src("facade-nuit-5"),
  exterieurSoiree: src("nubi-exterieur-soiree"),
  entreeSoiree: src("nubi-entree-soiree"),
  facadePleinPied: src("nubi-facade-plein-pied"),
  nuitIlluminee1: src("nubi-nuit-illumine-1"),
  nuitIlluminee2: src("nubi-nuit-illumine-2"),
  nuitIlluminee3: src("nubi-nuit-illumine-3"),

  /* --- Bar et nuit --- */
  neonViolet: src("bar-neon-violet"),
  neonEnseigne: src("bar-neon-enseigne"),
  neonComptoir: src("bar-neon-comptoir"),
  comptoirService: src("bar-comptoir-service"),
  lectureMenuNeon: src("bar-lecture-menu-neon"),
  cocktailsNeon: src("bar-cocktails-neon"),
  ambianceRosees: src("bar-ambiance-rosees"),
  cocktailsEnMain: src("bar-cocktails-en-main"),
  cocktailRose: src("bar-cocktail-rose"),
  cocktailRougeNeon: src("cocktail-rouge-neon-bar"),
  cocktailRoseFleur: src("cocktail-rose-fleur-bar"),
  salleLumiereBleue: src("salle-lumiere-bleue"),
  salleNeonEscaliers: src("salle-neon-escaliers"),
  entreeFileDeNuit: src("entree-file-de-nuit"),

  /* --- Soirées --- */
  soireeRobeNoire: src("soiree-robe-noire-bar"),
  soireeNeon2: src("soiree-bar-neon-2"),
  soireeNeon3: src("soiree-bar-neon-3"),
  soireeNeon4: src("soiree-bar-neon-4"),
  soireeNeon5: src("soiree-bar-neon-5"),
  soireeNeon6: src("soiree-bar-neon-6"),
  soireeTerrasseBar: src("soiree-terrasse-bar"),
  soireeCocktailTerrasse: src("soiree-cocktail-terrasse"),
  soireeBarHote: src("soiree-bar-hote"),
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
  terrasseVegetationLounge: src("terrasse-vegetation-lounge"),
  terrassePizzaWeekend: src("terrasse-pizza-weekend"),
  terrassePizzaWeekend2: src("terrasse-pizza-weekend-2"),
  terrassePizzaWeekend3: src("terrasse-pizza-weekend-3"),

  /* --- Événements privés --- */
  evenementTableFleurs: src("evenement-table-fleurs"),
  evenementDecorFleurs: src("evenement-decor-fleurs"),
  evenementGrandeTable: src("evenement-grande-table"),
  preOuvertureTapisRouge: src("pre-ouverture-tapis-rouge"),
  preOuverturePose2: src("pre-ouverture-pose-2"),
  preOuverturePose3: src("pre-ouverture-pose-3"),
  preOuvertureTerrasse2: src("pre-ouverture-terrasse-2"),
  preOuvertureTerrasse3: src("pre-ouverture-terrasse-3"),

  /* --- Cuisine --- */
  plateauFruitsDeMer: src("plateau-fruits-mer-partage"),
  plats: {
    pizzaReine: src("plat-pizza-reine"),
    pizzaGarnie: src("plat-pizza-garnie"),
    neemsPoulets: src("plat-neems-poulets"),
    calamars: src("plat-calamars-ail-persil"),
    poissonBraise: src("plat-poisson-braise"),
    pouletGrille: src("plat-poulet-grille-sauces"),
    ailesPoulet: src("plat-ailes-poulet"),
    burgerFrites: src("plat-burger-frites"),
    bowlRiz: src("plat-bowl-riz-poke"),
    bowlLegumes: src("plat-bowl-legumes"),
    brochettes: src("plat-brochettes-sauces"),
    fruitsDeMer: src("plat-fruits-mer-deux-sauces"),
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
  },
} as const;

/* --- Répartitions prêtes à l'emploi, une par univers --- */

export const TERRACE_GALLERY = [
  NUBI_IMAGES.terrasseCabanesAlignees,
  NUBI_IMAGES.terrasseVueMer,
  NUBI_IMAGES.terrasseSalonNoir,
  NUBI_IMAGES.terrasseChaisesColoriees,
  NUBI_IMAGES.terrasseCanapesTresses,
  NUBI_IMAGES.terrasseLounge,
] as const;

export const NIGHT_GALLERY = [
  NUBI_IMAGES.salleNeonEscaliers,
  NUBI_IMAGES.neonComptoir,
  NUBI_IMAGES.soireeRobeNoire,
  NUBI_IMAGES.cocktailsNeon,
  NUBI_IMAGES.soireeNeon4,
  NUBI_IMAGES.neonEnseigne,
] as const;

export const TABLE_GALLERY = [
  NUBI_IMAGES.evenementGrandeTable,
  NUBI_IMAGES.plateauFruitsDeMer,
  NUBI_IMAGES.evenementTableFleurs,
  NUBI_IMAGES.soireeBarHote,
  NUBI_IMAGES.terrasseFacadeJour,
  NUBI_IMAGES.evenementDecorFleurs,
] as const;

/* --- Les fonds du fronton de l'accueil ---

   LOI DU 2026-10-21 (2e ordre) : « pour la vidéo sur la page d'accueil, je
   veux qu'on voie soit des photos qui défilent avec une transition, soit une
   vraie vidéo … et privilégie des photos claires ». Le diaporama prend la
   main, et sa liste se trie à la MESURE, pas à l'œil : pour chaque fichier,
   le rectangle central rendu (120 × 90 sur une rampe de 200 × 150, soit la
   zone où se posent le mot et l'accroche) est lu en gris.

   Le classement se fait sur la géométrie RÉELLE du rendu, et les fichiers sont
   des 1350 × 1800 (portrait) : à 1440 × 810, un `object-cover` ne laisse
   passer que 42 % de la hauteur, et la position verticale choisie pour le
   fronton — `center 16 %`, `.nubi-crop-haut` — cadre les lignes 167-926. C'est
   cette bande, et la colonne 831 × 1800 que le portable (390 × 844) garde en
   entier, qui sont lues en gris après un flou de 3 px — le flou est ce qui
   répond de « un poste d'éclairage noir de 6 px de large ne compte pas, une
   nappe d'ombre de 40 px compte » :

     · `terrasse-cabanes-alignees`  PC 201   MOB 182   la rangée de cabanes
     · `terrasse-cabanes-blanches`  PC 196   MOB 200   le même salon, de face
     · `terrasse-vue-jour`          PC 193   MOB 203   la terrasse ouverte
     · `terrasse-mobilier-blanc`    PC 191   MOB 177   tables et chaises blanches

   Écartées à la mesure : `terrasse-facade-jour` (167, le béton prend la
   moitié haute), `terrasse-vue-mer` (177 / 169), `terrasse-lounge` (168),
   `pre-ouverture-terrasse-2` (186 mais 161 au portable).

   C'est le revers exact de l'ancienne règle : la façade de nuit était choisie
   parce que son ciel tombait à L 12 et portait une écriture blanche sans
   voile. Une écriture d'encre sur 190/255 tient 10,3:1 — le voile n'a plus
   aucune raison d'être, et il est retiré avec l'`opacity-60` et la nappe
   `from-noir/90`. */
export const HERO_FONDS = [
  {
    src: NUBI_IMAGES.terrasseCabanesAlignees,
    alt: "Les cabanes blanches de la terrasse, dans la lumière du jour",
  },
  {
    src: NUBI_IMAGES.terrasseCabanesBlanches,
    alt: "Le salon de la terrasse vu de face, tables blanches et cabanes",
  },
  {
    src: NUBI_IMAGES.terrasseVueJour,
    alt: "La terrasse du NUBI ouverte sur le ciel de Cotonou",
  },
  {
    src: NUBI_IMAGES.terrasseMobilierBlanc,
    alt: "Les tables et les chaises blanches de la terrasse",
  },
] as const;
