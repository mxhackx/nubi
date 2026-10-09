import type { Metadata } from "next";
import Stub from "@/components/Stub";

export const metadata: Metadata = {
  title: "Privatiser — NUBI",
  description: "Privatiser le NUBI pour un anniversaire, un lancement ou un dîner de groupe.",
};

export default function PrivatisationPage() {
  return (
    <Stub
      eyebrow="Privatisation"
      title="Prendre le lieu entier"
      lede="Anniversaires, lancements, dîners de travail : la terrasse, le bar et la salle se ferment au public et se dressent pour une seule occasion. Le devis se construit avec vous, pas depuis une grille."
      points={[
        "Terrasse, bar et salle fermés au public, dressés pour une seule occasion.",
        "Carte écrite pour l’événement, service dédié, horaire au choix.",
        "Devis construit avec vous, après une visite du lieu.",
      ]}
    />
  );
}
