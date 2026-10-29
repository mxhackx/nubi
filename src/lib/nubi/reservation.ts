/* Le vocabulaire de la réservation, hors de toute page.

   La date, l'espace, l'heure et le nombre de couverts se choisissent sur
   `/book`, et maintenant aussi dans la porte de réservation rapide que le
   chrome pose en haut à droite. Ces quatre valeurs ne peuvent donc pas
   vivre dans le fichier d'une page : le nom de l'enum côté serveur, la liste
   des heures par espace et le plafond des dix couverts sont UNE table, lue
   par les deux portes. Deux listes recopiées finissent par dire des heures
   différentes — et une réservation rapide qui propose 02:00 à la terrasse
   n'est pas rapide, elle est fausse.

   Les libellés et les descriptions suivent l'ordre de visite du lieu (loi du
   2026-10-19) : dehors d'abord, puis la salle, puis la nuit. */

import type { SpaceType as ReservationSpace } from "@/lib/nubi/api";

/** L'identifiant d'un espace tel que le front le nomme. */
export type SpaceType = "terrasse" | "gastro" | "boite";

/* L'API enregistre l'espace avec les valeurs de l'enum côté serveur. */
export const SPACE_API_VALUES: Record<SpaceType, ReservationSpace> = {
  terrasse: "TERRASSE",
  gastro: "RESTAURANT",
  boite: "BOITE",
};

export interface Espace {
  id: SpaceType;
  label: string;
  description: string;
}

export const ESPACES: Array<Espace> = [
  {
    id: "terrasse",
    label: "Les terrasses",
    description: "Un espace extérieur, calme et convivial.",
  },
  {
    id: "gastro",
    label: "Restaurant gastronomique",
    description: "Notre espace gastronomique principal.",
  },
  {
    id: "boite",
    label: "Boîte de nuit",
    description: "Une ambiance nocturne, musicale et festive.",
  },
];

/* Les heures ouvertes par espace. C'est la seule source des deux : `/book`
   et la réservation rapide rendent la même rangée, au créneau près. */
export const TIME_SLOTS: Record<SpaceType, string[]> = {
  terrasse: [
    "12:00",
    "12:30",
    "13:00",
    "13:30",
    "14:00",
    "14:30",
    "19:00",
    "19:30",
    "20:00",
    "20:30",
    "21:00",
  ],
  gastro: [
    "12:00",
    "12:30",
    "13:00",
    "13:30",
    "14:00",
    "14:30",
    "19:00",
    "19:30",
    "20:00",
    "20:30",
    "21:00",
    "21:30",
  ],
  boite: [
    "20:00",
    "20:30",
    "21:00",
    "21:30",
    "22:00",
    "22:30",
    "23:00",
    "23:30",
    "00:00",
    "00:30",
    "01:00",
  ],
};

/* La réservation en ligne s'arrête à dix couverts. Au-delà, la table ne se
   prend pas sur le site : elle se négocie avec l'équipe. C'est la
   privatisation — aucune ligne en base, aucun acompte en ligne. */
export const MAX_ONLINE_GUESTS = 10;
