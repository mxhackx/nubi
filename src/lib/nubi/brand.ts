/* =========================================================
   NUBI — IDENTITÉ ET INFORMATIONS DU LIEU

   Source unique des coordonnées, horaires et navigations. Le vocabulaire
   reprend les mots que le lieu emploie lui-même publiquement : « Bar &
   Restaurant », « cocktails signatures », « cuisine savoureuse », une
   carte internationale, et cette formule qu'il a employée le soir de son
   ouverture — « Une soirée NUBI, tout simplement. »
========================================================= */

export const NUBI = {
  name: "NUBI",
  baseline: "Bar & Restaurant · Nightlife",
  pitch:
    "NUBI est un bar et restaurant de Cotonou : cocktails signatures, cuisine internationale, terrasse ouverte sur le large, et la nuit qui prend le relais au comptoir.",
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
  instagram: "https://www.instagram.com/nubi.bar",
  mapsQuery: "NUBI, Togbin, Route des Pêches, Cotonou, Benin",
} as const;

/* Le site ne montre qu'une sélection de la carte : toutes les références
   vivent sur le site du bar. */
export const FULL_MENU_URL = "https://nubibar.com";

/* Palette mesurée dans les photos du lieu, pour les styles inline
   (dégradés, liserés, SVG) que les classes utilitaires ne couvrent pas.
   Elle reprend trait pour trait les tokens de globals.css : le doré et le
   vert de la charte n'y figurent pas, ils ne se photographient nulle part. */
export const COLORS = {
  /* Noirs : le ciel de Cotonou, pas un gris. */
  noir: "#0A0A0B",
  noirProfond: "#050505",
  panneau: "#121011",
  ombre: "#2A2222",
  cuir: "#51422E",

  /* Blancs : froids et voilés, comme le ciel de la terrasse. */
  ivoire: "#EEF3F7",
  blanc: "#EEF3F7",
  perle: "#D2D9DC",
  brume: "#B09F95",
  lin: "#9AACAF",
  ivoireEteint: "#D2D9DC",

  /* Chaleur : l'orange du tungstène, des assiettes et de la braise. */
  feu: "#EA622C",
  terre: "#C77035",

  /* Terrasse : le grès du sol. */
  sable: "#D5BCA1",
  sableProfond: "#AF6D48",

  /* Rouge : le tapis du photocall et la grenadine du cocktail. */
  rouge: "#C84338",
  rougeProfond: "#7A2620",
  rougeClair: "#D9614F",
  rougeVin: "#840D1D",
  brique: "#AD4C2E",
  rose: "#D19C96",
  fuchsia: "#B72537",

  /* Néon : le tube « NUBI BAR », et le mur bleu-violet qu'il éclaire. */
  violet: "#8127CB",
  violetClair: "#B98CE8",
  violetProfond: "#130932",
  neon: "#CA16F6",
  neonClair: "#DE7BEA",
  neonProfond: "#64378D",

  /* Le bleu de la salle et de la mer, l'envers du décor violet. */
  electrique: "#0772EF",
  ciel: "#2D7F9D",
  cielClair: "#46BCE4",
  cielProfond: "#1B4A5C",
  nuit: "#0D1329",
  nuitProfond: "#060A18",

  /* Neutres levés dans les reflets mauves des façades de nuit. */
  mauve: "#876C8B",
  mauveClair: "#BFADB3",
  mauvePale: "#D1C6C4",
} as const;

/* Les trois univers, dans l'ordre de la navigation. Les libellés viennent
   de la dictionnaire : ce tableau ne porte que le chemin. */
export const NAV = {
  experiences: [
    { href: "/restaurant", number: "01" },
    { href: "/terrasse", number: "02" },
    { href: "/club", number: "03" },
  ],
} as const;

export const RESERVE_HREF = "/book";
