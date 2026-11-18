import type { Metadata } from "next";

import { EspacesScreen } from "./screen";

export const metadata: Metadata = {
  title: { absolute: "Espaces · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminEspacesPage() {
  return <EspacesScreen />;
}
