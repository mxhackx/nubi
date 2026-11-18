/* Nubi — identité et informations du lieu */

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
  instagram: "https://www.instagram.com/nubi.bar",
  mapsQuery: "NUBI, Togbin, Route des Pêches, Cotonou, Benin",
} as const;

export const FULL_MENU_URL = "/menu";

export const SEMAINE: readonly ({ ouvre: string; ferme: string } | null)[] = [
  { ouvre: "17:30", ferme: "01:00" }, // dimanche
  { ouvre: "18:00", ferme: "01:00" }, // lundi
  { ouvre: "18:00", ferme: "01:00" }, // mardi
  { ouvre: "18:00", ferme: "01:00" }, // mercredi
  { ouvre: "18:00", ferme: "01:00" }, // jeudi
  { ouvre: "18:00", ferme: "03:00" }, // vendredi
  { ouvre: "18:00", ferme: "03:00" }, // samedi
];

export const NOMS_DES_JOURS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

function regrouperLaSemaine() {
  const ordre = [1, 2, 3, 4, 5, 6, 0];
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
  or: "#8B17D4",
  lumiere: "#8E4FD8",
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
  mauve: "#876C8B",
  mauveClair: "#BFADB3",
  /* Rouge — les tables gastro */
  rouge: "#C84338",
  rougeProfond: "#7A2620",
  rougeClair: "#D9614F",
  rougeVin: "#840D1D",
} as const;
