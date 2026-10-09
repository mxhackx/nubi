import Image from "next/image";
import Reveal from "./Reveal";
import SpecularButton from "./ui/SpecularButton";
import { CONTACT, HOURS } from "@/lib/content";

export default function Hero() {
  return (
    <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24">
      <div className="shell grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-14">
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

        <Reveal delay={140} className="relative">
          <figure className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-photo)]">
              <Image
                src="/images/nubi-nuit-illumine-3.webp"
                alt="Le NUBI de nuit, terrasses et façade illuminées"
                fill
                priority
                sizes="(max-width: 1023px) 92vw, 46vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-xs text-ink-soft">
              La terrasse du NUBI, une heure après le coucher du soleil.
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
