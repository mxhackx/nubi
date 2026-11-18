"use client";

import dynamic from "next/dynamic";

/* Réservation rapide : chargée après la page, hors du rendu serveur */
export const ReservationRapide = dynamic(
  () => import("./reservation-rapide").then((module) => module.ReservationRapide),
  { ssr: false }
);
