"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { formatPrice, itemHref } from "@/lib/nubi/menu";
import { Cta, Eyebrow, PageHero, ReserveBanner } from "../../components/nubi-ui";
import { AddToSelection } from "../selection";
import { CarteIntrovable } from "../introuvable";
import { findSectionIn, useCarte } from "../use-carte";

export default function CarteCategoryView({ category }: { category: string }) {
  const sections = useCarte();
  const section = findSectionIn(sections, category);

  if (!section) {
    return (
      <CarteIntrovable
        title="Cette section a"
        accent="disparu."
        lead="Elle n'est plus servie. La carte en cours est disponible sur place et dans toutes ses sections en ligne."
      />
    );
  }

  const index = sections.findIndex((entry) => entry.slug === category);
  const nextSection = sections[(index + 1) % sections.length];

  return (
    <main className="nubi-jour bg-blanc text-encre">
      <PageHero
        image={section.image}
        alt={`L'ambiance ${section.title.toLowerCase()} du NUBI`}
        eyebrow={`${section.number}`}
        title={section.title}
        accent="."
        lead={section.intro}
        footer={
          <>
            <Link
              href="/carte"
              className="inline-flex items-center gap-3 text-ivoire/60 transition-colors duration-300 hover:text-or"
            >
              <ArrowLeft size={13} />
              Toute la carte
            </Link>

            <span>{section.items.length} références</span>
          </>
        }
      />

      {/* =========================================================
          GRILLE
      ========================================================= */}

      <section className="px-6 py-24 md:px-10 md:py-32">
        <div className="nubi-shell">
          <Eyebrow className="mb-12">
            {section.subtitle}
          </Eyebrow>

          <div className="grid gap-px bg-ivoire/10 sm:grid-cols-2 lg:grid-cols-3">
            {section.items.map((item, itemIndex) => {
              const price = formatPrice(item);

              return (
                <article
                  key={item.slug}
                  className="nubi-nuit group relative bg-noir-profond text-ivoire"
                >
                  <Link
                    href={itemHref(item)}
                    className="block overflow-hidden"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading={itemIndex < 3 ? "eager" : "lazy"}
                        className="h-full w-full object-cover transition duration-1000 group-hover:scale-[1.06]"
                      />

                      {/* ORDRE DU 2026-10-28 — « n'assombris pas les plats et
                          autres sur le menu » : la nappe `inset-0` qui noyait la
                          tuile entière descend dans le bloc d'écriture, comme
                          sur les cartes de `/carte` (voir la note de la loi). Le
                          numéro du haut n'avait plus de voile sous lui : il
                          prend le halo local, la loi de la maison sur une
                          écriture posée sur une photo. */}
                      <span className="nubi-inscription absolute left-5 top-5 text-[10px] tracking-[0.25em] text-metal">
                        {String(itemIndex + 1).padStart(2, "0")}
                      </span>

                      <div className="nubi-inscription absolute inset-x-0 bottom-0 bg-gradient-to-t from-noir/85 via-noir/40 to-transparent p-5 pt-14">
                        <h2 className="font-revolve text-2xl leading-tight text-ivoire">
                          {item.name}
                        </h2>

                        <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-ivoire/50">
                          {item.description}
                        </p>

                        {price && (
                          <p className="mt-3 text-[11px] tracking-[0.18em] text-or">
                            {price}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>

                  <div className="flex items-center justify-between gap-4 border-t border-ivoire/10 px-5 py-4">
                    <Link
                      href={itemHref(item)}
                      className="inline-flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.25em] text-ivoire/60 transition-colors duration-500 hover:text-or"
                    >
                      Découvrir
                      <ArrowRight
                        size={13}
                        className="transition-transform duration-500 group-hover:translate-x-1"
                      />
                    </Link>

                    <AddToSelection item={item} compact />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          RETOUR / SECTION SUIVANTE
      ========================================================= */}

      <section className="border-t border-noir/10 px-6 py-16 md:px-10">
        <div className="nubi-shell flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
          <div>
            <Eyebrow className="mb-4">Continuer</Eyebrow>

            <Link
              href={`/carte/${nextSection.slug}`}
              className="font-revolve text-3xl leading-none text-ivoire transition-colors duration-500 hover:text-or md:text-4xl"
            >
              {nextSection.title}
            </Link>

            <p className="mt-3 text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
              {nextSection.subtitle}
            </p>
          </div>

          <Cta href={`/carte/${nextSection.slug}`} variant="outline">
            Voir la section
          </Cta>
        </div>
      </section>

      {/* « Commander sur place » mène à l'adresse, pas au formulaire de
          réservation, déjà dans le header et dans le pied. */}
      <ReserveBanner
        eyebrow={`NUBI · ${section.title}`}
        title="Commander"
        accent="sur place."
        lead="Sélectionnez vos verres et vos plats, nous les retrouvons à votre table."
        cta="Nous trouver"
        ctaHref="/contact"
      />
    </main>
  );
}
