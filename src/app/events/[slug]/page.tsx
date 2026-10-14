import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/Reveal";
import SpecularButton from "@/components/ui/SpecularButton";
import ReserveBand from "@/components/ReserveBand";
import { AGENDA, findEvent, voisines } from "@/lib/agenda";
import { EVENTS } from "@/lib/content";
import { compactDate, isUpcoming, longDate, timeRange } from "@/lib/format";

/* =========================================================
   LA FICHE D'UN RENDEZ-VOUS

   Une photo, un récit en deux temps — ce qui se joue (le moment),
   l'atmosphère qui l'habite (l'ambiance) — puis les repères : date,
   horaires, lieu. Les paragraphes qui suivent sont pratiques : ils
   ferment le récit sans titre, parce qu'ils disent seulement comment
   en profiter.

   Les dix fiches existent à la construction : un slug inconnu ne rend
   pas une page vide, il tombe sur le 404 de la maison.
========================================================= */

export const dynamicParams = false;

/* La référence d'heure se prend à la lecture du module, comme sur la page
   d'agenda : le rendu d'une fiche doit rester rejouable à l'identique. */
const MAINTENANT = Date.now();

export function generateStaticParams() {
  return EVENTS.map((event) => ({ slug: event.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = findEvent(slug);
  if (!event) return {};

  return {
    title: `${event.title} — ${event.category} au NUBI`,
    description: event.excerpt,
  };
}

export default async function EvenementPage({ params }: Props) {
  const { slug } = await params;
  const event = findEvent(slug);
  if (!event) notFound();

  const { precedente, suivante } = voisines(slug);
  const passe = !isUpcoming(event.endsAt, MAINTENANT);

  /* Le récit se range en trois temps : ce que la soirée met en place,
     l'atmosphère qui l'habite, puis ce qui reste — le pratique. */
  const moment = event.body[0];
  const ambiance = event.body[1];
  const suite = event.body.slice(2);

  const reperes = [
    { label: AGENDA.fiche.date, value: longDate(event.startsAt) },
    { label: AGENDA.fiche.hours, value: timeRange(event.startsAt, event.endsAt) },
    { label: AGENDA.fiche.place, value: event.place },
  ];

  return (
    <Subpage>
      <SubpageHero
        breadcrumb={AGENDA.fiche.breadcrumb}
        eyebrow={`${event.category} · ${longDate(event.startsAt)}`}
        title={event.title}
        lede={event.excerpt}
        image={event.image}
        alt={event.alt}
      >
        <SpecularButton href="/book" size="md">
          {AGENDA.fiche.reserve}
        </SpecularButton>
        <SpecularButton
          href="/events"
          size="md"
          tone="line"
          accent="wine"
          textColor="#ffffff"
        >
          {AGENDA.fiche.backToAgenda}
        </SpecularButton>
      </SubpageHero>

      {/* 01 — le récit et les repères, côte à côte */}
      <Section
        id="experience"
        heading={
          <SectionHeading
            eyebrow={AGENDA.fiche.experienceEyebrow}
            title={AGENDA.fiche.experienceTitle}
          />
        }
      >
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <div>
            <Reveal>
              <dl className="border-y border-[var(--color-line)]">
                {reperes.map((repere, index) => (
                  <div
                    key={repere.label}
                    className={
                      index > 0 ? "border-t border-[var(--color-line)] py-4" : "py-4"
                    }
                  >
                    <dt className="eyebrow text-[0.625rem]">{repere.label}</dt>
                    <dd className="mt-2 text-[0.9375rem]">{repere.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal delay={90}>
              <p className="mt-6 text-sm leading-relaxed text-ink-soft">
                {AGENDA.fiche.acces}
              </p>
              {passe && (
                <p className="mt-3 text-sm text-wine-deep">{AGENDA.fiche.passe}</p>
              )}
            </Reveal>
          </div>

          <div className="max-w-2xl">
            <Reveal>
              <p className="eyebrow">{AGENDA.fiche.moment}</p>
              <p className="mt-4 text-[1.0625rem] leading-relaxed">{moment}</p>
            </Reveal>

            {ambiance && (
              <Reveal delay={90}>
                <div className="mt-10 border-t border-[var(--color-line)] pt-8">
                  <p className="eyebrow">{AGENDA.fiche.ambiance}</p>
                  <p className="mt-4 leading-relaxed text-ink-soft">{ambiance}</p>
                </div>
              </Reveal>
            )}

            {suite.length > 0 && (
              <Reveal delay={160}>
                <div className="mt-10 space-y-4 border-t border-[var(--color-line)] pt-8">
                  {suite.map((paragraphe) => (
                    <p key={paragraphe} className="text-[0.9375rem] leading-relaxed text-ink-soft">
                      {paragraphe}
                    </p>
                  ))}
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </Section>

      {/* 02 — les deux rendez-vous voisins, dans l'ordre de la chronologie.
          Le premier et le dernier n'ont qu'un voisin : la table reste à
          deux colonnes quand elles sont deux à remplir, sinon une seule
          alvéole pleine largeur — jamais un cadre vide. */}
      {(precedente || suivante) && (
        <Section id="voisins">
          <ul
            className={`grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-line)] bg-[var(--color-line)] ${
              precedente && suivante ? "sm:grid-cols-2" : ""
            }`}
          >
            {precedente && (
              <li className="bg-surface-raised">
                <Link href={`/events/${precedente.slug}`} className="group block h-full p-6">
                  <p className="eyebrow text-[0.625rem]">{AGENDA.fiche.previous}</p>
                  <h3 className="mt-3 text-[1.25rem] transition-colors duration-300 group-hover:text-wine-deep">
                    {precedente.title}
                  </h3>
                  <p className="mt-2 text-xs text-ink-soft">
                    {compactDate(precedente.startsAt)} · {precedente.place}
                  </p>
                </Link>
              </li>
            )}

            {suivante && (
              <li className="bg-surface-raised">
                <Link
                  href={`/events/${suivante.slug}`}
                  className="group block h-full p-6 sm:text-right"
                >
                  <p className="eyebrow text-[0.625rem]">{AGENDA.fiche.next}</p>
                  <h3 className="mt-3 text-[1.25rem] transition-colors duration-300 group-hover:text-wine-deep">
                    {suivante.title}
                  </h3>
                  <p className="mt-2 text-xs text-ink-soft">
                    {compactDate(suivante.startsAt)} · {suivante.place}
                  </p>
                </Link>
              </li>
            )}
          </ul>
        </Section>
      )}

      <ReserveBand
        title={AGENDA.bandeau.title}
        lede={AGENDA.bandeau.lede}
        primary={AGENDA.bandeau.primary}
        secondary={AGENDA.bandeau.secondary}
      />
    </Subpage>
  );
}
