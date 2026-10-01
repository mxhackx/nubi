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
  pastEyebrow: "NUBI · Événement",
  pastTitleBefore: "Ce rendez-vous est",
  pastTitleAccent: "passé.",
  pastLead:
    "Ce rendez-vous n'est plus publié. Tous les événements du NUBI restent visibles dans l'agenda.",
  pastCta: "Tous les événements",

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
  pastEyebrow: "NUBI · Event",
  pastTitleBefore: "This event has",
  pastTitleAccent: "passed.",
  pastLead:
    "This event is no longer published. All NUBI get-togethers remain visible in the events list.",
  pastCta: "All events",

  /* --- Final banner --- */
  bannerTitle: "See you",
  bannerAccent: "at NUBI.",
};
