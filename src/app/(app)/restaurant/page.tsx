import { NUBI_IMAGES } from "@/lib/nubi/images";
import { PageHero } from "../components/nubi-ui";

export default function RestaurantPage() {
  return (
    <main className="nubi-jour nubi-table bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.evenementDecorFleurs}
        alt="La salle du NUBI, table dressée et bougies allumées"
        eyebrow="Restaurant gastronomique"
        title="Bientôt"
        accent="à table."

        texte="haut"
      />
    </main>
  );
}
