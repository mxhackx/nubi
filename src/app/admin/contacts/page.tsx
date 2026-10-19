import type { Metadata } from "next";

import { ContactsScreen } from "./screen";

/* La garde d'accès est dans `layout.tsx` : cette page ne teste rien, elle
   habille l'onglet et rend la messagerie invisible aux moteurs. */
export const metadata: Metadata = {
  title: { absolute: "Contacts · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminContactsPage() {
  return <ContactsScreen />;
}
