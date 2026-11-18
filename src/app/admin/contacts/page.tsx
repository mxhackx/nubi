import type { Metadata } from "next";

import { ContactsScreen } from "./screen";

export const metadata: Metadata = {
  title: { absolute: "Contacts · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminContactsPage() {
  return <ContactsScreen />;
}
