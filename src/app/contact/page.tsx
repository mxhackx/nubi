import type { Metadata } from "next";
import Link from "next/link";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/Reveal";
import SpecularButton from "@/components/ui/SpecularButton";
import ContactForm from "@/components/ContactForm";
import ReserveBand from "@/components/ReserveBand";
import { CONTACT, HOURS } from "@/lib/content";
import { CONTACT_PAGE } from "@/lib/contact";

const c = CONTACT_PAGE;

export const metadata: Metadata = {
  title: c.meta.title,
  description: c.meta.description,
};

/* L'incrustation Google Maps n'a pas Besoin d'une clé : l'URL de
   recherche convertie en sortie « embed » suffit. Si le réseau bloque
   l'iframe, le cartouche d'adresse en dessous reste lisible. */
const MAP_EMBED = `https://www.google.com/maps?q=${encodeURIComponent(
  "NUBI, Route des Pêches, Togbin, Cotonou, Bénin",
)}&z=15&output=embed`;

export default function ContactPage() {
  return (
    <Subpage>
      <SubpageHero
        breadcrumb="Contact"
        eyebrow={c.hero.eyebrow}
        title={c.hero.title}
        lede={c.hero.lede}
        image="/images/facade-nuit-2.webp"
        alt="La façade du NUBI illuminée, vue de nuit"
        imagePosition="50% 78%"
      >
        <SpecularButton href="/book" size="md">
          Réserver une table
        </SpecularButton>
        <SpecularButton
          href="/carte"
          size="md"
          tone="line"
          accent="wine"
          textColor="#ffffff"
        >
          Voir la carte
        </SpecularButton>
      </SubpageHero>

      {/* 01 — les trois façons de joindre la maison */}
      <Section
        id="coordonnees"
        heading={
          <SectionHeading
            eyebrow={c.coordonnees.eyebrow}
            title={c.coordonnees.title}
            lede={c.coordonnees.lede}
          />
        }
      >
        <ul className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-line)] bg-[var(--color-line)] sm:grid-cols-3">
          {[
            {
              label: c.coordonnees.trouver.label,
              note: c.coordonnees.trouver.note,
              lines: [CONTACT.street, `${CONTACT.district}, ${CONTACT.city}`],
              href: CONTACT.maps,
              action: c.coordonnees.trouver.action,
              external: true,
            },
            {
              label: c.coordonnees.appeler.label,
              note: c.coordonnees.appeler.note,
              lines: [CONTACT.phoneDisplay],
              href: `tel:${CONTACT.phoneDial}`,
              action: c.coordonnees.appeler.action,
              external: false,
            },
            {
              label: c.coordonnees.ecrire.label,
              note: c.coordonnees.ecrire.note,
              lines: [CONTACT.email, "Instagram · @nubi.cotonou"],
              href: `mailto:${CONTACT.email}`,
              action: c.coordonnees.ecrire.action,
              external: false,
            },
          ].map((alveole, index) => (
            <Reveal as="li" key={alveole.label} delay={index * 80}>
              <div className="flex h-full flex-col bg-surface-raised p-6">
                <p className="eyebrow text-[0.625rem]">{alveole.label}</p>
                <p className="mt-4 space-y-1 text-[0.9375rem] leading-relaxed">
                  {alveole.lines.map((ligne) => (
                    <span key={ligne} className="block">
                      {ligne}
                    </span>
                  ))}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{alveole.note}</p>
                <a
                  href={alveole.href}
                  {...(alveole.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="navlink mt-6 block w-fit text-sm font-medium text-ink"
                >
                  {alveole.action}
                </a>
              </div>
            </Reveal>
          ))}
        </ul>

        <Reveal delay={260}>
          <p className="mt-6 text-sm leading-relaxed text-ink-soft">
            Pour une table, la page{" "}
            <Link href="/book" className="navlink font-medium text-ink">
              Réserver
            </Link>{" "}
            compose votre demande en une minute. Au-delà de dix convives,{" "}
            <Link href="/privatisation" className="navlink font-medium text-ink">
              la privatisation
            </Link>{" "}
            prend le relais.
          </p>
        </Reveal>
      </Section>

      {/* 02 — les heures d'ouverture */}
      <Section
        id="horaires"
        heading={<SectionHeading eyebrow={c.horaires.eyebrow} title={c.horaires.title} />}
        aside={<p>{c.horaires.lede}</p>}
      >
        {/* Chaque ligne d'horaires est un item de la grille : une enveloppe
            en display:contents ne reçoit jamais de boîte, donc rien à réveler
            au scroll. Les heures arrivent avec le titre de la section. */}
        <dl className="grid gap-x-12 gap-y-4 sm:grid-cols-2">
          {HOURS.map((slot) => (
            <div
              key={slot.days}
              className="flex items-baseline justify-between gap-6 border-t border-[var(--color-line)] pt-4"
            >
              <dt className="text-[0.9375rem]">{slot.days}</dt>
              <dd className={`text-[0.9375rem] tabular-nums ${slot.time === "Fermé" ? "text-ink-soft" : ""}`}>
                {slot.time}
              </dd>
            </div>
          ))}
        </dl>

        <Reveal delay={300}>
          <p className="mt-8 text-sm leading-relaxed text-ink-soft">{c.horaires.note}</p>
        </Reveal>
      </Section>

      {/* 03 — la carte */}
      <Section
        id="adresse"
        heading={
          <SectionHeading
            eyebrow={c.carte.eyebrow}
            title={c.carte.title}
            lede={c.carte.lede}
          />
        }
      >
        <Reveal>
          <div className="overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)] shadow-[var(--shadow-photo)]">
            <iframe
              title={c.carte.iframeTitle}
              src={MAP_EMBED}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block h-[320px] w-full border-0 sm:h-[420px]"
            />
          </div>
        </Reveal>

        <div className="mt-7 flex flex-wrap items-start justify-between gap-6">
          <address className="text-sm leading-relaxed not-italic">
            <span className="block">{CONTACT.street}</span>
            <span className="block text-ink-soft">
              {CONTACT.district}, {CONTACT.city}, {CONTACT.country}
            </span>
          </address>
          <a
            href={CONTACT.maps}
            target="_blank"
            rel="noreferrer"
            className="navlink text-sm font-medium text-ink"
          >
            {c.carte.link}
          </a>
        </div>
      </Section>

      {/* 04 — le message */}
      <Section
        id="message"
        heading={
          <SectionHeading
            eyebrow={c.message.eyebrow}
            title={c.message.title}
            lede={c.message.lede}
          />
        }
      >
        <div className="max-w-3xl">
          <ContactForm />
        </div>
      </Section>

      <ReserveBand
        title={c.bandeau.title}
        lede={c.bandeau.lede}
        primary={c.bandeau.primary}
        secondary={c.bandeau.secondary}
      />
    </Subpage>
  );
}
