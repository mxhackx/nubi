"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Cta, Eyebrow, Glow, PageHero } from "../../../components/nubi-ui";
import { AddToSelection } from "../../selection";
import { CarteIntrovable } from "../../introuvable";
import { findItemIn, useCarte } from "../../use-carte";

import { Photo } from "@/components/photo";
export default function DishView({
  category,
  slug,
}: {
  category: string;
  slug: string;
}) {
  const sections = useCarte();
  const entry = findItemIn(sections, category, slug);

  if (!entry) {
    return (
      <CarteIntrovable
        title="Cette fiche n'est"
        accent="plus là."
        lead="Ce produit a quitté la carte. Le reste de la sélection est toujours disponible, en ligne comme en salle."
      />
    );
  }

  const { section, item, previous, next } = entry;

  return (
    <main className="nubi-jour bg-blanc text-encre">
      <PageHero
        image={item.image}
        alt={`${item.name} tel qu'il est servi au NUBI`}
        eyebrow={`${item.category} · ${item.categoryLabel}`}
        title={item.name}
        lead={item.description}
        cta="Réserver une table"
        ctaHref="/book"
        cta2={`Voir ${section.title}`}
        cta2Href={`/carte/${section.slug}`}
        tone="lumiere"
      />

      {/* Le récit */}

      {item.details && (
        <section className="px-6 py-24 md:px-10 md:py-32">
          <div className="nubi-shell grid gap-12 md:grid-cols-[0.35fr_1fr]">
            <Eyebrow>À propos du plat</Eyebrow>

            <p className="font-revolve text-[min(clamp(1.8rem,3.6vw,3.4rem),var(--nubi-plainte))] leading-[1.18] tracking-[-0.02em] text-ivoire/85">
              {item.details}
            </p>
          </div>
        </section>
      )}

      {/* Le détail */}

      <section className="relative px-6 py-24 md:px-10 md:py-32">

        <Glow opacity="12" className="-right-40 top-16" />

        <div className="nubi-shell relative grid gap-16 md:grid-cols-[0.4fr_1fr]">
          <div>
            <Eyebrow>Le détail</Eyebrow>

            <h2 className="mt-6 font-revolve text-[min(clamp(2.6rem,5.5vw,4.6rem),var(--nubi-plainte))] leading-[0.9] text-ivoire">
              Dans
              <br />
              l&#39;assiette.
            </h2>
          </div>

          <div className="border-t border-ivoire/10">
            {item.ingredients && item.ingredients.length > 0 && (
              <div className="grid gap-5 border-b border-ivoire/10 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
                  Ingrédients
                </p>

                <ul className="grid gap-3 sm:grid-cols-2">
                  {item.ingredients.map((ingredient) => (
                    <li
                      key={ingredient}
                      className="flex items-center gap-3 text-sm text-ivoire/70"
                    >
                      <span className="h-1 w-1 rounded-full bg-metal" />
                      {ingredient}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {item.preparation && (
              <div className="grid gap-5 border-b border-ivoire/10 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
                  Préparation
                </p>

                <p className="max-w-xl text-sm leading-7 text-ivoire/55">
                  {item.preparation}
                </p>
              </div>
            )}

            {item.note && (
              <div className="grid gap-5 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
                  À savoir
                </p>

                <p className="max-w-xl text-sm leading-7 text-ivoire/55">
                  {item.note}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Votre sélection */}

      <section className="px-6 py-20 md:px-10">
        <div className="nubi-shell flex flex-col gap-8 border border-noir/15 px-8 py-8 sm:flex-row sm:items-center sm:justify-between md:p-10">
          <div>
            <Eyebrow>Votre sélection</Eyebrow>

            <h3 className="mt-4 font-revolve text-4xl leading-none text-ivoire">
              {item.name}
            </h3>

            <p className="mt-3 text-sm text-ivoire/60">
              Prix indiqué sur la carte remise en salle
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <AddToSelection item={item} />

            <Cta href="/book">Réserver</Cta>
          </div>
        </div>
      </section>

      {/* Précédent / suivant */}

      <section className="px-6 py-24 md:px-10 md:py-32">
        <div className="nubi-shell">
          <div className="mb-12 flex items-end justify-between gap-8">
            <div>
              <Eyebrow>Continuer</Eyebrow>

              <h2 className="mt-5 font-revolve text-[min(clamp(2.4rem,5.5vw,4.5rem),var(--nubi-plainte))] leading-[0.9] text-ivoire">
                Sur la carte.
              </h2>
            </div>

            <Link
              href="/carte"
              className="hidden items-center gap-3 text-[12px] font-medium uppercase tracking-[0.14em] text-ivoire/70 transition-colors duration-500 hover:text-or sm:inline-flex"
            >
              Toute la carte
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid gap-px bg-ivoire/10 sm:grid-cols-2">
            {[
              { neighbour: previous, dir: "Précédent" },
              { neighbour: next, dir: "Suivant" },
            ].map(({ neighbour, dir }) => (
              <div
                key={dir}
                className="nubi-nuit group relative min-h-[300px] overflow-hidden bg-noir-profond text-ivoire"
              >

                <Photo
                  src={neighbour.image}
                  alt={neighbour.name}
                  className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-[1.045]"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                />

                <div className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-noir via-noir/95 to-transparent" />

                <div className="absolute inset-x-0 top-0 h-[18%] bg-gradient-to-b from-noir via-noir/85 to-transparent" />

                <div className="relative flex h-full flex-col justify-between p-7 md:p-9">
                  <span className="text-[12px] uppercase tracking-[0.14em] text-ivoire">
                    {dir}
                  </span>

                  <div>
                    <h3 className="font-revolve text-3xl leading-none text-ivoire md:text-4xl">
                      {neighbour.name}
                    </h3>

                    <p className="mt-3 max-w-sm text-[12px] leading-5 text-ivoire/70">
                      {neighbour.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </main>
  );
}
