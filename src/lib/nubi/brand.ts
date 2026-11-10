/* =========================================================
   NUBI — IDENTITÉ ET INFORMATIONS DU LIEU

   Source unique des coordonnées, horaires et navigations.
   Ces valeurs reprennent la charte graphique et les informations
   déjà publiées du lieu ; une seule page doit les porter.

   La baseline se dit en français depuis le 2026-10-22 (« les textes en
   anglais mets les en francais »). « Nightlife » devient « Club » : le mot
   est français, il nomme la troisième porte du lieu, et il est court — la
   ligne se termine à droite du pied de hero (« Vie nocturne » aurait fait
   trois lettres de plus sur une ligne alignée à droite). La plaque
   WhatsApp qui la frôlait à 1 440 px est retirée le 2026-10-29 ; le mot
   reste court pour la composition.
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

/* LA SEMAINE, UNE SEULE FOIS (2026-11-05). L'affichage des horaires (`HOURS`)
   et le statut « ouvert ce soir » de l'accueil se calculent tous deux d'ici :
   changer une heure ou un jour de fermeture se fait sur cette seule table.
   L'index suit `Date.getDay()` : 0 = dimanche. */
export const SEMAINE: readonly ({ ouvre: string; ferme: string } | null)[] = [
  { ouvre: "18:00", ferme: "01:00" }, // dimanche
  null, // lundi
  { ouvre: "18:00", ferme: "01:00" }, // mardi
  { ouvre: "18:00", ferme: "01:00" }, // mercredi
  { ouvre: "18:00", ferme: "01:00" }, // jeudi
  { ouvre: "18:00", ferme: "03:00" }, // vendredi
  { ouvre: "18:00", ferme: "03:00" }, // samedi
];

export const NOMS_DES_JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

/* Les jours se lisent du mardi au lundi, les jours consécutifs aux mêmes
   heures se regroupent (« Mardi — Jeudi »), et les fermetures passent en
   dernier. */
function regrouperLaSemaine() {
  const ordre = [2, 3, 4, 5, 6, 0, 1];
  const libelle = (jour: number) => {
    const h = SEMAINE[jour];
    return h ? `${h.ouvre} — ${h.ferme}` : "Fermé";
  };
  const groupes: { days: string; time: string }[] = [];
  const fermes: number[] = [];
  let debut = -1;

  ordre.forEach((jour, i) => {
    if (!SEMAINE[jour]) {
      fermes.push(jour);
      return;
    }
    if (debut === -1) debut = i;
    const suivant = ordre[i + 1];
    if (suivant === undefined || !SEMAINE[suivant] || libelle(suivant) !== libelle(jour)) {
      const premier = NOMS_DES_JOURS[ordre[debut]];
      const dernier = NOMS_DES_JOURS[jour];
      groupes.push({ days: premier === dernier ? premier : `${premier} — ${dernier}`, time: libelle(jour) });
      debut = -1;
    }
  });

  for (const jour of fermes) groupes.push({ days: NOMS_DES_JOURS[jour], time: "Fermé" });
  return groupes;
}

export const HOURS = regrouperLaSemaine();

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
  /* 2026-11-04 — un seul violet, et une nuance de violet (#8e4fd8) à la place du rose. */
  or: "#8B17D4",
  lumiere: "#8E4FD8",

  /* Néons — la griffe (violet mesuré sur les façades de nuit, 2026-10-06) */
  violet: "#8B17D4",
  violetClair: "#8B17D4",
  violetProfond: "#2a0b3f",
  neon: "#A83BF0",
  neonClair: "#C9A4F2",
  vert: "#2a0b3f",
  vertProfond: "#0C0620",

  /* Terrasse et piste — l'envers bleu du décor */
  ciel: "#2D7F9D",
  cielClair: "#8E4FD8",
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
