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
import { CARTE } from "@/lib/carte";

/* =========================================================
   LA FICHE D'UN PRODUIT

   Une photo, une ligne de comptoir, puis ce que la maison en dit :
   le détail, la composition, la façon dont il se prépare, la note
   qui va avec. Les repères à gauche tiennent en deux lignes — la
   section et la famille — parce que c'est tout ce qu'on sait d'une
   fiche sans inventer.

   Le voisinage se prend dans la même section : on feuillette la
   carte famille par famille, pas d'un bout à l'autre du catalogue.
========================================================= */

export const dynamicParams = false;

export function generateStaticParams() {
  return CARTE.flatMap((section) =>
    section.families
      .flatMap((famille) => famille.items)
      .map((item) => ({ category: section.slug, slug: item.slug }))
  );
}

/* Une section, ses fiches dans l'ordre du service, et la famille de
   celle qu'on ouvre. Le tout vient de CARTE, rien n'est recopié ici. */
function trouve(category: string, slug: string) {
  const section = CARTE.find((s) => s.slug === category);
  if (!section) return undefined;

  const items = section.families.flatMap((famille) => famille.items);
  const index = items.findIndex((item) => item.slug === slug);
  if (index === -1) return undefined;

  const famille = section.families.find((f) => f.items.some((i) => i.slug === slug));

  return {
    section,
    famille: famille?.label ?? section.title,
    item: items[index],
    precedente: index > 0 ? items[index - 1] : undefined,
    suivante: index < items.length - 1 ? items[index + 1] : undefined,
  };
}

type Props = { params: Promise<{ category: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params;
  const fiche = trouve(category, slug);
  if (!fiche) return {};

  return {
    title: `${fiche.item.name} — NUBI`,
    description: fiche.item.description,
  };
}

export default async function CarteProduitPage({ params }: Props) {
  const { category, slug } = await params;
  const fiche = trouve(category, slug);
  if (!fiche) notFound();

  const { section, famille, item, precedente, suivante } = fiche;

  const reperes = [
    { label: "Carte", value: section.title },
    { label: "Famille", value: famille },
  ];

  return (
    <Subpage>
      <SubpageHero
        breadcrumb={`La carte · ${item.name}`}
        eyebrow={`${section.title} · ${famille}`}
        title={item.name}
        lede={item.description}
        image={item.image}
        alt={item.alt}
      >
        <SpecularButton href="/book" size="md">
          Réserver une table
        </SpecularButton>
      </SubpageHero>

      {/* 01 — la fiche : le récit du bar ou de la cuisine, et les repères */}
      <Section
        id="fiche"
        heading={
          <SectionHeading
            eyebrow={`01 / ${item.name}`}
            title="Ce qu’en dit la maison."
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
                    className={index > 0 ? "border-t border-[var(--color-line)] py-4" : "py-4"}
                  >
                    <dt className="eyebrow text-[0.625rem]">{repere.label}</dt>
                    <dd className="mt-2 text-[0.9375rem]">{repere.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal delay={90}>
              <p className="mt-6 text-sm leading-relaxed text-ink-soft">
                Aucun prix n’est affiché ici. La carte imprimée remise en salle fait foi.
              </p>
            </Reveal>
          </div>

          <div className="max-w-2xl">
            {item.details && (
              <Reveal>
                <p className="text-[1.0625rem] leading-relaxed">{item.details}</p>
              </Reveal>
            )}

            {item.ingredients && (
              <Reveal delay={item.details ? 90 : 0}>
                <div className={item.details ? "mt-10 border-t border-[var(--color-line)] pt-8" : ""}>
                  <p className="eyebrow">Composition</p>
                  <ul className="mt-2.5 flex flex-wrap gap-2">
                    {item.ingredients.map((ingredient) => (
                      <li
                        key={ingredient}
                        className="rounded-[var(--radius-control)] border border-[var(--color-line)] px-2.5 py-1 text-xs text-ink-soft"
                      >
                        {ingredient}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}

            {item.preparation && (
              <Reveal delay={160}>
                <div className="mt-10 border-t border-[var(--color-line)] pt-8">
                  <p className="eyebrow">Au bar ou en cuisine</p>
                  <p className="mt-4 leading-relaxed text-ink-soft">{item.preparation}</p>
                </div>
              </Reveal>
            )}

            {item.note && (
              <Reveal delay={230}>
                <p className="mt-10 border-l border-[var(--color-line-strong)] pl-4 leading-relaxed text-ink-soft">
                  {item.note}
                </p>
              </Reveal>
            )}
          </div>
        </div>
      </Section>

      {/* 02 — la catégorie et les deux fiches qui la bordent dans la même
          section. Le premier et le dernier n'ont qu'un voisin : la table
          reste à deux colonnes quand elles sont deux à remplir. */}
      <Section
        id="voisins"
        heading={
          <SectionHeading
            eyebrow={`02 / ${section.title}`}
            title="Feuilleter la suite."
            lede="Les fiches se suivent dans l’ordre du service, famille après famille."
          />
        }
      >
        <Reveal>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-3 border-t border-[var(--color-line)] pt-7 text-sm">
            <Link href={`/carte/${section.slug}`} className="navlink">
              Retour à la section {section.title}
            </Link>
            <Link href="/carte" className="navlink">
              Toute la carte
            </Link>
          </div>
        </Reveal>

        {(precedente || suivante) && (
          <Reveal delay={90}>
            <ul
              className={`mt-8 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-line)] bg-[var(--color-line)] ${
                precedente && suivante ? "sm:grid-cols-2" : ""
              }`}
            >
              {precedente && (
                <li>
                  <Link
                    href={`/carte/${section.slug}/${precedente.slug}`}
                    className="group block h-full bg-surface-raised p-6"
                  >
                    <p className="eyebrow text-[0.625rem]">Fiche précédente</p>
                    <h3 className="mt-3 text-[1.25rem] transition-colors duration-300 group-hover:text-brand-deep">
                      {precedente.name}
                    </h3>
                    <p className="mt-2 text-xs text-ink-soft">{precedente.description}</p>
                  </Link>
                </li>
              )}

              {suivante && (
                <li>
                  <Link
                    href={`/carte/${section.slug}/${suivante.slug}`}
                    className="group block h-full bg-surface-raised p-6 sm:text-right"
                  >
                    <p className="eyebrow text-[0.625rem]">Fiche suivante</p>
                    <h3 className="mt-3 text-[1.25rem] transition-colors duration-300 group-hover:text-brand-deep">
                      {suivante.name}
                    </h3>
                    <p className="mt-2 text-xs text-ink-soft">{suivante.description}</p>
                  </Link>
                </li>
              )}
            </ul>
          </Reveal>
        )}
      </Section>

      <ReserveBand />
    </Subpage>
  );
}
