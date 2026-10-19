import type { Metadata } from "next";

import { NewsScreen } from "./screen";

/* La garde d'accès est dans `layout.tsx` : cette page ne teste rien, elle
   habille l'onglet et rend la console invisible aux moteurs. L'ancienne
   fiche, qui lisait la base côté serveur et ne proposait aucun geste, est
   rangée dans `.retired/2026-10-19-admin-nuit/` — elle n'a pas été
   supprimée. */
export const metadata: Metadata = {
  title: { absolute: "Actualités · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminNewsPage() {
  return <NewsScreen />;
}
