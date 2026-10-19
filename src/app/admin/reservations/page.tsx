import type { Metadata } from "next";

import { ReservationsScreen } from "./screen";

/* -------------------------------------------------------------------------- */
/*                        CONSOLE — RÉSERVATIONS                              */
/* -------------------------------------------------------------------------- */
/*
 * La page est un serveur pour une seule raison : `metadata`. Le titre doit
 * dire « Réservations · Administration NUBI » dans l'onglet et la console
 * entière reste exclue de l'index ; l'écriture de `robots` est répétée ici
 * parce qu'un `robots` de layout n'hérite pas sur les segments enfants.
 *
 * Tout le reste — filtres, liste, fiche — est dans `screen.tsx`.
 */

export const metadata: Metadata = {
  title: {
    absolute: "Réservations · Administration NUBI",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminReservationsPage() {
  return <ReservationsScreen />;
}
