"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { ArrowRight } from "lucide-react";

import { itemHref } from "@/lib/nubi/menu";
import {
  Cta,
  Display,
  Eyebrow,
  PageHero,
  Plate,
  ReserveBanner,
} from "@/components/nubi-ui";
import { AddToSelection } from "../../selection";
import { CarteIntrovable } from "../../introuvable";
import { findItemIn, useCarte } from "../../use-carte";

export default function DishView({
  category,
  slug,
}: {
  category: string;
  slug: string;
}) {
  const { t } = useI18n();
  const sections = useCarte();
  const entry = findItemIn(sections, category, slug);

  if (!entry) {
    return (
      <CarteIntrovable
        title={t.carte.introvableTitle}
        accent={t.carte.introvableAccent}
        lead={t.carte.introvableLead}
      />
    );
  }

  const { section, item, index, total, previous, next } = entry;

  return (
    <main className="bg-blanc text-encre">
      <PageHero
        image={item.image}
        eyebrow={`${item.category} · ${item.categoryLabel}`}
        title={item.name}
        lead={item.description}
        scrim="clair"
        tone="brand"
        ctaTone="brand"
        imageAlt={item.name}
        cta={t.ui.reserveTable}
        ctaHref="/book"
        secondary={t.carte.viewCarte}
        secondaryHref="/carte"
        footer={
          <>
            <Link
              href="/carte"
              className="text-encre/70 transition-colors duration-300 hover:text-violet"
            >
              ← {section.title}
            </Link>

            <span>{index + 1} / {total}</span>
          </>
        }
      />

      {/* =========================================================
          LE RÉCIT
      ========================================================= */}

      {item.details && (
        <section className="border-t border-encre/12 bg-perle py-24 md:py-32">
          <div className="nubi-shell nubi-vue grid gap-12 md:grid-cols-[0.35fr_1fr]">
            <Eyebrow surface="perle" rule>
              {t.carte.dishAboutEyebrow}
            </Eyebrow>

            <Display
              as="p"
              surface="perle"
              className="text-[clamp(1.8rem,3.6vw,3.4rem)] leading-[1.18]"
            >
              {item.details}
            </Display>
          </div>
        </section>
      )}

      {/* =========================================================
          LE DÉTAIL
      ========================================================= */}

      <section className="border-t border-encre/12 py-24 md:py-32">
        <div className="nubi-shell nubi-vue grid gap-16 md:grid-cols-[0.4fr_1fr]">
          <div>
            <Eyebrow rule>{t.carte.dishDetailEyebrow}</Eyebrow>

            <Display
              as="h2"
              surface="clair"
              className="mt-6 text-[clamp(2.6rem,5.5vw,4.6rem)]"
            >
              {t.carte.dishDetailTitleOne}
              <br />
              <span className="text-violet">{t.carte.dishDetailTitleTwo}</span>
            </Display>
          </div>

          <div className="nubi-glass-jour rounded-cadre px-6 md:px-9">
            {item.ingredients && item.ingredients.length > 0 && (
              <div className="grid gap-5 border-b border-encre/12 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[9px] uppercase tracking-[0.28em] text-encre/70">
                  {t.carte.dishIngredientsLabel}
                </p>

                <ul className="grid gap-3 sm:grid-cols-2">
                  {item.ingredients.map((ingredient) => (
                    <li
                      key={ingredient}
                      className="flex items-center gap-3 text-sm text-encre"
                    >
                      <span className="h-px w-1 bg-violet" />
                      {ingredient}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {item.preparation && (
              <div className="grid gap-5 border-b border-encre/12 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[9px] uppercase tracking-[0.28em] text-encre/70">
                  {t.carte.dishPreparationLabel}
                </p>

                <p className="max-w-xl text-sm leading-7 text-encre/70">
                  {item.preparation}
                </p>
              </div>
            )}

            {item.note && (
              <div className="grid gap-5 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[9px] uppercase tracking-[0.28em] text-encre/70">
                  {t.carte.dishNoteLabel}
                </p>

                <p className="max-w-xl text-sm leading-7 text-encre/70">
                  {item.note}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =========================================================
          VOTRE SÉLECTION
      ========================================================= */}

      <section className="border-t border-encre/12 bg-perle py-20 md:py-24">
        <div className="nubi-shell nubi-vue">
          <div className="nubi-glass-jour flex flex-col gap-8 rounded-cadre px-7 py-8 sm:flex-row sm:items-center sm:justify-between md:px-10 md:py-10">
            <div>
              <Eyebrow surface="perle">{t.carte.dishSelectionEyebrow}</Eyebrow>

              <Display as="h3" surface="perle" className="mt-4 text-4xl">
                {item.name}
              </Display>

              <p className="mt-3 text-sm text-encre/70">
                {t.carte.dishPriceNote}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <AddToSelection item={item} />

              <Cta href="/book" variant="noir">{t.carte.reserveShort}</Cta>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PRÉCÉDENT / SUIVANT

          Le peu de noir de la fiche : les deux visuels gardent leur
          lumière, la légende reste sur l'encre.
      ========================================================= */}

      <section className="bg-encre py-24 md:py-32">
        <div className="nubi-shell nubi-vue">
          <div className="mb-12 flex items-end justify-between gap-8">
            <div>
              <Eyebrow tone="brand">{t.carte.dishContinueEyebrow}</Eyebrow>

              <Display
                as="h2"
                className="mt-5 text-[clamp(2.4rem,5.5vw,4.5rem)]"
              >
                {t.carte.dishContinueTitle}
              </Display>
            </div>

            <Link
              href="/carte"
              className="hidden items-center gap-3 text-[9px] font-medium uppercase tracking-[0.25em] text-mauve-clair/75 transition-colors duration-500 hover:text-violet-clair sm:inline-flex"
            >
              {t.carte.wholeCarte}
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 md:gap-8">
            {[
              { neighbour: previous, dir: t.carte.neighbourPrev },
              { neighbour: next, dir: t.carte.neighbourNext },
            ].map(({ neighbour, dir }) => (
              <Link
                key={dir}
                href={itemHref(neighbour)}
                className="nubi-glass group flex flex-col overflow-hidden rounded-cadre hover:border-violet-clair/50"
              >
                <Plate
                  alt={neighbour.name}
                  height="aspect-[16/10]"
                  imgClassName="transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
                  radius="rounded-none"
                  src={neighbour.image}
                  surface="noir"
                />

                <div className="flex flex-1 flex-col gap-4 p-7 md:p-9">
                  <span className="text-[9px] uppercase tracking-[0.25em] text-violet-clair">
                    {dir}
                  </span>

                  <Display as="h3" className="text-[clamp(1.9rem,3.4vw,2.7rem)]">
                    {neighbour.name}
                  </Display>

                  <p className="max-w-sm text-[11px] leading-5 text-mauve-clair/75">
                    {neighbour.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ReserveBanner
        eyebrow={`NUBI · ${item.categoryLabel}`}
        title={t.carte.dishBannerTitle}
        accent={t.carte.dishBannerAccent}
        lead={item.description}
      />
    </main>
  );
}
