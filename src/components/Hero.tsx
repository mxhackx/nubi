import Reveal from "./Reveal";
import AccordionGallery from "./ui/AccordionGallery";
import SpecularButton from "./ui/SpecularButton";
import { CONTACT, HOURS } from "@/lib/content";

export default function Hero() {
  /* Le hero occupe le premier écran et s'y centre : les blancs du haut et du
     bas sont les mêmes (py-28), donc la ligne de titre tombe à hauteur d'œil
     sous l'en-tête fixe au lieu de coller sous celui-ci. */
  return (
    <section className="relative flex min-h-[100svh] items-center py-28 sm:py-32">
      <div className="shell grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-16">
        <div>
          <Reveal>
            <p className="eyebrow">
              {CONTACT.district} · {CONTACT.city} — Bar, table et nuit
            </p>
          </Reveal>

          <Reveal delay={90}>
            <h1 className="face-display mt-6 text-[clamp(2.25rem,4.9vw,3.35rem)] leading-[1.08]">
              On vient pour un verre, on reste pour la nuit.
            </h1>
          </Reveal>

          <Reveal delay={170}>
            <p className="mt-7 max-w-xl text-[1.0625rem] leading-relaxed text-ink-soft">
              Des terrasses face à la Route des Pêches, un comptoir de cocktails signatures,
              une piste qui se remplit après minuit — et, bientôt, un restaurant gastronomique.
            </p>
          </Reveal>

          <Reveal delay={240}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <SpecularButton href="/reserver" size="lg">
                Réserver
              </SpecularButton>
              <SpecularButton href="/menu" size="lg" tone="line" accent="wine">
                Voir la carte
              </SpecularButton>
            </div>
          </Reveal>

          <Reveal delay={320}>
            <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-4 border-t border-[var(--color-line)] pt-6 text-sm">
              <div>
                <dt className="eyebrow text-[0.625rem]">Service</dt>
                <dd className="mt-1.5">
                  {HOURS[0].days.split(" — ")[0]} — {HOURS[1].days.split(" — ")[1]}, dès 18:00
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-[0.625rem]">Adresse</dt>
                <dd className="mt-1.5">
                  <a href={CONTACT.maps} target="_blank" rel="noreferrer" className="navlink">
                    {CONTACT.street}, {CONTACT.district}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-[0.625rem]">Réservations</dt>
                <dd className="mt-1.5">
                  <a href={`tel:${CONTACT.phoneDial}`} className="navlink">
                    {CONTACT.phoneDisplay}
                  </a>
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <Reveal delay={140}>
          <AccordionGallery
            items={[
              {
                image: "/images/nubi-nuit-illumine-3.webp",
                alt: "Le NUBI de nuit, terrasses et façade illuminées",
                label: "La terrasse",
                caption: "Une heure après le coucher du soleil.",
              },
            ]}
            ariaLabel="Le NUBI de nuit"
            breathe
            priority
            sizes="(max-width: 1023px) 92vw, 46vw"
            height={520}
            mobileHeight={400}
            radius={10}
            overlayColor="var(--veil-photo)"
          />
        </Reveal>
      </div>
    </section>
  );
}
