import type { Metadata } from "next";

import { TableauDeBordScreen } from "./screen";

export const metadata: Metadata = {
  title: { absolute: "Tableau de bord · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage() {
  return <TableauDeBordScreen />;
}
