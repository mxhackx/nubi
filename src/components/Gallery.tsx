/* =========================================================
   Petite galerie : huit visuels rangés en deux files de quatre.

   Les images sont posées telles quelles, dans leur cadre. Rien ne
   se déplie, rien ne s'agrandit, aucun écran ne recouvre la page :
   la galerie se lit ici, ou elle ne se lit pas.
========================================================= */

import Image from "next/image";
import Reveal from "./Reveal";
import { GALLERY } from "@/lib/content";

export default function Gallery() {
  return (
    <section id="galerie" className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        {/* Le rang de tête se pile et se centre en portrait ; le titre à
            gauche et sa note à droite reviennent avec la place, à md. */}
        <div className="flex flex-col items-center gap-y-6 text-center md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4 md:text-left">
          <div>
            <Reveal>
              <p className="eyebrow">Galerie</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="face-display mt-5 text-[clamp(2.1rem,4.8vw,3.2rem)]">
                Le lieu, en huit images
              </h2>
            </Reveal>
          </div>
          <Reveal delay={140}>
            <p className="max-w-[18rem] text-sm leading-relaxed text-ink-soft">
              Prises sur place, jamais dans une banque d’images. L’ordre va du jour à la nuit.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4">
          {GALLERY.map((photo, index) => (
            <Reveal
              as="li"
              key={photo.src}
              delay={index * 60}
              className="argent relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-photo)]"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 1023px) 44vw, 21vw"
                className="object-cover"
              />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
