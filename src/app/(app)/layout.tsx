import type { Metadata } from "next";
import { Footer, Header } from "./components/restaurant-ui";
import { Grain } from "./components/nubi-ui";
import { BoutonWhatsApp } from "./components/nubi-flotte";
import {
  NubiJauge,
  NubiOuverture,
  NubiTraversee,
} from "./components/nubi-ouverture";

export const metadata: Metadata = {
  title: {
    default: "NUBI — Bar · Restaurant · Nightlife à Cotonou",
    template: "%s · NUBI",
  },
  description:
    "NUBI est une expérience nocturne premium à Cotonou : gastronomie, cocktails signatures et vie nocturne dans un univers élégant et immersif.",
};

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-noir text-ivoire">
      <Grain />
      <NubiJauge />
      <NubiTraversee />
      <NubiOuverture />
      <BoutonWhatsApp />
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
