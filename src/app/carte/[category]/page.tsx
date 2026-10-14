import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/Reveal";
import SpecularButton from "@/components/ui/SpecularButton";
import ReserveBand from "@/components/ReserveBand";
import { CARTE, type CarteSection } from "@/lib/carte";

/* =========================================================
   UNE SECTION DE LA CARTE

   Le catalogue de /carte, tenu sur une seule page : les familles
   dans l'ordre du service, chaque ligne ouvrant la fiche du
   produit. Les compteurs sont calculés depuis CARTE : ils suivent
   le catalogue, ils ne le précèdent pas.

   Comme sur la page parente : aucun prix.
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

/* Les familles n'ont pas de slug : l'ancre se déduit du libellé,
   débarrassé de ses accents. */
function ancre(label: string) {
  return label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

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

  return (
    <Subpage>
      <SubpageHero
        breadcrumb={`La carte · ${section.title}`}
        eyebrow={`NUBI · ${section.title}`}
        title={section.title}
        lede={section.intro}
        image={section.image}
        alt={section.alt}
      >
        <SpecularButton href="/book" size="md">
          Réserver une table
        </SpecularButton>
      </SubpageHero>

      {/* 01 — le compte et le sommaire des familles */}
      <Section
        id="familles"
        heading={
          <SectionHeading
            eyebrow="01 / Répartition"
            title={`${mot(section.families.length)} familles, ${lettres(nombre)} ${fiches}.`}
            lede="Les familles suivent l’ordre du service, telles qu’elles sont groupées au comptoir. Chaque ligne ouvre la fiche du produit."
          />
        }
        aside={
          <p>
            Aucun prix n’est affiché ici. La carte imprimée remise en salle fait foi : c’est elle
            qui suit les arrivages et la saison.
          </p>
        }
      >
        <ul className="flex flex-wrap gap-x-10 gap-y-4 border-t border-[var(--color-line)] pt-7 text-sm">
          {section.families.map((famille, index) => (
            <Reveal as="li" key={famille.label} delay={index * 70}>
              <a href={`#${ancre(famille.label)}`} className="navlink">
                {famille.label}
              </a>
              <span className="ml-2 text-ink-soft">
                {lettres(famille.items.length)} {fiches}
              </span>
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* 02 et suivants — une famille par section, dans l'ordre de CARTE */}
      {section.families.map((famille, index) => (
        <Section
          key={famille.label}
          id={ancre(famille.label)}
          heading={
            <SectionHeading
              eyebrow={`${String(index + 2).padStart(2, "0")} / ${famille.label}`}
              title={famille.label}
            />
          }
          aside={
            <p>
              {mot(famille.items.length)} {fiches} dans cette famille.
            </p>
          }
        >
          <Reveal>
            <ul className="border-b border-[var(--color-line)]">
              {famille.items.map((item) => (
                <li key={item.slug} className="border-t border-[var(--color-line)]">
                  <Link
                    href={`/carte/${section.slug}/${item.slug}`}
                    className="fiche group flex items-baseline justify-between gap-6 py-5"
                  >
                    <span className="min-w-0">
                      <span className="fiche-nom block text-[1.0625rem] transition-colors duration-300 group-hover:text-brand-deep">
                        {item.name}
                      </span>
                      <span className="mt-1 block max-w-xl text-sm leading-relaxed text-ink-soft">
                        {item.description}
                      </span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 self-center text-wine transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </Section>
      ))}

      <ReserveBand />
    </Subpage>
  );
}
