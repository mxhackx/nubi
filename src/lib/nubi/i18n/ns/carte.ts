/* =========================================================
   NUBI — Textes de la carte.

   Couvre la page /carte (filtres espace et famille, recherche,
   résultats, section des trois univers), l'état introuvable partagé
   et la fiche d'un plat. Les données de la carte elles-mêmes — noms,
   descriptions, catégories et intitulés d'espace servis par /api/menu
   — restent en français : choix produit assumé. Seuls les libellés
   autour de la carte sont traduits ici.
========================================================= */

export const carteFr = {
  /* --- Titre SEO de la carte et de ses fiches --- */
  metaTitle: "La carte NUBI",
  /* --- Hero de la carte --- */
  heroEyebrow: "NUBI · La carte",
  heroTitle: "Ce que nous",
  heroAccent: "servons.",
  heroLead:
    "Dix-sept cocktails signatures, une cuisine de produits et de partage. La carte complète est remise sur place.",
  heroReserveCta: "Réserver une table",
  heroSecondary: "Nos trois univers",
  footerCity: "Cotonou",
  footerService: "Service jusqu'à 03:00",

  /* --- Filtres espace et famille --- */
  filterUnivers: "Univers",
  filterAll: "Toute la carte",
  filterFamily: "Famille",
  filterAllFamilies: "Toutes",
  searchPlaceholder: "Rechercher une référence",
  searchAria: "Rechercher une référence sur la carte",

  /* --- Résultats et état vide --- */
  resultOne: "{n} référence",
  resultMany: "{n} références",
  resetFilters: "Réinitialiser",
  referencesUnit: "références.",
  emptyText:
    "Aucune référence ne correspond à cette combinaison. La carte complète est remise en salle — et nos équipes se feront un plaisir de vous conseiller.",

  /* --- Titres écrits pour les deux sections --- */
  cocktailsEyebrow: "Bar",
  cocktailsTitle: "Cocktails",
  cocktailsAccent: "signatures.",
  cocktailsLead:
    "Des recettes pensées comme des ambiances : fruitées, épicées, parfois crémeuses, toujours servies bien froides.",
  laTableEyebrow: "Cuisine",
  laTableTitle: "À partager,",
  laTableAccent: "sans compter.",
  laTableLead:
    "Braisés, grillés et fritures : une cuisine généreuse qui se commande au milieu de la table.",

  /* --- Les trois univers --- */
  universEyebrow: "Trois façons de vivre NUBI",
  universTableName: "La table",
  universTableText:
    "Une cuisine de produits, servie jusqu'à une heure du matin.",
  universTerrasseName: "La terrasse",
  universTerrasseText:
    "Cocktails, lumière du jour et brunch les week-ends.",
  universNuitName: "La nuit",
  universNuitText:
    "Le bar prend le relais jusqu'à trois heures du matin.",
  discover: "Découvrir",

  /* --- Bandeau de réservation de la carte --- */
  bannerEyebrow: "NUBI · Cotonou",
  bannerTitle: "Table",
  bannerAccent: "réservée.",
  bannerLead:
    "Choisissez votre univers, nous nous occupons du reste.",
  bannerSecondary: "Écrire à NUBI",

  /* --- Sélection du visiteur (boutons et barre basse) --- */
  addToSelection: "Ajouter",
  addToSelectionAria: "Ajouter {name} à ma sélection",
  removeOneAria: "Retirer un {name}",
  addOneMoreAria: "Ajouter un {name} de plus",
  trayCountOne: "{n} sélection",
  trayCountMany: "{n} sélections",
  trayReduce: "Réduire",
  trayView: "Voir",
  trayClear: "Vider",
  trayReserve: "Réserver avec cette sélection",

  /* --- État introuvable partagé (fiche disparue) --- */
  viewCarte: "Voir la carte",
  introvableTitle: "Cette fiche n'est",
  introvableAccent: "plus là.",
  introvableLead:
    "Ce produit a quitté la carte. Le reste de la sélection est toujours disponible, en ligne comme en salle.",

  /* --- Fiche d'un plat --- */
  dishAboutEyebrow: "À propos du plat",
  dishDetailEyebrow: "Le détail",
  dishDetailTitleOne: "Dans",
  dishDetailTitleTwo: "l'assiette.",
  dishIngredientsLabel: "Ingrédients",
  dishPreparationLabel: "Préparation",
  dishNoteLabel: "À savoir",
  dishSelectionEyebrow: "Votre sélection",
  dishPriceNote: "Prix indiqué sur la carte remise en salle",
  reserveShort: "Réserver",
  dishContinueEyebrow: "Continuer",
  dishContinueTitle: "Sur la carte.",
  neighbourPrev: "Précédent",
  neighbourNext: "Suivant",
  dishBannerTitle: "À table",
  dishBannerAccent: "maintenant.",
};

export type CarteText = typeof carteFr;

export const carteEn: CarteText = {
  /* --- SEO title for the menu and its fiches --- */
  metaTitle: "The NUBI menu",
  /* --- Menu hero --- */
  heroEyebrow: "NUBI · The menu",
  heroTitle: "What we",
  heroAccent: "serve.",
  heroLead:
    "Seventeen signature cocktails, a cuisine of produce and of sharing. The full menu is handed to you in the room.",
  heroReserveCta: "Book a table",
  heroSecondary: "Our three worlds",
  footerCity: "Cotonou",
  footerService: "Service until 03:00",

  /* --- Space and category filters --- */
  filterUnivers: "Universe",
  filterAll: "The full menu",
  filterFamily: "Category",
  filterAllFamilies: "All",
  searchPlaceholder: "Search a reference",
  searchAria: "Search a reference on the menu",

  /* --- Results and empty state --- */
  resultOne: "{n} reference",
  resultMany: "{n} references",
  resetFilters: "Reset",
  referencesUnit: "references.",
  emptyText:
    "No reference matches this combination. The full menu is handed to you in the room — and our teams will be glad to advise you.",

  /* --- Headings written for the two sections --- */
  cocktailsEyebrow: "Bar",
  cocktailsTitle: "Signature",
  cocktailsAccent: "cocktails.",
  cocktailsLead:
    "Recipes conceived like moods: fruity, spiced, sometimes creamy, always served well chilled.",
  laTableEyebrow: "Cuisine",
  laTableTitle: "To share,",
  laTableAccent: "without holding back.",
  laTableLead:
    "Braises, grills and fried dishes: a generous cuisine ordered in the middle of the table.",

  /* --- The three worlds --- */
  universEyebrow: "Three ways to live NUBI",
  universTableName: "The table",
  universTableText:
    "A cuisine of produce, served until one in the morning.",
  universTerrasseName: "The terrace",
  universTerrasseText:
    "Cocktails, daylight and brunch on weekends.",
  universNuitName: "The night",
  universNuitText:
    "The bar takes over until three in the morning.",
  discover: "Discover",

  /* --- Reservation banner of the menu --- */
  bannerEyebrow: "NUBI · Cotonou",
  bannerTitle: "Your",
  bannerAccent: "table is booked.",
  bannerLead:
    "Choose your universe, we take care of the rest.",
  bannerSecondary: "Write to NUBI",

  /* --- Visitor selection (buttons and bottom bar) --- */
  addToSelection: "Add",
  addToSelectionAria: "Add {name} to my selection",
  removeOneAria: "Remove one {name}",
  addOneMoreAria: "Add one more {name}",
  trayCountOne: "{n} selection",
  trayCountMany: "{n} selections",
  trayReduce: "Collapse",
  trayView: "View",
  trayClear: "Clear",
  trayReserve: "Book with this selection",

  /* --- Shared not-found state (gone item) --- */
  viewCarte: "See the menu",
  introvableTitle: "This page",
  introvableAccent: "is gone.",
  introvableLead:
    "This item has left the menu. The rest of the selection is still available, online as in the room.",

  /* --- Dish page --- */
  dishAboutEyebrow: "About the dish",
  dishDetailEyebrow: "The detail",
  dishDetailTitleOne: "On",
  dishDetailTitleTwo: "the plate.",
  dishIngredientsLabel: "Ingredients",
  dishPreparationLabel: "Preparation",
  dishNoteLabel: "Good to know",
  dishSelectionEyebrow: "Your selection",
  dishPriceNote: "Price shown on the menu handed to you in the room",
  reserveShort: "Book",
  dishContinueEyebrow: "Continue",
  dishContinueTitle: "Across the menu.",
  neighbourPrev: "Previous",
  neighbourNext: "Next",
  dishBannerTitle: "To the",
  dishBannerAccent: "table.",
};
