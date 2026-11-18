import type { Metadata } from "next";

import { GalerieScreen } from "./screen";

export const metadata: Metadata = {
  title: { absolute: "Galerie · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminGaleriePage() {
  return <GalerieScreen />;
}
