import type { Metadata } from "next";

import { PlanningScreen } from "./screen";

/* -------------------------------------------------------------------------- */
/*                          CONSOLE — PLANNING                                 */
/* -------------------------------------------------------------------------- */
/*
 * Serveur pour `metadata` seulement ; la grille se lit et se manoeuvre côté
 * client, sur les mêmes routes gardées que le reste de la console.
 */

export const metadata: Metadata = {
  title: {
    absolute: "Planning · Administration NUBI",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPlanningPage() {
  return <PlanningScreen />;
}
