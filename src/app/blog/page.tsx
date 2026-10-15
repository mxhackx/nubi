import type { Metadata } from "next";
import Subpage from "@/components/Subpage";
import AgendaHero from "@/components/AgendaHero";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import FeaturedEvent from "@/components/FeaturedEvent";
import AgendaList from "@/components/AgendaList";
import Nouvelles from "@/components/Nouvelles";
import ReserveBand from "@/components/ReserveBand";
import Bouton from "@/components/ui/Bouton";
import { AGENDA, MOIS, aLaUne, monthLabel } from "@/lib/agenda";
import { CONTACT } from "@/lib/content";

/* =========================================================
   LES RENDEZ-VOUS — la page événements, dans l'ordre de nubi

   Cinq temps, exactement ceux du site en ligne : le hero sur la photo
   de la soirée à la une, la sélection (01), les mois du plus ancien au
   plus récent (02, 03), les genres de soirée (04), la bande de filtres
   ENFIN, en bout de parcours et sur l'encre. Ce qui bouge au lieu (06,
   07) se lit après, et le bandeau de réservation ferme la page.

   La route s'appelle /blog parce que c'est son nom sur nubi ; /events
   y renvoie. Les fiches des soirées restent sous /events/[slug].
========================================================= */

export const metadata: Metadata = {
  title: AGENDA.meta.title,
  description: AGENDA.meta.description,
};

/* L'heure de référence se prend à la lecture du module, pas pendant le
   rendu : un rendu doit pouvoir être rejoué à l'identique. */
const MAINTENANT = Date.now();
const UNE = aLaUne(MAINTENANT)[0];

/* La saison telle que l'agenda la couvre : le premier mois et le dernier,
   dans l'ordre chronologique. */
const SAISON =
  MOIS.length < 2
    ? monthLabel(MOIS[0])
    : `${monthLabel(MOIS[0])} — ${monthLabel(MOIS[MOIS.length - 1])}`;

export default function RendezVousPage() {
  return (
    <Subpage>
      <AgendaHero
        image={UNE?.image ?? "/images/nubi-exterieur-soiree.webp"}
        alt={UNE?.alt ?? "La terrasse du NUBI de nuit"}
        eyebrow={AGENDA.hero.eyebrow}
        title="Les rendez-vous"
        accent="au NUBI."
        lede={AGENDA.hero.lede}
        saison={SAISON}
        adresse={CONTACT.addressLine}>
        <Bouton href="/book" taille="md" fond="sombre">
          {AGENDA.fiche.reserve}
        </Bouton>
        <Bouton
          href="/privatisation"
          taille="md"
          variante="nue"
          fond="sombre">
          Privatiser le lieu
        </Bouton>
      </AgendaHero>

      {/* 01 — la soirée que la maison met en avant */}
      {UNE && (
        <Section
          id="selection"
          heading={
            <SectionHeading eyebrow={AGENDA.aLaUne.eyebrow} title={AGENDA.aLaUne.title} display />
          }
          aside={<p>{AGENDA.aLaUne.note}</p>}
        >
          <FeaturedEvent event={UNE} maintenant={MAINTENANT} />
        </Section>
      )}

      {/* 02 à 05 — les mois, les genres, les filtres */}
      <AgendaList maintenant={MAINTENANT} exclure={UNE?.slug} />

      
      <ReserveBand
        title={AGENDA.bandeau.title}
        lede={AGENDA.bandeau.lede}
        primary={AGENDA.bandeau.primary}
        secondary={AGENDA.bandeau.secondary}
      />
    </Subpage>
  );
}
