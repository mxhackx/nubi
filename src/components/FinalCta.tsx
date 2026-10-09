import Image from "next/image";
import Reveal from "./Reveal";
import GlassSurface from "./ui/GlassSurface";
import SpecularButton from "./ui/SpecularButton";
import { CONTACT } from "@/lib/content";

/* Le verre ne prend que sur un fond : ici, la façade en soirée passe sous
   la nappe dépolie, et le texte devient crème — seule exception du site,
   déjà posée sur les cartes d’événements. */
export default function FinalCta() {
  return (
    <section className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        <div className="relative overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)]">
          <Image
            src="/images/nubi-entree-soiree.webp"
            alt="L’entrée du NUBI, illuminée en soirée"
            fill
            sizes="(max-width: 1023px) 92vw, 88vw"
            className="object-cover"
          />

          <GlassSurface
            className="absolute inset-0"
            borderRadius={10}
            blur={7}
            displace={6}
            distortionScale={170}
            tint="var(--veil-plate)"
          />

          <div className="relative px-7 py-12 sm:px-12 sm:py-16">
            <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
              <div>
                <Reveal>
                  <p className="eyebrow text-brand-soft">
                    {CONTACT.district} · {CONTACT.street}
                  </p>
                </Reveal>
                <Reveal delay={80}>
                  <h2 className="mt-5 text-[clamp(2.3rem,5.6vw,3.6rem)] text-canvas">
                    Découvrir NUBI
                  </h2>
                </Reveal>
                <Reveal delay={140}>
                  <p className="mt-5 max-w-md leading-relaxed text-canvas/82">
                    L’histoire de la maison, ses trois espaces et la suite du programme — le
                    restaurant gastronomique — tiennent en une page.
                  </p>
                </Reveal>
              </div>

              <Reveal delay={200}>
                <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                  <SpecularButton href="/decouvrir" size="lg">
                    Découvrir NUBI
                  </SpecularButton>
                  <SpecularButton
                    href="/privatisation"
                    size="lg"
                    tone="line"
                    accent="wine"
                    textColor="#f2e6d8"
                  >
                    Privatiser le lieu
                  </SpecularButton>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
