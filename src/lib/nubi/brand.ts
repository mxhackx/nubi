/* =========================================================
   NUBI — IDENTITÉ ET INFORMATIONS DU LIEU

   Source unique des coordonnées, horaires et navigations.
   Ces valeurs reprennent la charte graphique et les informations
   déjà publiées du lieu ; une seule page doit les porter.

   La baseline se dit en français depuis le 2026-10-22 (« les textes en
   anglais mets les en francais »). « Nightlife » devient « Club » : le mot
   est français, il nomme la troisième porte du lieu, et il est court — la
   ligne se termine à droite du pied de hero, sous le bouton WhatsApp
   flottant, qui mange ses 24 derniers pixels à 1440 px de large (bordure
   gauche du bouton : 1337 ; bord droit de la ligne : 1361, et ce bord ne
   bouge pas quand le texte raccourcit, la ligne est alignée à droite).
   Le recouvrement est antérieur à la traduction ; le traduire mot à mot
   (« Vie nocturne ») n'aurait fait que cacher trois lettres de plus.
========================================================= */

export const NUBI = {
  name: "NUBI",
  baseline: "Bar · Restaurant · Club",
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

/* Le site ne montre qu'une sélection : la carte complète, avec toutes ses
   références, se lit sur le site du bar. Le lien se parcourt dans l'onglet
   actuel — le visiteur revient en arrière, il ne perd pas la page. */
export const FULL_MENU_URL = "https://nubibar.com";

export const HOURS = [
  { days: "Mardi — Jeudi", time: "18:00 — 01:00" },
  { days: "Vendredi — Samedi", time: "18:00 — 03:00" },
  { days: "Dimanche", time: "18:00 — 01:00" },
  { days: "Lundi", time: "Fermé" },
] as const;

/* Palette du lieu — pour les styles inline (dégradés, halos, SVG) que les
   classes utilitaires ne couvrent pas. Elle reprend exactement les tokens
   de `globals.css` : les anciens noms de la charte dorée/verte restent
   servis, basculés sur la nouvelle famille.

   Deux règles de substitution :
   · le VERT devient le violet des néons ;
   · l'OR ne devient pas du blanc — une page d'un seul blanc sur noir serait
     monochrome. Il devient la couleur du lieu (violet), et `lumiere` son
     contre-jour bleu. La glace garde ses deux reflets à elle, `nacre`
     tiède et `argent` bleuté, pour les filets et les surfaces.

   Ces valeurs sont celles des fonds sombres ; sur une surface claire,
   `globals.css` inverse les rôles des classes utilitaires. */
export const COLORS = {
  /* Noirs — le ciel, pas un gris */
  noir: "#0A0A0B",
  noirProfond: "#050505",
  panneau: "#121011",

  /* Glaces — deux reflets d'une même surface */
  ivoire: "#EEF3F7",
  ivoireEteint: "#D2D9DC",
  blanc: "#EEF3F7",
  perle: "#D2D9DC",
  nacre: "#EAE4D7",
  argent: "#CDD8E2",
  or: "#B155DD",
  lumiere: "#46BCE4",

  /* Néons — la griffe (violet mesuré sur les façades de nuit, 2026-10-06) */
  violet: "#8B17D4",
  violetClair: "#B155DD",
  violetProfond: "#130932",
  neon: "#CA16F6",
  neonClair: "#DE7BEA",
  vert: "#130932",
  vertProfond: "#0C0620",

  /* Terrasse et piste — l'envers bleu du décor */
  ciel: "#2D7F9D",
  cielClair: "#46BCE4",
  cielProfond: "#1B4A5C",
  nuit: "#0D1329",
  nuitProfond: "#060A18",

  /* Neutres mauves levés dans les ombres de la façade */
  mauve: "#876C8B",
  mauveClair: "#BFADB3",

  /* Rouge — les tables gastro */
  rouge: "#C84338",
  rougeProfond: "#7A2620",
  rougeClair: "#D9614F",
  rougeVin: "#840D1D",
} as const;

export const NAV = {
  main: [
    { name: "Accueil", href: "/" },
    { name: "La carte", href: "/carte" },
    { name: "À la une", href: "/blog" },
    { name: "Contact", href: "/contact" },
    { name: "À propos", href: "/about" },
  ],
  /* L'ordre de visite du lieu : dehors d'abord, puis la salle, puis la nuit.
     Le même ordre partout où les trois espaces se suivent (accueil, header,
     drawer, pied de page, carte, réservation, privatisation). */
  experiences: [
    { name: "Les terrasses", href: "/terrasse", number: "01" },
    {
      name: "Restaurant gastronomique",
      href: "/restaurant",
      number: "02",
    },
    { name: "La boîte de nuit", href: "/club", number: "03" },
  ],
} as const;

export const RESERVE_HREF = "/book";
