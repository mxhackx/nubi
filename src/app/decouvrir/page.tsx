import type { Metadata } from "next";
import Stub from "@/components/Stub";

export const metadata: Metadata = {
  title: "Découvrir NUBI",
  description: "L’histoire du NUBI, ses trois espaces et le restaurant gastronomique à venir.",
};

export default function DecouvrirPage() {
  return (
    <Stub
      eyebrow="La maison"
      title="Découvrir NUBI"
      lede="Cette page porte l’histoire du lieu : la maison de Togbin, les terrasses face à la Route des Pêches, le bar, la nuit, et le restaurant gastronomique qui s’ouvrira dans la continuité."
      points={[
        "Les terrasses, du coucher de soleil à la première partie de soirée.",
        "Le bar et ses cocktails signatures, puis la piste après minuit.",
        "Le restaurant gastronomique — bientôt, et en liste d’attente dès maintenant.",
      ]}
    />
  );
}
