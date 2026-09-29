/* =========================================================
   NUBI — Textes de la fiche événement (/events/[slug]).

   Le contenu de la fiche (titre, sous-titre, paragraphs, catégorie,
   lieu servi par la base) reste en français : choix produit. Ici
   vivent uniquement les libellés de la page — titres de sections,
   repères Date / Horaires / Lieu, liens précédent / suivant, états
   d'erreur et de rendez-vous passé. Les dates sont formatées via
   Intl dans la langue ouverte (fr-FR / en-US), fuseau inchangé.
========================================================= */

export const eventFr = {
  /* --- Hero --- */
  heroCta: "Réserver une table",
  allEvents: "Tous les événements",

  /* --- Récit --- */
  experienceTitle: "L'expérience",
  experienceAccent: "NUBI.",
  momentEyebrow: "Le moment",
  moodEyebrow: "L'ambiance",

  /* --- Repères --- */
  dateLabel: "Date",
  hoursLabel: "Horaires",
  placeLabel: "Lieu",

  /* --- Navigation entre rendez-vous --- */
  previousLabel: "Précédent",
  nextLabel: "Suivant",

  /* --- Chargement / erreur --- */
  loadError: "Erreur inattendue.",

  /* --- Rendez-vous passé --- */
  pastEyebrow: "NUBI · À la une",
  pastTitleBefore: "Ce rendez-vous est",
  pastTitleAccent: "passé.",
  pastLead:
    "Cette actualité n'est plus publiée. Tous les rendez-vous du NUBI restent visibles sur la page à la une.",
  pastCta: "Toutes les actualités",

  /* --- Bandeau final --- */
  bannerTitle: "On se retrouve",
  bannerAccent: "chez NUBI.",
};

export type EventText = typeof eventFr;

export const eventEn: EventText = {
  /* --- Hero --- */
  heroCta: "Book a table",
  allEvents: "All events",

  /* --- Story --- */
  experienceTitle: "The experience",
  experienceAccent: "NUBI.",
  momentEyebrow: "The moment",
  moodEyebrow: "The mood",

  /* --- Key facts --- */
  dateLabel: "Date",
  hoursLabel: "Times",
  placeLabel: "Venue",

  /* --- Event navigation --- */
  previousLabel: "Previous",
  nextLabel: "Next",

  /* --- Loading / error --- */
  loadError: "Unexpected error.",

  /* --- Past event --- */
  pastEyebrow: "NUBI · News",
  pastTitleBefore: "This event has",
  pastTitleAccent: "passed.",
  pastLead:
    "This story is no longer published. All NUBI get-togethers remain visible on the news page.",
  pastCta: "All news",

  /* --- Final banner --- */
  bannerTitle: "See you",
  bannerAccent: "at NUBI.",
};
