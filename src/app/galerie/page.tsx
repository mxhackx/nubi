import type { Metadata } from "next";
import Image from "next/image";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/Reveal";
import ReserveBand from "@/components/ReserveBand";
import { SERIES, TOTAL_PHOTOS } from "@/lib/galerie";

/* =========================================================
   LA GALERIE

   Cinq séries, la journée entière. On la regarde rangée, comme sur
   l'accueil : rien ne se déplie, aucun écran ne recouvre la page. La
   photo se voit à sa place, dans l'ordre du jour qui la prend.

   Le fond d'argent tient l'emplacement pendant le chargement : la
   grille ne bouge pas quand la photo arrive.
========================================================= */

export const metadata: Metadata = {
  title: "La galerie",
  description:
    "Les photos du NUBI à Cotonou : les terrasses de jour, la façade qui s'allume, le comptoir, la table et les soirées.",
};

export default function GaleriePage() {
  return (
    <Subpage>
      <SubpageHero
        breadcrumb="La galerie"
        eyebrow="NUBI · La galerie"
        title="Le lieu, en photos."
        lede="Quarante photos prises sur place, rangées en cinq séries. L'ordre suit la journée : les terrasses, la façade qui s'allume, le comptoir, la table, puis les soirées."
        image="/images/nubi-nuit-illumine-1.webp"
        alt="La façade du NUBI illuminée la nuit"
      />

      {SERIES.map((serie, index) => (
        <Section
          key={serie.slug}
          id={serie.slug}
          heading={
            <SectionHeading
              eyebrow={`${String(index + 1).padStart(2, "0")} / Galerie`}
              title={serie.title}
              lede={serie.lede}
              display
            />
          }
          aside={
            index === 0
              ? `${TOTAL_PHOTOS} photos, cinq séries, dans l'ordre de la journée. Aucune banque d'images.`
              : undefined
          }
        >
          <ul className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
            {serie.photos.map((photo, photoIndex) => (
              <Reveal
                as="li"
                key={photo.src}
                delay={(photoIndex % 4) * 60}
                className="argent relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-photo)]"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  loading={index === 0 && photoIndex < 4 ? "eager" : "lazy"}
                  sizes="(max-width: 639px) 45vw, (max-width: 1023px) 30vw, 21vw"
                  className="object-cover"
                />
              </Reveal>
            ))}
          </ul>
        </Section>
      ))}

      <ReserveBand />
    </Subpage>
  );
}
