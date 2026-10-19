import type { Metadata } from "next";

import { CarteScreen } from "./screen";

/* La garde d'accès est dans `layout.tsx` : cette page ne teste rien, elle
   habille l'onglet et rend la carte invisible aux moteurs. */
export const metadata: Metadata = {
  title: { absolute: "Carte · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminCartePage() {
  return <CarteScreen />;
}
