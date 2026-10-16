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
import { CARTE, CARTE_COMPLETE, ICONIQUES, findItem, type CarteItem } from "@/lib/carte";
import { CONTACT, HOURS, SPACES } from "@/lib/content";

export const metadata: Metadata = {
  title: "La carte — NUBI",
  description:
    "La carte du NUBI à Cotonou : des cocktails préparés à la commande et des assiettes à partager, braisés au feu de bois, grillades, pizzas et fruits de mer.",
};

/* Ce qu'on commande deux fois, retrouvé par identité — jamais par position.
   Leurs chemins et leurs familles viennent du catalogue (`lib/carte`), donc
   quatre fiches mêlées du bar et de la cuisine pointent chacune vers la
   bonne page. */
const ICONIQUES_ITEMS = ICONIQUES.map((key) => findItem(key)).filter(
  (item): item is CarteItem => Boolean(item)
);

/* Sur la page d'ensemble, chaque section annonce sa suite sans la dérouler :
   trois fiches — une rangée pleine en trois colonnes — donnent le ton, le
   reste est sur la page de catégorie, et tout est sur nubibar.com. */
const ANNONCE = 3;

export default function MenuPage() {
  return (
    <Subpage>
      <SubpageHero
        eyebrow="NUBI · La carte"
        title="Ce que nous servons."
        lede="Au verre comme à l'assiette, tout se prépare à la commande. Le bar tient la terrasse, la salle tient la soirée."
        image="/images/plateau-fruits-mer-partage.webp"
        alt="Un plateau de fruits de mer à partager, servi au NUBI"
        meta={[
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
          <p>Quatre fiches, choisies pour ce qu’elles disent du lieu.</p>
        }
      >
        <CarteGrille items={ICONIQUES_ITEMS} />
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
                  Voir toutes les fiches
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
                  className="object-cover transition-transform duration-1000 ease-[var(--ease-nubi)] group-hover:scale-[1.04]"
                />

                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(0deg, var(--color-ink) 6%, var(--veil-2) 45%, transparent 78%)",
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

      {/* ---------- En bas : la carte complète, ailleurs ----------
          Toute la carte se lit sur le site du bar : le lien part donc dehors
          et s'ouvre dans un onglet neuf, pour ne pas quitter la maison. La
          plaque est nue et dorée — le second appel — puisque le premier reste
          « Réserver ». */}
      <Section>
        <div className="flex flex-col items-start justify-between gap-8 border-y border-[var(--color-line)] py-10 md:flex-row md:items-center">
          <div>
            <p className="eyebrow">05 / Et au restaurant</p>
            <p className="face-display mt-3 max-w-xl text-[1.375rem] leading-snug text-ink">
              La carte complète se lit sur le site du bar.
            </p>
          </div>

          <a
            href={CARTE_COMPLETE}
            target="_blank"
            rel="noopener noreferrer"
            className="plaque plaque-nue shrink-0 gap-2 px-[1.7rem] py-[0.8rem] text-[0.9375rem]"
          >
            Voir toute la carte
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </a>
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
