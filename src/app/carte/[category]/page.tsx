import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import CarteGrille from "@/components/CarteGrille";
import Bouton from "@/components/ui/Bouton";
import ReserveBand from "@/components/ReserveBand";
import { CARTE, type CarteSection } from "@/lib/carte";

/* =========================================================
   UNE SECTION DE LA CARTE

   La page de catégorie de nubi, rendue de jour : le compte et la
   sous-titre en tête, puis la grille de toutes les fiches — une photo
   en 4/5, le nom posé en bas sous un voile qui monte, la barre
   « Découvrir » sous l'image —, puis la main tendue vers la section
   suivante et le bandeau de réservation.

   Les familles ne font plus des sections à part : chacune est écrite
   sur sa carte, comme au comptoir. C'est la structure de la source, et
   elle tient parce que l'ordre du catalogue suit déjà l'ordre du
   service.

   Comme partout sur la carte : aucun prix.
========================================================= */

export const dynamicParams = false;

export function generateStaticParams() {
  return CARTE.map((section) => ({ category: section.slug }));
}

function findSection(category: string) {
  return CARTE.find((section) => section.slug === category);
}

/* ---------------------------------------------------------
   LES NOMBRES, EN TOUTES LETTRES

   La maison compte ses fiches en lettres (« Dix-sept recettes »),
   donc les chiffres s'écrivent ici à partir du décompte réel.
--------------------------------------------------------- */

const NOMBRES = [
  "zéro",
  "un",
  "deux",
  "trois",
  "quatre",
  "cinq",
  "six",
  "sept",
  "huit",
  "neuf",
  "dix",
  "onze",
  "douze",
  "treize",
  "quatorze",
  "quinze",
  "seize",
  "dix-sept",
  "dix-huit",
  "dix-neuf",
  "vingt",
];

function lettres(n: number) {
  return NOMBRES[n] ?? String(n);
}

function mot(n: number) {
  const lettre = lettres(n);
  return lettre.charAt(0).toUpperCase() + lettre.slice(1);
}

/* Le nom sous lequel la maison range ses fiches : des recettes au bar,
   des assiettes à la table. Repris de la page /carte. */
const NOM: Record<string, string> = { cocktails: "recettes", "la-table": "assiettes" };
const nom = (section: CarteSection) => NOM[section.slug] ?? "fiches";

const total = (section: CarteSection) =>
  section.families.reduce((compte, famille) => compte + famille.items.length, 0);

/* Le photo du bandeau de fin change avec la moitié de la carte : le bar
   et la cuisine ne se ressemblent pas au comptoir. */
const FOND_BANDE: Record<string, string> = {
  cocktails: "/images/bar-neon-comptoir.webp",
  "la-table": "/images/plat-poisson-braise.webp",
};

type Props = { params: Promise<{ category: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const section = findSection(category);
  if (!section) return {};

  return {
    title: `${section.title} — NUBI`,
    description: `${section.intro} ${mot(total(section))} ${nom(section)}, réparties en ${lettres(
      section.families.length
    )} familles.`,
  };
}

export default async function CarteCategoriePage({ params }: Props) {
  const { category } = await params;
  const section = findSection(category);
  if (!section) notFound();

  const fiches = nom(section);
  const nombre = total(section);
  const toutes = section.families.flatMap((famille) => famille.items);

  const index = CARTE.findIndex((entry) => entry.slug === category);
  const suivante = CARTE[(index + 1) % CARTE.length];

  return (
    <Subpage>
      <SubpageHero
        eyebrow={`NUBI · ${section.title}`}
        title={section.title}
        lede={section.intro}
        image={section.image}
        alt={section.alt}
        display
        meta={[
          { label: "Sur la carte", valeur: `${mot(nombre)} ${fiches}` },
          { label: "Familles", valeur: `${lettres(section.families.length)} familles de service` },
          { label: "Section", valeur: section.subtitle },
        ]}
      >
        <Link
          href="/carte"
          className="group inline-flex items-center gap-3 text-[0.6875rem] font-medium uppercase tracking-[0.18em] text-canvas/75 transition-colors duration-300 hover:text-canvas"
        >
          <ArrowLeft
            aria-hidden="true"
            className="h-3.5 w-3.5 -translate-x-1 text-wine-soft transition-transform duration-300 group-hover:translate-x-0"
          />
          Toute la carte
        </Link>

        <Bouton href="/book" taille="md"
          fond="sombre">
          Réserver une table
        </Bouton>
      </SubpageHero>

      {/* ---------- Toutes les fiches de la section ---------- */}
      <Section
        id="fiches"
        heading={
          <SectionHeading
            eyebrow={`01 / ${section.subtitle}`}
            title={`${mot(nombre)} ${fiches}.`}
            lede="Chaque carte ouvre la fiche du bar ou de la cuisine : composition, préparation, et ce qu'il faut savoir avant de commander."
          />
        }
        aside={
          <p>
            Aucun prix n’est affiché ici. La carte imprimée remise en salle fait foi : c’est elle
            qui suit les arrivages et la saison.
          </p>
        }
      >
        <CarteGrille
          items={toutes}
          colonnes="lg:grid-cols-3"
          format="aspect-[4/5]"
          tailles="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
          decouvrir
        />
      </Section>

      {/* ---------- La section suivante, la main tendue ---------- */}
      <Section className="bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-x-16 gap-y-8">
          <div className="min-w-0">
            <p className="eyebrow">Continuer</p>
            <Link
              href={`/carte/${suivante.slug}`}
              className="face-display mt-4 block text-[clamp(1.9rem,4.4vw,2.9rem)] leading-none text-ink transition-colors duration-500 hover:text-brand-deep"
            >
              {suivante.title}
            </Link>
            <p className="mt-4 text-[0.6875rem] uppercase tracking-[0.16em] text-ink-soft">
              {suivante.subtitle}
            </p>
          </div>

          <Bouton href={`/carte/${suivante.slug}`} taille="md" variante="nue">
            Voir la section
          </Bouton>
        </div>
      </Section>

      <ReserveBand
        image={FOND_BANDE[section.slug] ?? null}
        title="Commander sur place."
        lede={`Retrouvez les ${lettres(nombre)} ${fiches} de cette section au comptoir ou à votre table, préparées à la commande.`}
      />
    </Subpage>
  );
}
