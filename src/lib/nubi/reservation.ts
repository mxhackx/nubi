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

  /* L'espace prend-il des réservations aujourd'hui ?

     LOI DU 2026-10-29 — « ça ne devrait pas être possible de réserver ou
     privatiser sur le restaurant gastro ». La table gastronomique prépare
     son ouverture (`/restaurant` le dit, et le site le dit depuis le
     2026-10-27) : elle reste dans cette table — son nom, son icône, ses
     heures — mais fermée, elle sort des deux portes de réservation, et le
     serveur la refuse. Le jour où elle sert, on repasse ce drapeau à `true`
     et rien d'autre ne bouge. */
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

/* Ce que les deux portes de réservation rendent : `/book` et la réservation
   rapide lisent CETTE liste, jamais `ESPACES` — sinon une carte fermée
   revient dans le parcours au premier écran qui recopie la table. */
export const ESPACES_OUVERTS: Array<Espace> = ESPACES.filter(
  (espace) => espace.ouvert
);

/* Ce que le serveur refuse, dans les valeurs de son enum. Une route de
   réservation ne se protège pas par l'écran qui l'appelle : `POST
   /api/reservations` et le contrôle de disponibilité lisent cette liste, et
   une URL forgée sur un espace fermé tombe comme les autres. */
export const ESPACES_FERMES_API = ESPACES.filter(
  (espace) => !espace.ouvert
).map((espace) => SPACE_API_VALUES[espace.id]);

/* Les heures ouvertes par espace. C'est la seule source des deux : `/book`
   et la réservation rapide rendent la même rangée, au créneau près. Les
   heures de la table gastronomique restent écrites pour le jour de son
   ouverture : c'est `ouvert` qui la retire, pas cette table. */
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
