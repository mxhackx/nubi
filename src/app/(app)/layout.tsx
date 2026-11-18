import type { Metadata } from "next";
import { Footer } from "./components/footer";
import { Header } from "./components/header";
import { Grain } from "./components/nubi-ui";
import { ReservationRapide } from "./components/reservation-rapide-lazy";
import { pageMeta } from "@/lib/nubi/site";
import {
  NubiJauge,
  NubiOuverture,
  NubiTraversee,
} from "./components/nubi-ouverture";

export const metadata: Metadata = pageMeta("accueil");

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="nubi-site flex min-h-screen flex-col bg-noir text-ivoire">
      <Grain />
      <NubiJauge />
      <NubiTraversee />
      <NubiOuverture />

      <ReservationRapide />

      <Header />

      <div className="relative flex flex-1 flex-col">
        <div className="flex-1">{children}</div>
        <Footer />
      </div>
    </div>
  );
}
