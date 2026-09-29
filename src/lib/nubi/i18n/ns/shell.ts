/* =========================================================
   NUBI — Textes de la coquille : navigation, pied de page,
   primitives partagées, sélecteur de langue.
========================================================= */

export const navFr = {
  home: "Accueil",
  experience: "L'Expérience",
  experienceIndex: "L'expérience",
  universes: "Les univers NUBI",
  restaurant: "Restaurant Gastronomique",
  terrasse: "Terrasse",
  club: "Boîte de nuit",
  clubShort: "Club",
  restaurantShort: "Restaurant",
  carte: "La carte",
  news: "À la une",
  contact: "Contact",
  about: "À propos",
  accountLabel: "Compte",
  accountAria: "Mon compte",
  accountLink: "Mon compte",
  reserve: "Réserver",
  reserveTable: "Réserver une table",
  openMenu: "Ouvrir le menu",
  closeMenu: "Fermer le menu",
  summary: "Sommaire",
  summaryAria: "Sommaire du site",
  logoAria: "NUBI — accueil",
};

export type NavText = typeof navFr;

export const navEn: NavText = {
  home: "Home",
  experience: "The Experience",
  experienceIndex: "The experience",
  universes: "The worlds of NUBI",
  restaurant: "Fine Dining",
  terrasse: "Terrace",
  club: "Nightclub",
  clubShort: "Club",
  restaurantShort: "Restaurant",
  carte: "The menu",
  news: "News",
  contact: "Contact",
  about: "About",
  accountLabel: "Account",
  accountAria: "My account",
  accountLink: "My account",
  reserve: "Book",
  reserveTable: "Book a table",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  summary: "Contents",
  summaryAria: "Site contents",
  logoAria: "NUBI — home",
};

export const footerFr = {
  tagline:
    "NUBI est un lieu où la gastronomie, la convivialité et la nuit se rencontrent à Togbin, sur la Route des Pêches.",
  addressLine: "Togbin · Route des Pêches",
  experienceTitle: "L'expérience",
  infoTitle: "Informations",
  findTitle: "Nous trouver",
  contactLink: "Nous contacter",
  streetLine: "Route des Pêches",
  cityLine: "Togbin, Cotonou",
  instagram: "Instagram",
  instagramAria: "Instagram NUBI",
  ctaEyebrow: "Votre prochaine expérience",
  ctaOne: "Une table.",
  ctaTwo: "Une soirée.",
  ctaThree: "Un souvenir.",
  rights: "© 2026 NUBI Bar & Restaurant. Tous droits réservés.",
};

export type FooterText = typeof footerFr;

export const footerEn: FooterText = {
  tagline:
    "NUBI is where food, warmth and the night meet — on the Fishing Road, in the Togbin quarter.",
  addressLine: "Togbin · Route des Pêches",
  experienceTitle: "The experience",
  infoTitle: "Information",
  findTitle: "Find us",
  contactLink: "Get in touch",
  streetLine: "Route des Pêches",
  cityLine: "Togbin, Cotonou",
  instagram: "Instagram",
  instagramAria: "NUBI on Instagram",
  ctaEyebrow: "Your next experience",
  ctaOne: "A table.",
  ctaTwo: "An evening.",
  ctaThree: "A memory.",
  rights: "© 2026 NUBI Bar & Restaurant. All rights reserved.",
};

export const uiFr = {
  loading: "Chargement",
  hours: [
    { days: "Mardi — Jeudi", time: "18:00 — 01:00" },
    { days: "Vendredi — Samedi", time: "18:00 — 03:00" },
    { days: "Dimanche", time: "18:00 — 01:00" },
    { days: "Lundi", time: "Fermé" },
  ],
  reserveTable: "Réserver une table",
  viewCarte: "Voir la carte",
  allNews: "Tous les événements",
  backToCarte: "Retour à la carte",
  bannerEyebrow: "NUBI · Cotonou",
  bannerTitle: "Prenez",
  bannerAccent: "place.",
};

export type UiText = typeof uiFr;

export const uiEn: UiText = {
  loading: "Loading",
  hours: [
    { days: "Tuesday — Thursday", time: "6:00 pm — 1:00 am" },
    { days: "Friday — Saturday", time: "6:00 pm — 3:00 am" },
    { days: "Sunday", time: "6:00 pm — 1:00 am" },
    { days: "Monday", time: "Closed" },
  ],
  reserveTable: "Book a table",
  viewCarte: "See the menu",
  allNews: "All events",
  backToCarte: "Back to the menu",
  bannerEyebrow: "NUBI · Cotonou",
  bannerTitle: "Take",
  bannerAccent: "your seat.",
};

export const langFr = {
  switcherAria: "Changer de langue",
  french: "Français",
  english: "English",
};

export type LangText = typeof langFr;

export const langEn: LangText = {
  switcherAria: "Change language",
  french: "Français",
  english: "English",
};
