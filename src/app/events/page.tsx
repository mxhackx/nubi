import type { Metadata } from "next";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/Reveal";
import SpecularButton from "@/components/ui/SpecularButton";
import EventCard from "@/components/EventCard";
import AgendaList from "@/components/AgendaList";
import ReserveBand from "@/components/ReserveBand";
import { AGENDA, aLaUne } from "@/lib/agenda";

/* =========================================================
   L'AGENDA — tous les rendez-vous, mois par mois

   Trois temps : la sélection de la maison, la liste filtrable rangée
   par mois, les genres de soirée. Les rendez-vous passés restent dans
   la liste — l'agenda d'un lieu raconte aussi ce qu'il a donné.
========================================================= */

export const metadata: Metadata = {
  title: AGENDA.meta.title,
  description: AGENDA.meta.description,
};

/* L'heure de référence se prend à la lecture du module, pas pendant le
   rendu : un rendu doit pouvoir être rejoué à l'identique. C'est déjà le
   réglage de la section « À l'affiche » de l'accueil. */
const MAINTENANT = Date.now();
const UNES = aLaUne(MAINTENANT);

export default function EvenementsPage() {
  return (
    <Subpage>
      <SubpageHero
        breadcrumb={AGENDA.fiche.breadcrumb}
        eyebrow={AGENDA.hero.eyebrow}
        title={AGENDA.hero.title}
        lede={AGENDA.hero.lede}
        image="/images/nubi-exterieur-soiree.webp"
        alt="La terrasse du NUBI de nuit, parasols et salons d’été devant la façade éclairée"
        imagePosition="50% 62%"
      >
        <SpecularButton href="/book" size="md">
          Réserver une table
        </SpecularButton>
        <SpecularButton
          href="/privatisation"
          size="md"
          tone="line"
          accent="wine"
          textColor="#ffffff"
        >
          Privatiser le lieu
        </SpecularButton>
      </SubpageHero>

      {/* 01 — les deux soirées que la maison met en avant */}
      <Section
        id="selection"
        heading={<SectionHeading eyebrow={AGENDA.aLaUne.eyebrow} title={AGENDA.aLaUne.title} />}
        aside={<p>{AGENDA.aLaUne.note}</p>}
      >
        <ul className="grid gap-x-8 gap-y-12 lg:grid-cols-2">
          {UNES.map((event, index) => (
            <Reveal as="li" key={event.slug} delay={index * 90}>
              <EventCard event={event} maintenant={MAINTENANT} variant="une" />
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* 02 et 03 — la liste filtrable et les genres de soirée */}
      <AgendaList maintenant={MAINTENANT} />

      <ReserveBand
        title={AGENDA.bandeau.title}
        lede={AGENDA.bandeau.lede}
        primary={AGENDA.bandeau.primary}
        secondary={AGENDA.bandeau.secondary}
      />
    </Subpage>
  );
}
