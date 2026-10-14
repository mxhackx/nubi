import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import ReserveBand from "@/components/ReserveBand";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/Reveal";
import SpecularButton from "@/components/ui/SpecularButton";
import { CONTACT, HOURS, SPACES } from "@/lib/content";
import { CULTURE, ESPACES, LIEU, MANIFESTE, PRINCIPES } from "@/lib/maison";
import { UNIVERS } from "@/lib/univers";

export const metadata: Metadata = {
  title: "Découvrir NUBI — la maison, ses trois espaces",
  description:
    "Le manifeste du NUBI, sa cuisine, sa musique, ses rencontres, et ses trois espaces à Togbin sur la Route des Pêches : les terrasses, le bar et la nuit, le restaurant gastronomique à venir.",
};

export default function DecouvrirPage() {
  return (
    <Subpage>
      <SubpageHero
        breadcrumb="Découvrir"
        eyebrow="NUBI · La maison"
        title="Un lieu. Une culture."
        lede="À Cotonou, sur la Route des Pêches, NUBI est un lieu pensé autour de la cuisine, de la musique, du design et de la rencontre. Une expérience cohérente, de l’assiette à l’atmosphère."
        image="/images/nubi-facade-plein-pied.webp"
        alt="La façade du NUBI, vue de plein pied"
        imagePosition="50% 80%"
      >
        <SpecularButton href="/book" size="md">
          Réserver une table
        </SpecularButton>
        <SpecularButton href="/carte" size="md" tone="line" accent="wine" textColor="#ffffff">
          Voir la carte
        </SpecularButton>
      </SubpageHero>

      {/* 01 — le manifeste et ses trois principes */}
      <Section
        id="esprit"
        heading={
          <SectionHeading
            eyebrow={`01 / ${MANIFESTE.eyebrow}`}
            title={MANIFESTE.title}
            display={false}
          />
        }
      >
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="space-y-5 leading-relaxed text-ink-soft">
            {MANIFESTE.paragraphs.map((paragraphe, index) => (
              <Reveal key={paragraphe} delay={index * 80}>
                <p>{paragraphe}</p>
              </Reveal>
            ))}
          </div>

          <ul>
            {PRINCIPES.map((principe, index) => (
              <Reveal as="li" key={principe.title} delay={index * 90}>
                <div className="flex gap-6 border-t border-[var(--color-line)] py-6">
                  <span className="eyebrow w-6 shrink-0 pt-1 text-[0.625rem]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[1.35rem]">{principe.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{principe.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </Section>

      {/* 02 — les trois espaces, dans l'ordre de la visite */}
      <Section
        id="espaces"
        heading={
          <SectionHeading
            eyebrow="02 / Les espaces"
            title="Une maison, trois ambiances."
            lede="On entre par la terrasse, on repasse au comptoir, et la salle à part viendra dans la continuité. Chaque espace garde son rythme."
            display
          />
        }
      >
        <div className="space-y-20 sm:space-y-24">
          {SPACES.map((space, index) => {
            const detail = ESPACES[space.slug];
            const envers = index % 2 === 1;

            return (
              <article key={space.slug} aria-labelledby={`espace-${space.slug}`}>
                <div className="grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-16">
                  <Reveal className={envers ? "lg:order-2" : ""}>
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)] shadow-[var(--shadow-photo)]">
                      <Image
                        src={space.image}
                        alt={space.alt}
                        fill
                        sizes="(max-width: 1023px) 87vw, 43vw"
                        className="object-cover"
                      />
                    </div>
                  </Reveal>

                  <div className={envers ? "lg:order-1" : ""}>
                    <Reveal>
                      <p className="eyebrow">
                        {space.number} · {space.name}
                      </p>
                    </Reveal>

                    <Reveal delay={70}>
                      <h3
                        id={`espace-${space.slug}`}
                        className="mt-4 flex flex-wrap items-baseline gap-x-3 text-[clamp(1.7rem,3.4vw,2.3rem)]"
                      >
                        {space.teaser}
                        {space.status === "soon" && (
                          <span className="rounded-[4px] border border-[var(--color-wine)] px-1.5 py-0.5 font-[family-name:var(--font-sans)] text-[0.625rem] font-medium uppercase tracking-[0.14em] text-wine">
                            Bientôt
                          </span>
                        )}
                      </h3>
                    </Reveal>

                    <div className="mt-6 space-y-4 leading-relaxed text-ink-soft">
                      {detail.paragraphs.map((paragraphe, pIndex) => (
                        <Reveal key={paragraphe} delay={100 + pIndex * 60}>
                          <p>{paragraphe}</p>
                        </Reveal>
                      ))}
                    </div>

                    {/* Le bloc propre à l'espace : les heures de la terrasse,
                        le rythme de la nuit, les principes du restaurant. */}
                    <Reveal delay={180}>
                      <div className="mt-9 border-t border-[var(--color-line)] pt-7">
                        <p className="eyebrow">{detail.detail.eyebrow}</p>
                        <h4 className="mt-3 text-[1.3rem]">{detail.detail.title}</h4>

                        <dl className="mt-5 space-y-5">
                          {detail.detail.items.map((item) => (
                            <div key={item.title} className="grid gap-2 sm:grid-cols-[7rem_1fr] sm:gap-6">
                              <dt className="pt-0.5 text-[0.8125rem] font-medium tracking-[0.08em] text-wine uppercase">
                                {item.label}
                              </dt>
                              <dd>
                                <p className="text-[0.9375rem] font-medium">{item.title}</p>
                                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                                  {item.text}
                                </p>
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </Reveal>

                    {/* La page de l'univers prend le relais : elle a ses
                        moments, sa galerie et ce qui s'y commande. */}
                    <Reveal delay={230}>
                      <Link
                        href={space.route}
                        className="navlink mt-8 inline-block text-sm font-medium text-ink"
                      >
                        Découvrir {UNIVERS[space.slug].navLabel.toLowerCase()}
                      </Link>
                    </Reveal>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Section>

      {/* 03 — la cuisine, et son lien avec la carte */}
      <Section
        id="cuisine"
        heading={<SectionHeading eyebrow={`03 / ${CULTURE.eyebrow}`} title={CULTURE.title} />}
        aside={
          <Link href="/carte" className="navlink font-medium text-ink">
            Découvrir la carte
          </Link>
        }
      >
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="space-y-5 leading-relaxed text-ink-soft">
            {CULTURE.paragraphs.map((paragraphe, index) => (
              <Reveal key={paragraphe} delay={index * 80}>
                <p>{paragraphe}</p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)] shadow-[var(--shadow-photo)]">
              <Image
                src="/images/plateau-fruits-mer-partage.webp"
                alt="Plateau de fruits de mer partagé au NUBI"
                fill
                sizes="(max-width: 1023px) 87vw, 40vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </Section>

      {/* 04 — l'adresse et les heures, les mêmes qu'au pied de page */}
      <Section
        id="adresse"
        heading={<SectionHeading eyebrow={`04 / ${LIEU.eyebrow}`} title={LIEU.title} lede={LIEU.lead} />}
      >
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1fr_0.8fr_1fr] lg:gap-12">
          <Reveal>
            <div>
              <p className="eyebrow text-[0.625rem]">Adresse</p>
              <address className="mt-4 text-sm leading-relaxed not-italic">
                {CONTACT.street}
                <br />
                <span className="text-ink-soft">
                  {CONTACT.district}, {CONTACT.city}, {CONTACT.country}
                </span>
              </address>
              <a
                href={CONTACT.maps}
                target="_blank"
                rel="noreferrer"
                className="navlink mt-4 inline-block text-sm font-medium text-ink"
              >
                Voir l’itinéraire
              </a>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div>
              <p className="eyebrow text-[0.625rem]">Horaires</p>
              <dl className="mt-4 space-y-2 text-sm">
                {HOURS.map((slot) => (
                  <div key={slot.days} className="flex justify-between gap-6">
                    <dt className="text-ink-soft">{slot.days}</dt>
                    <dd className={slot.time === "Fermé" ? "text-ink-soft" : ""}>{slot.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          <Reveal delay={140}>
            <div>
              <p className="eyebrow text-[0.625rem]">Joindre</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <a href={`tel:${CONTACT.phoneDial}`} className="navlink">
                    {CONTACT.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${CONTACT.email}`} className="navlink">
                    {CONTACT.email}
                  </a>
                </li>
                <li>
                  <a href={CONTACT.instagram} target="_blank" rel="noreferrer" className="navlink">
                    Instagram
                  </a>
                </li>
                <li>
                  <Link href="/privatisation" className="navlink">
                    Privatisation
                  </Link>
                </li>
              </ul>
            </div>
          </Reveal>
        </div>
      </Section>

      <ReserveBand />
    </Subpage>
  );
}
