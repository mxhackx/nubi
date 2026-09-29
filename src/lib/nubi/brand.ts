/* =========================================================
   NUBI — IDENTITÉ ET INFORMATIONS DU LIEU

   Source unique des coordonnées, horaires et navigations.
   Ces valeurs reprennent la charte graphique et les informations
   déjà publiées du lieu ; une seule page doit les porter.
========================================================= */

export const NUBI = {
  name: "NUBI",
  baseline: "Bar · Restaurant · Nightlife",
  pitch:
    "NUBI est une expérience nocturne premium où la gastronomie, les cocktails et le lifestyle fusionnent dans un univers élégant, sensuel et cinématographique.",
  legal: "NUBI® — Cotonou, Bénin",
} as const;

export const CONTACT = {
  address: {
    district: "Togbin",
    street: "Route des Pêches",
    city: "Cotonou",
    country: "Bénin",
    full: "Togbin · Route des Pêches · Cotonou · Bénin",
  },
  phoneDisplay: "+229 01 67 21 03 32",
  phoneDial: "+2290167210332",
  whatsapp: "2290167210332",
  email: "bonjour@nubi.bj",
  instagram: "https://www.instagram.com/nubi.cotonou",
  mapsQuery: "NUBI, Togbin, Route des Pêches, Cotonou, Benin",
} as const;

export const HOURS = [
  { days: "Mardi — Jeudi", time: "18:00 — 01:00" },
  { days: "Vendredi — Samedi", time: "18:00 — 03:00" },
  { days: "Dimanche", time: "18:00 — 01:00" },
  { days: "Lundi", time: "Fermé" },
] as const;

/* Charte graphique — palette officielle, pour les styles inline
   (dégradés, halos, SVG) que les classes utilitaires ne couvrent pas. */
export const COLORS = {
  noir: "#1C1B1A",
  noirProfond: "#141312",
  ivoire: "#F5F3EE",
  ivoireEteint: "#C8C3B9",
  or: "#D4A44B",
  lumiere: "#F1C75B",
  vert: "#18382D",
  vertProfond: "#10271F",
  rouge: "#A9444E",
  rougeProfond: "#5E1820",
  rougeClair: "#C15A65",
  /* Accents d'univers : ciel pour la terrasse, violet pour la boîte.
     Clair = texte sur fond sombre, profond = texte sur ivoire et halos. */
  ciel: "#6FA6C0",
  cielClair: "#A8CFE3",
  cielProfond: "#1F4658",
  violet: "#7C5FB8",
  violetClair: "#A78BE0",
  violetProfond: "#3B2560",
} as const;

export const NAV = {
  main: [
    { name: "Accueil", href: "/" },
    { name: "La carte", href: "/carte" },
    { name: "À la une", href: "/blog" },
    { name: "Contact", href: "/contact" },
    { name: "À propos", href: "/about" },
  ],
  experiences: [
    { name: "Restaurant", href: "/restaurant", number: "01" },
    { name: "Terrasse", href: "/terrasse", number: "02" },
    { name: "Boîte de nuit", href: "/club", number: "03" },
  ],
} as const;

export const RESERVE_HREF = "/book";
