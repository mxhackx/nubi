/* =========================================================
   NUBI — Textes de la page « À la une » (liste des rendez-vous).

   Les événements viennent de /api/news : titres, extraits, libellés
   de catégories restent en français (choix produit). Tout l'habillage —
   filtres, onglets, états de chargement, bandeaux — est ici. Les dates
   sont formatées via Intl dans la langue ouverte (fr-FR / en-US),
   fuseau Africa/Porto-Novo inchangé.
========================================================= */

export const newsFr = {
  /* --- Hero --- */
  heroEyebrow: "NUBI · Événements",
  heroTitle: "Les rendez-vous",
  heroAccent: "NUBI.",
  heroLead:
    "Retrouvez les soirées, tables, expériences et rendez-vous qui rythment la vie du NUBI.",
  heroCta: "Réserver une table",
  heroFooterPeriod: "Septembre — Octobre 2026",
  heroFooterCity: "Cotonou",

  /* --- Filtres --- */
  filterEyebrow: "NUBI · Filtres",
  filterTitle: "Trouver sa soirée",
  filterActive: "Filtres actifs",
  searchPlaceholder: "Rechercher un événement",
  filterAllMonths: "Tous les mois",
  filterAllDays: "Tous les jours",
  filterAllCategories: "Toutes les catégories",
  monthSeptember: "Septembre 2026",
  monthOctober: "Octobre 2026",
  weekdays: [
    "Lundi",
    "Mardi",
    "Mercredi",
    "Jeudi",
    "Vendredi",
    "Samedi",
    "Dimanche",
  ],

  /* --- Catégories (noms de service, identiques dans les deux langues) --- */
  categorySunset: "Sunset",
  categoryLive: "Live",
  categoryDining: "Dining",
  categoryPrivate: "Private",
  categorySpecial: "Special",

  /* --- Résultats --- */
  reset: "Réinitialiser",
  foundOne: "{n} événement trouvé",
  foundOther: "{n} événements trouvés",
  monthCountOne: "{n} événement",
  monthCountOther: "{n} événements",

  /* --- Chargement / erreur --- */
  loadError: "Impossible de charger les événements du moment.",

  /* --- À la une --- */
  featuredEyebrow: "01 / Sélection",
  featuredTitle: "À la une",
  featuredAccent: ".",
  featuredHours: "Horaires",
  featuredTag: "À ne pas manquer",

  /* --- Aucun résultat --- */
  emptyEyebrow: "Aucun résultat",
  emptyLine1: "Aucun événement",
  emptyLine2: "trouvé.",
  emptyLead:
    "Essayez de modifier vos filtres ou votre recherche pour découvrir d'autres événements.",
  emptyReset: "Réinitialiser les filtres",

  /* --- Septembre --- */
  septemberEyebrow: "02 / Calendar",
  septemberTitle: "Septembre",
  septemberAccent: "2026.",

  /* --- Octobre --- */
  octoberEyebrow: "03 / Calendar",
  octoberTitle: "Octobre",
  octoberAccent: "2026.",

  loadMore: "Voir plus d'événements",

  /* --- Types d'événements --- */
  typesEyebrow: "04 / Univers",
  typesTitle: "Types",
  typesAccent: "d'événements.",
  typesLead:
    "Des expériences pensées autour de la table, de la musique, du mouvement et de la nuit.",

  /* --- Bandeau final --- */
  bannerEyebrow: "NUBI · Événements",
  bannerTitle: "Votre prochaine",
  bannerAccent: "expérience.",
  bannerLead:
    "Réservez votre table et profitez pleinement de votre prochaine soirée au NUBI.",
};

export type NewsText = typeof newsFr;

export const newsEn: NewsText = {
  /* --- Hero --- */
  heroEyebrow: "NUBI · Events",
  heroTitle: "What's on at",
  heroAccent: "NUBI.",
  heroLead:
    "The nights, tables, experiences and get-togethers that set the rhythm of life at NUBI.",
  heroCta: "Book a table",
  heroFooterPeriod: "September — October 2026",
  heroFooterCity: "Cotonou",

  /* --- Filters --- */
  filterEyebrow: "NUBI · Filters",
  filterTitle: "Find your night",
  filterActive: "Filters applied",
  searchPlaceholder: "Search an event",
  filterAllMonths: "All months",
  filterAllDays: "All days",
  filterAllCategories: "All categories",
  monthSeptember: "September 2026",
  monthOctober: "October 2026",
  weekdays: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ],

  /* --- Categories (product names, identical in both languages) --- */
  categorySunset: "Sunset",
  categoryLive: "Live",
  categoryDining: "Dining",
  categoryPrivate: "Private",
  categorySpecial: "Special",

  /* --- Results --- */
  reset: "Reset",
  foundOne: "{n} event found",
  foundOther: "{n} events found",
  monthCountOne: "{n} event",
  monthCountOther: "{n} events",

  /* --- Loading / error --- */
  loadError: "Could not load the current events.",

  /* --- Featured --- */
  featuredEyebrow: "01 / Selection",
  featuredTitle: "Featured",
  featuredAccent: ".",
  featuredHours: "Times",
  featuredTag: "Don't miss",

  /* --- No results --- */
  emptyEyebrow: "No results",
  emptyLine1: "No event",
  emptyLine2: "found.",
  emptyLead:
    "Try adjusting your filters or your search to discover other events.",
  emptyReset: "Reset filters",

  /* --- September --- */
  septemberEyebrow: "02 / Calendar",
  septemberTitle: "September",
  septemberAccent: "2026.",

  /* --- October --- */
  octoberEyebrow: "03 / Calendar",
  octoberTitle: "October",
  octoberAccent: "2026.",

  loadMore: "See more events",

  /* --- Event types --- */
  typesEyebrow: "04 / Worlds",
  typesTitle: "Event",
  typesAccent: "types.",
  typesLead:
    "Experiences built around the table, the music, movement and the night.",

  /* --- Final banner --- */
  bannerEyebrow: "NUBI · Events",
  bannerTitle: "Your next",
  bannerAccent: "experience.",
  bannerLead:
    "Book your table and make the most of your next evening at NUBI.",
};
