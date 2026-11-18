import type { Metadata } from "next";

import { ReservationsScreen } from "./screen";

/*                        CONSOLE — RÉSERVATIONS                              */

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
