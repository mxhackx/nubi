import type { Metadata } from "next";
import Stub from "@/components/Stub";

export const metadata: Metadata = {
  title: "Réserver — NUBI",
  description: "Réserver une table au NUBI, à Togbin sur la Route des Pêches, à Cotonou.",
};

export default function ReservePage() {
  return (
    <Stub
      eyebrow="Réservations"
      title="Réserver une table"
      lede="Le formulaire de réservation en ligne est en cours de branchement sur la maison. En attendant, le téléphone et WhatsApp répondent plus vite qu’un formulaire."
      points={[
        "Une table, une heure, un prénom : c’est tout ce qu’on demande au téléphone.",
        "Pour les groupes et les grandes tablées, écrivez-nous, on cale l’organisation ensemble.",
        "Ouvert du mardi au dimanche à partir de 18:00, jusqu’à 3h le week-end.",
      ]}
    />
  );
}
