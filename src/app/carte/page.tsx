import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import ReserveBand from "@/components/ReserveBand";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import CarteGrille from "@/components/CarteGrille";
import Reveal from "@/components/Reveal";
import Bouton from "@/components/ui/Bouton";
import { CARTE, COUNTS, ICONIQUES, findItem, type CarteItem } from "@/lib/carte";
import { CONTACT, HOURS, SPACES } from "@/lib/content";

export const metadata: Metadata = {
  title: "La carte — NUBI",
  description:
    "La carte du NUBI à Cotonou : dix-sept cocktails préparés à la commande et treize assiettes à partager, braisés au feu de bois, grillades, pizzas et fruits de mer.",
};

/* Ce qu'on commande deux fois, retrouvé par identité — jamais par position.
   Leurs chemins et leurs familles viennent du catalogue (`lib/carte`), donc
   quatre fiches mêlées du bar et de la cuisine pointent chacune vers la
   bonne page. */
const ICONIQUES_ITEMS = ICONIQUES.map((key) => findItem(key)).filter(
  (item): item is CarteItem => Boolean(item)
);

/* Sur la page d'ensemble, chaque section annonce sa suite sans la dérouler :
   six fiches suffisent à donner le ton, le reste est sur la page de catégorie. */
const ANNONCE = 6;

export default function MenuPage() {
  return (
    <Subpage>
      <SubpageHero
        eyebrow="NUBI · La carte"
        title="Ce que nous servons."
        lede="Dix-sept cocktails et treize assiettes, préparés à la commande. Le bar tient la terrasse, la cuisine tient la table."
        image="/images/bar-comptoir-service.webp"
        alt="Le comptoir du NUBI pendant le service"
        meta={[
          { label: "La carte", valeur: `${COUNTS.cocktails} cocktails · ${COUNTS.table} assiettes` },
          { label: "Service", valeur: `${HOURS[0].days} · ${HOURS[0].time}` },
          { label: "Lieu", valeur: `${CONTACT.district} · ${CONTACT.city}` },
        ]}
      >
        <Bouton href="/book" taille="md"
          fond="sombre">
          Réserver une table
        </Bouton>
        <Bouton href="#incontournables" taille="md" variante="nue"
          fond="sombre">
          Les incontournables
        </Bouton>
      </SubpageHero>

      {/* ---------- 01 / Les incontournables ---------- */}
      <Section
        id="incontournables"
        heading={
          <SectionHeading
            eyebrow="01 / Les incontournables"
            title="Ce qu’on commande deux fois."
            lede="Une entrée en matière : deux verres, deux assiettes. Le reste de la carte suit juste après."
            display={false}
          />
        }
        aside={
          <p>
            Quatre fiches, choisies pour ce qu’elles disent du lieu plutôt que pour ce
            qu’elles coûtent.
          </p>
        }
      >
        <CarteGrille items={ICONIQUES_ITEMS} />

        {/* Le point sur les prix, dit une seule fois et sans détour. */}
        <Reveal delay={120}>
          <p className="mt-10 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Aucun prix n’est affiché ici. La carte imprimée remise en salle fait foi : c’est elle
            qui suit les arrivages et la saison, et nous préférons l’écrire plutôt que d’inventer
            une grille en ligne.
          </p>
        </Reveal>
      </Section>

      {/* ---------- 02 et 03 / Les deux moitiés de la carte ---------- */}
      {CARTE.map((section, index) => {
        const toutes = section.families.flatMap((famille) => famille.items);
        const annoncees = toutes.slice(0, ANNONCE);

        return (
          <Section
            key={section.slug}
            id={section.slug}
            heading={
              <SectionHeading
                eyebrow={`${String(index + 2).padStart(2, "0")} / ${section.subtitle}`}
                title={section.title}
                lede={section.intro}
                display
              />
            }
            aside={
              <Link
                href={`/carte/${section.slug}`}
                className="group inline-flex items-center gap-3 text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-wine transition-colors duration-300 hover:text-wine-deep"
              >
                <span className="border-b border-transparent pb-0.5 transition-colors duration-300 group-hover:border-wine">
                  Voir les {toutes.length} fiches
                </span>
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            }
          >
            <CarteGrille
              items={annoncees}
              colonnes="lg:grid-cols-3"
              tailles="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
            />
          </Section>
        );
      })}

      {/* ---------- Les trois univers, en tuiles ---------- */}
      <Section
        heading={
          <SectionHeading
            eyebrow="04 / L’expérience"
            title="Trois univers, une même adresse."
            lede="La terrasse, le bar et la nuit, le restaurant à venir. Chacun a sa carte, ses heures et sa lumière."
            display={false}
          />
        }
      >
        <div className="grid gap-px border-y border-[var(--color-line)] bg-[var(--color-line)] md:grid-cols-3">
          {SPACES.map((space, index) => (
            <Reveal key={space.slug} delay={index * 90} className="bg-canvas">
              <Link
                href={space.route}
                className="group relative flex min-h-[420px] flex-col justify-end overflow-hidden p-8"
              >
                <Image
                  src={space.image}
                  alt={space.alt}
                  fill
                  sizes="(max-width: 767px) 100vw, 33vw"
                  className="object-cover opacity-90 grayscale-[0.2] transition-all duration-1000 ease-[var(--ease-nubi)] group-hover:scale-[1.04] group-hover:grayscale-0"
                />

                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(0deg, var(--color-nuit) 6%, var(--veil-2) 45%, transparent 78%)",
                  }}
                />

                <span className="relative z-10">
                  <span className="block text-[0.625rem] uppercase tracking-[0.24em] text-canvas/60">
                    {space.number}
                    {space.status === "soon" && " · Bientôt"}
                  </span>
                  <span className="face-display mt-3 block text-[2rem] leading-none text-canvas">
                    {space.name}
                  </span>
                  <span className="mt-3 block max-w-[34ch] text-sm leading-relaxed text-canvas/75">
                    {space.teaser}
                  </span>
                </span>

                <ArrowUpRight
                  aria-hidden="true"
                  className="absolute right-7 top-7 h-5 w-5 text-canvas opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      <ReserveBand
        image="/images/bar-neon-comptoir.webp"
        title="Une table, et la carte s’ouvre."
        lede="Réservez le dîner, gardez la soirée. Le comptoir tient la terrasse jusqu’à une heure, et jusqu’à trois heures le week-end."
      />
    </Subpage>
  );
}
