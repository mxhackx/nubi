import { SEMAINE } from "@/lib/nubi/brand";
import type { SpaceType as ReservationSpace } from "@/lib/nubi/api";

export type SpaceType = "terrasse" | "gastro" | "boite";

export const SPACE_API_VALUES: Record<SpaceType, ReservationSpace> = {
  terrasse: "TERRASSE",
  gastro: "RESTAURANT",
  boite: "BOITE",
};

export interface Espace {
  id: SpaceType;
  label: string;
  description: string;

  ouvert: boolean;
}

export const ESPACES: Array<Espace> = [
  {
    id: "terrasse",
    label: "Les terrasses",
    description: "Un espace extérieur, calme et convivial.",
    ouvert: true,
  },
  {
    id: "gastro",
    label: "Restaurant gastronomique",
    description: "Notre espace gastronomique principal.",
    ouvert: false,
  },
  {
    id: "boite",
    label: "Boîte de nuit",
    description: "Une ambiance nocturne, musicale et festive.",
    ouvert: true,
  },
];

export const ESPACES_OUVERTS: Array<Espace> = ESPACES.filter(
  (espace) => espace.ouvert
);

export const ESPACES_FERMES_API = ESPACES.filter(
  (espace) => !espace.ouvert
).map((espace) => SPACE_API_VALUES[espace.id]);

const enMinutes = (heure: string) => {
  const [h, m] = heure.split(":").map(Number);

  return h * 60 + m;
};

const enHeure = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const REGLAGE_DES_CRENEAUX: Record<SpaceType, { debutMini: number; marge: number }> = {
  terrasse: { debutMini: 0, marge: 120 },
  gastro: { debutMini: 0, marge: 120 },
  boite: { debutMini: 20 * 60, marge: 60 },
};

export function creneauxPour(espace: SpaceType, date?: string): string[] {
  const jour = date ? new Date(`${date}T12:00`).getDay() : 2;
  const horaire = SEMAINE[jour] ?? SEMAINE[2];

  if (!horaire) return [];

  const ouverture = enMinutes(horaire.ouvre);
  let fermeture = enMinutes(horaire.ferme);

  if (fermeture <= ouverture) fermeture += 24 * 60;

  const { debutMini, marge } = REGLAGE_DES_CRENEAUX[espace];
  const premier = Math.max(ouverture, debutMini);
  const derniere = fermeture - marge;
  const creneaux: string[] = [];

  for (let courant = premier; courant <= derniere; courant += 30) {
    creneaux.push(enHeure(courant));
  }

  return creneaux;
}

export function grouperCreneaux(creneaux: string[]): { titre: string; heures: string[] }[] {
  const moments = [
    { titre: "Début de soirée", heures: [] as string[] },
    { titre: "Soirée", heures: [] as string[] },
    { titre: "Nuit", heures: [] as string[] },
  ];

  for (const creneau of creneaux) {
    const minutes = enMinutes(creneau);
    const rang = minutes < 6 * 60 || minutes >= 23 * 60 ? 2 : minutes < 20 * 60 ? 0 : 1;

    moments[rang].heures.push(creneau);
  }

  return moments.filter((moment) => moment.heures.length > 0);
}

export const MAX_ONLINE_GUESTS = 10;
