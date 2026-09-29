/* =========================================================
   NUBI — Textes de la page Club (boîte de nuit).

   L'identité nightlife : copie courte, rythmée, en voix display
   Anton/Wavy. Les mots display anglais (NUBI / AFTER / DARK, NOT
   JUST A NIGHT, FEEL THE NIGHT…) sont anglais dans les deux langues :
   un choix de direction artistique, pas une traduction. Ils restent
   portés par le dictionnaire pour que la page ne contienne aucune
   copie en dur. Le contenu servi par l'API (carte, galerie) demeure
   en français.
========================================================= */

export const clubFr = {
  /* --- Hero --- */
  heroEyebrow: "Cotonou · Bénin · Every Night",
  heroBrand: "NUBI",
  heroAfter: "AFTER",
  heroDark: "DARK",
  heroNoSleep: "No sleep / No rules / Just",
  heroSide: "Music · Food · People · Energy",
  heroLead:
    "Un lieu où la cuisine, les cocktails, la musique et les nuits de Cotonou se rencontrent.",
  heroCta: "Entrer dans la nuit",

  /* --- Bandeau défilant --- */
  marqueeWords: [
    "NUBI",
    "FOOD",
    "MUSIC",
    "NIGHT",
    "COTONOU",
    "ENERGY",
    "NUBI",
    "FOOD",
    "MUSIC",
    "NIGHT",
  ],

  /* --- À propos --- */
  aboutEyebrow: "About NUBI",
  aboutLine1: "NOT",
  aboutLine2: "JUST",
  aboutLine3: "A NIGHT.",
  aboutBrand: "NUBI",
  aboutLead:
    "est un espace où l'on vient manger, boire, danser, rencontrer et surtout",
  aboutLeadAccent: "vivre la nuit.",
  pillFood: "FOOD",
  pillMusic: "MUSIC",
  pillPeople: "PEOPLE",

  /* --- La carte (extrait servi par l'API, laissé en français) --- */
  menuEyebrow: "01 / Eat",
  menuTitle: "THE",
  menuAccent: "MENU.",

  /* --- Ambiance --- */
  feelLine1: "FEEL",
  feelLine2: "THE",
  feelLine3: " NIGHT.",
  feelBrand: "NUBI",
  feelCotonou: "/ Cotonou",

  /* --- Galerie --- */
  galleryEyebrow: "02 / Experience",
  galleryTitle: "NUBI",
  galleryAccent: "NIGHTS.",
  galleryInstagramAria: "Instagram NUBI",

  /* --- Réservation --- */
  bookEyebrow: "03 / Book your night",
  bookLine1: "LET'S",
  bookLine2: "GO",
  bookLine3: ".",
  bookLead: "Une table, un groupe, une soirée. Réservez votre espace et venez vivre",
  bookBrand: "NUBI",

  /* --- Localisation --- */
  findEyebrow: "Trouver NUBI",
  findLine1: "SEE",
  findLine2: "YOU",
  findLine3: "THERE.",
  findCity: "Cotonou",
  findLeadBefore: "Retrouvez",
  findBrand: "NUBI",
  findLeadAu: "au",
  findLeadAfter: "pour vos soirées, dîners et événements.",
  findDirections: "Voir l'itinéraire",

  /* --- Bandeau final --- */
  bannerEyebrow: "NUBI · Cotonou · La nuit",
  bannerTitle: "La nuit",
  bannerAccent: "commence.",
  bannerLead:
    "Une table, une musique, une énergie. Cotonou after dark, quand la lumière baisse et que NUBI s'allume.",
};

export type ClubText = typeof clubFr;

export const clubEn: ClubText = {
  /* --- Hero --- */
  heroEyebrow: "Cotonou · Benin · Every Night",
  heroBrand: "NUBI",
  heroAfter: "AFTER",
  heroDark: "DARK",
  heroNoSleep: "No sleep / No rules / Just",
  heroSide: "Music · Food · People · Energy",
  heroLead:
    "Where the food, the cocktails, the music and the nights of Cotonou meet.",
  heroCta: "Enter the night",

  /* --- Marquee --- */
  marqueeWords: [
    "NUBI",
    "FOOD",
    "MUSIC",
    "NIGHT",
    "COTONOU",
    "ENERGY",
    "NUBI",
    "FOOD",
    "MUSIC",
    "NIGHT",
  ],

  /* --- About --- */
  aboutEyebrow: "About NUBI",
  aboutLine1: "NOT",
  aboutLine2: "JUST",
  aboutLine3: "A NIGHT.",
  aboutBrand: "NUBI",
  aboutLead:
    "is a space where you come to eat, drink, dance, meet — and above all",
  aboutLeadAccent: "live the night.",
  pillFood: "FOOD",
  pillMusic: "MUSIC",
  pillPeople: "PEOPLE",

  /* --- Menu (extract served by the API, kept in French) --- */
  menuEyebrow: "01 / Eat",
  menuTitle: "THE",
  menuAccent: "MENU.",

  /* --- Atmosphere --- */
  feelLine1: "FEEL",
  feelLine2: "THE",
  feelLine3: " NIGHT.",
  feelBrand: "NUBI",
  feelCotonou: "/ Cotonou",

  /* --- Gallery --- */
  galleryEyebrow: "02 / Experience",
  galleryTitle: "NUBI",
  galleryAccent: "NIGHTS.",
  galleryInstagramAria: "NUBI on Instagram",

  /* --- Booking --- */
  bookEyebrow: "03 / Book your night",
  bookLine1: "LET'S",
  bookLine2: "GO",
  bookLine3: ".",
  bookLead: "A table, a crew, a night. Book your space and come live",
  bookBrand: "NUBI",

  /* --- Location --- */
  findEyebrow: "Find NUBI",
  findLine1: "SEE",
  findLine2: "YOU",
  findLine3: "THERE.",
  findCity: "Cotonou",
  findLeadBefore: "Find",
  findBrand: "NUBI",
  findLeadAu: "at",
  findLeadAfter: "for your nights, dinners and events.",
  findDirections: "See directions",

  /* --- Final banner --- */
  bannerEyebrow: "NUBI · Cotonou · The night",
  bannerTitle: "The night",
  bannerAccent: "begins.",
  bannerLead:
    "A table, a soundtrack, an energy. Cotonou after dark, when the lights go low and NUBI comes alive.",
};
