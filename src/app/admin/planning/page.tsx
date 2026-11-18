import type { Metadata } from "next";

import { PlanningScreen } from "./screen";

/*                          CONSOLE — PLANNING                                 */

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
