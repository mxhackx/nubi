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
  soireeMenuDrinksNeon: src("soiree-menu-drinks-neon"),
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
  /* Le fronton de `/privatisation` depuis le 2026-10-30 : la façade de nuit
     fournie en `IMG_8232.jpg`, rendue en `hero` et non en `photo` pour que le
     cadre de 92 `vh` ne l'agrandisse pas. */
  privatisationHero: src("privatisation-hero"),
  privatisationDuoRires: src("privatisation-duo-rires"),
  privatisationBurgerCuracao: src("privatisation-burger-curacao"),
  privatisationToastTerrasse: src("privatisation-toast-terrasse"),
  privatisationTableMenuFleurs: src("privatisation-table-menu-fleurs"),
  venirRobeSatin: src("venir-robe-satin-terrasse"),
  preOuvertureTapisRouge: src("pre-ouverture-tapis-rouge"),
  preOuverturePose2: src("pre-ouverture-pose-2"),
  preOuverturePose3: src("pre-ouverture-pose-3"),
  preOuvertureTerrasse2: src("pre-ouverture-terrasse-2"),
  preOuvertureTerrasse3: src("pre-ouverture-terrasse-3"),

  /* --- Le dépôt du 2026-10-28 ---

     Trente fichiers sont arrivés dans `public/new_img/`, et vingt-huit photos
     distinctes en sont sorties : `IMG_9630` est une planche-contact des autres,
     et `IMG_6319` porte la même empreinte MD5 que `IMG_6320`. Le dépôt reste
     entier sur le disque — aucun fichier n'est retiré —, la registry ne retient
     qu'un plan par rafale.

     Les sept premières lignes sont la nuit : la façade éclairée, la terrasse
     meublée, l'écran, la piste. Les six dernières sont la table : la robe noire
     et son cocktail, le couple éclatant de rire, l'homme au cocktail bleu, la
     tablée de trois âges, les toasts sous la pergola. */
  nuitFacadeDanseurs: src("nuit-facade-danseurs"),
  /* Le fond du hero de `/events/inscription` depuis le 2026-10-30 : la table
     de deux convives, les fourchettes levées, rendue entière par
     `prepare-images.py`. */
  nuitTableConvives: src("nuit-table-convives"),
  nuitTerrasseTables: src("nuit-terrasse-tables"),
  nuitEcranGeant: src("nuit-ecran-geant"),
  /* Le troisième cadre de la galerie d'accueil depuis le 2026-10-30 : il
     remplace le comptoir néon dans l'album de la nuit. */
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
  /* Le fond du hero de « La carte » depuis le 2026-10-28 : la tablée rendue
     dans sa partie haute, pour que le noir de la salle tienne l'écriture. */
  tablePartageNuit: src("table-partage-nuit"),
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
    /* Les trois visuels ci-dessous sont les photographies du dépôt du
       2026-10-28, recadrées sur la tablée de la terrasse — les entrées
       ci-dessus sont les cartes imprimées du bar. Elles ouvrent deux lignes
       que la carte imprimée n'avait pas : le burger et frites, et la grande
       assiette blanche de fruits de mer grillés et de pommes fondantes au
       citron vert. Le recadrage se rejoue à chaque exécution de
       `scripts/prepare-images.py`, le fichier d'origine n'est jamais retouché.

       LOI DU 2026-10-28 (« ne met pas de photos avec des gens qui bouffent
       dans la carte ») : `neemsPhoto` n'est plus appelé par la carte, faute
       d'une fenêtre sans bras au-dessus de l'assiette. La ligne reprend
       `neemsPoulets`. Le rendu reste sur disque et cette clé reste ici. */
    neemsPhoto: src("plat-neems-photo"),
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

    /* Deux des verres ci-dessus ont été reconnus sur les photographies de la
       tablée du 2026-10-28 — même verre hurricane glacé pour le Strawberry
       Sunset, même consommé ambré à la fleur blanche pour le Passion Royale.
       Ils portaient un suffixe `Photo` et remplaçaient leur carte dans
       `menu.ts` ; depuis la loi du même jour « ne met pas de photos avec des
       gens qui bouffent dans la carte », ils sont rendus à leur carte
       imprimée : les deux verres étaient tenus à la main, devant un visage,
       sans fenêtre où les isoler. Les rendus `*Photo` restent sur disque et
       ces clés restent ici.

       Le troisième, le verre bleu au citron vert étoilé et à la cerise, ne
       correspond à aucune des dix-sept cartes imprimées : il ouvre une ligne à
       part entière, et son visuel a basculé du plan levé à la main au plan
       posé sur la table. */
    strawberrySunsetPhoto: src("cocktail-strawberry-sunset-photo"),
    passionRoyalePhoto: src("cocktail-passion-royale-photo"),
    curacaoBleu: src("cocktail-curacao-bleu"),
  },
} as const;

/* --- Répartitions prêtes à l'emploi, une par univers ---

   ENRICHIES LE 2026-10-28 du dépôt de `public/new_img/`. Trois règles de tri,
   dans l'ordre :

   · un plan par rafale. La série du soir comptait cinq cadres de la même
     femme au même verre, trois du même couple penché sur un téléphone, trois
     du même homme levant son cocktail bleu : chacun n'est représenté qu'une
     fois ;
   · la destination se lit au CONTENU, pas à la lumière. La terrasse meublée
     filmée de nuit reste une terrasse ; les verres levés sous la pergola
     rejoignent les terrasses pour la même raison ;
   · rien n'est retiré. Les trente et un cadres de la base sont là, et chaque
     album garde sa couverture : le premier item de chaque liste est l'image de
     couverture, donc lui seul ne doit pas bouger ;
   · l'ordre se lit à la BANDE DE L'ACCUEIL. La bande parcourt les trois albums
     en traversée et part de la SECONDE image de chacun (la couverture est déjà
     la planche du carreau d'univers juste au-dessus) : cadre 1 = terrasse[1],
     cadre 2 = table[1], cadre 3 = nuit[1], puis 4/5/6, 7/8/9, 10. Les listes
     sont donc rangées pour que les six cadres 1, 2, 4, 5, 7 et 10 tombent sur
     le dépôt du 2026-10-28 — l'ordre appliqué en base par
     `tmp-check/reordonne-galerie.ts` le 2026-10-28, et copié ici pour qu'un
     re-semis rende la même bande. Le déménagement est venu avec : `table-toasts-pergola`
     (les verres levés sous la pergola) passe de la nuit aux terrasses, et
     `table-homme-cocktail-bleu` de la table aux terrasses.

   L'album passe de 6 cadres à 8, 11 et 12. La bande de dix cadres de l'accueil
   lit ces albums en traversée : elle ne peut plus tomber sur un cadre vide par
   manque de matière. */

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
  /* Ordre revu le 2026-11-05 (« on voit trop la même personne ») : les six
     premières — celles de la mosaïque du club — montrent six scènes
     différentes, et chaque visage ne revient qu'une fois. */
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

/* --- Légendes des visuels, par identité et non par position ---

   Un cadre de galerie n'a pas d'autre texte que lui : l'accueil se sert de son
   `alt` comme légende posée sous la photo, et c'est aussi l'`alt` que lit un
   lecteur d'écran. Ces légendes sont donc écrites par FICHIER, jamais par rang :
   un cadre qu'on déplace dans l'album ou qu'on change d'album garde la phrase
   qui le décrit. `prisma/seed.ts` les lit et retombe sur « titre + rang » pour
   tout visuel qui n'y figure pas. */

export const IMAGE_ALTS: Record<string, string> = {
  /* Les terrasses */
  "terrasse-cabanes-alignees": "Les cabanes alignées de la terrasse",
  "terrasse-vue-mer": "La terrasse ouverte sur la mer",
  "terrasse-salon-noir": "Le salon noir de la terrasse",
  "terrasse-chaises-coloriees": "Les chaises colorées du lounge",
  "terrasse-canapes-tresses": "Les canapés tressés, face à la mer",
  "terrasse-lounge": "Le lounge de la terrasse en journée",
  "nuit-terrasse-tables": "Les tables de la terrasse dressées de nuit",
  "nuit-terrasse-haute": "La terrasse haute, vue depuis la nuit",

  /* La nuit */
  "salle-neon-escaliers": "Les escaliers de la salle sous les néons",
  "nuit-lumiere-rouge": "Une soirée au NUBI, dans la lumière rouge de la nuit",
  "bar-neon-comptoir": "Le comptoir du bar sous les néons",
  "soiree-robe-noire-bar": "Une robe noire au comptoir",
  "bar-cocktails-neon": "Les cocktails du bar, lumière néon",
  "soiree-bar-neon-4": "La salle du bar un soir de fermeture",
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
  "soiree-bar-hote": "L'hôte de la soirée au comptoir",
  "terrasse-facade-jour": "La façade du NUBI en journée",
  "evenement-decor-fleurs": "Le décor floral d'une célébration",
  "table-robe-noire-face": "La tablée de jour, robe noire et pizza partagée",
  "table-robe-noire-cocktail": "Un verre rouge glacé à la terrasse de jour",
  "table-couple-eclate": "Un couple éclate de rire devant ses verres",
  "table-homme-cocktail-bleu": "Le cocktail bleu levé à la terrasse",
  "table-partage-trois-ages": "Trois convives autour des assiettes à partager",
};

/* L'`alt` d'un visuel du catalogue, ou `null` s'il n'a pas encore été écrit. */
export function altFor(url: string) {
  const slug = url.replace(/^\/images\//, "").replace(/\.webp$/, "");

  return IMAGE_ALTS[slug] ?? null;
}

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
