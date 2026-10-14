"use client";

/* =========================================================
   PRIVATISATION

   Copie reprise de la version en ligne du site (i18n/
   ns/privatisation.ts) : trois cadres, quatre étapes, un relais.
   Comme elle, cette page n'écrit rien en base et ne demande aucun
   acompte — elle compose une demande et l'ouvre sur WhatsApp.
   Le formulaire n'est qu'un pré-remplissage : trois champs, pas un
   tunnel.
========================================================= */

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import ReserveBand from "@/components/ReserveBand";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/Reveal";
import SpecularButton from "@/components/ui/SpecularButton";
import { CONTACT } from "@/lib/content";
import { PRIVATISATION, lienWhatsApp, messagePrivatisation } from "@/lib/reservation";

const SANS_FAUT = { convives: "", date: "", cadre: PRIVATISATION.cadres.items[0].name };

export default function PrivatisationPage() {
  const [demande, setDemande] = useState(SANS_FAUT);

  /* La date s'écrit comme elle se lit : le message part tel qu'il est affiché. */
  const dateLisible = demande.date
    ? new Date(`${demande.date}T12:00:00`).toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "";
  const message = messagePrivatisation({ ...demande, date: dateLisible });

  return (
    <Subpage>
      <SubpageHero
        breadcrumb="Privatisation"
        eyebrow={PRIVATISATION.hero.eyebrow}
        title={PRIVATISATION.hero.title}
        lede={PRIVATISATION.hero.lede}
        image="/images/evenement-table-fleurs.webp"
        imagePosition="50% 0%"
        alt="Table privée fleurie dressée pour une privatisation"
      >
        <SpecularButton href={lienWhatsApp(message)} size="md">
          {PRIVATISATION.relais.whatsapp}
        </SpecularButton>
        <SpecularButton
          href={`tel:${CONTACT.phoneDial}`}
          size="md"
          tone="line"
          accent="wine"
          textColor="#ffffff"
        >
          {CONTACT.phoneDisplay}
        </SpecularButton>
      </SubpageHero>

      {/* 01 — les trois cadres */}
      <Section
        heading={
          <SectionHeading
            eyebrow={`01 / ${PRIVATISATION.cadres.eyebrow}`}
            title={PRIVATISATION.cadres.title}
            lede={PRIVATISATION.cadres.lede}
            display
          />
        }
        aside={`Seuil : ${PRIVATISATION.hero.seuil}. En dessous, une table suffit — elle se réserve en ligne.`}
      >
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {PRIVATISATION.cadres.items.map((cadre, index) => (
            <Reveal as="li" key={cadre.name} delay={index * 90}>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)] shadow-[var(--shadow-photo)]">
                <Image
                  src={cadre.image}
                  alt={cadre.alt}
                  fill
                  sizes="(max-width: 640px) 87vw, (max-width: 1023px) 43vw, 28vw"
                  className="object-cover"
                />
              </div>
              <h3 className="mt-5 text-[1.3rem]">{cadre.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{cadre.line}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* 02 — les quatre étapes */}
      <Section
        heading={
          <SectionHeading
            eyebrow={`02 / ${PRIVATISATION.etapes.eyebrow}`}
            title={PRIVATISATION.etapes.title}
          />
        }
      >
        <ol className="grid gap-x-16 sm:grid-cols-2 lg:grid-cols-4">
          {PRIVATISATION.etapes.items.map((etape, index) => (
            <Reveal as="li" key={etape.title} delay={index * 90}>
              <div className="border-t border-[var(--color-line)] pt-6 pb-6">
                <p className="eyebrow text-[0.625rem]">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 text-[1.25rem]">{etape.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{etape.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </Section>

      {/* 03 — le relais : trois champs, puis WhatsApp */}
      <Section
        id="parlons-en"
        heading={
          <SectionHeading
            eyebrow={`03 / ${PRIVATISATION.relais.eyebrow}`}
            title={PRIVATISATION.relais.title}
            lede={PRIVATISATION.relais.lede}
          />
        }
      >
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <div className="grid gap-5 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-xs text-ink-soft">Le cadre</span>
                <select
                  className="field"
                  value={demande.cadre}
                  onChange={(event) =>
                    setDemande((actuelle) => ({ ...actuelle, cadre: event.target.value }))
                  }
                >
                  {PRIVATISATION.cadres.items.map((cadre) => (
                    <option key={cadre.name} value={cadre.name}>
                      {cadre.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs text-ink-soft">La date</span>
                <input
                  type="date"
                  className="field"
                  value={demande.date}
                  onChange={(event) =>
                    setDemande((actuelle) => ({ ...actuelle, date: event.target.value }))
                  }
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs text-ink-soft">Les convives</span>
                <input
                  className="field"
                  value={demande.convives}
                  onChange={(event) =>
                    setDemande((actuelle) => ({ ...actuelle, convives: event.target.value }))
                  }
                  placeholder="25 personnes"
                  inputMode="text"
                  maxLength={40}
                />
              </label>
            </div>

            {/* Ce qui part, écrit noir sur blanc — rien n'est caché derrière un bouton. */}
            <pre className="mt-7 overflow-x-auto whitespace-pre-wrap rounded-[var(--radius-control)] border border-[var(--color-line)] bg-surface-raised p-5 font-[family-name:var(--font-sans)] text-[0.8125rem] leading-relaxed">
              {message}
            </pre>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <SpecularButton href={lienWhatsApp(message)} size="lg">
                {PRIVATISATION.relais.whatsapp}
              </SpecularButton>
              <SpecularButton href={`tel:${CONTACT.phoneDial}`} size="lg" tone="line">
                {PRIVATISATION.relais.appel}
              </SpecularButton>
              <Link href="/book" className="navlink text-sm font-medium text-ink">
                {PRIVATISATION.relais.retour}
              </Link>
            </div>
          </div>

          <Reveal delay={120}>
            <div className="space-y-6">
              <p className="text-sm leading-relaxed text-ink-soft">{PRIVATISATION.relais.note}</p>

              <dl className="space-y-3 border-t border-[var(--color-line)] pt-6 text-sm">
                {(
                  [
                    ["Acompte", "À convenir avec l’équipe"],
                    ["Réponse", "Du mardi au dimanche"],
                    ["Sur place", "Une équipe dédiée, dressage et service"],
                    ["Contact", CONTACT.phoneDisplay],
                  ] as const
                ).map(([label, valeur]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-6 border-b border-[var(--color-line)] pb-3 last:border-b-0"
                  >
                    <dt className="text-ink-soft">{label}</dt>
                    <dd>{valeur}</dd>
                  </div>
                ))}
              </dl>

              <a href={CONTACT.maps} target="_blank" rel="noreferrer" className="navlink text-sm font-medium text-ink">
                {CONTACT.addressLine}
              </a>
            </div>
          </Reveal>
        </div>
      </Section>

      <ReserveBand
        primary={{ label: "Réserver une table", href: "/book" }}
        secondary={{ label: "Découvrir NUBI", href: "/about" }}
      />
    </Subpage>
  );
}
