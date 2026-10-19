import type { Metadata } from "next";

import { AvisScreen } from "./screen";

/* La garde d'accès est dans `layout.tsx` : cette page ne teste rien, elle
   habille l'onglet et rend la file de modération invisible aux moteurs. */
export const metadata: Metadata = {
  title: { absolute: "Avis · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminAvisPage() {
  return <AvisScreen />;
}
