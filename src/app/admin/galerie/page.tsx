import type { Metadata } from "next";

import { GalerieScreen } from "./screen";

/* La garde d'accès est dans `layout.tsx` : cette page ne teste rien, elle
   habille l'onglet et rend la console invisible aux moteurs. */
export const metadata: Metadata = {
  title: { absolute: "Galerie · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminGaleriePage() {
  return <GalerieScreen />;
}
