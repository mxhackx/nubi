import type { Metadata } from "next";

import { CarteScreen } from "./screen";

export const metadata: Metadata = {
  title: { absolute: "Carte · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminCartePage() {
  return <CarteScreen />;
}
