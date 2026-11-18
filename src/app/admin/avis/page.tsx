import type { Metadata } from "next";

import { AvisScreen } from "./screen";

export const metadata: Metadata = {
  title: { absolute: "Avis · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminAvisPage() {
  return <AvisScreen />;
}
