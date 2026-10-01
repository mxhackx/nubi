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
    <main className="bg-noir text-ivoire">
      <PageHero
        image={item.image}
        eyebrow={`${item.category} · ${item.categoryLabel}`}
        title={item.name}
        lead={item.description}
        tone="perle"
        cta={t.ui.reserveTable}
        ctaHref="/book"
        secondary={t.carte.viewCarte}
        secondaryHref="/carte"
        footer={
          <>
            <Link
              href="/carte"
              className="text-mauve-clair/75 transition-colors duration-300 hover:text-feu"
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
        <section className="border-b border-mauve/25 py-24 md:py-32">
          <div className="nubi-shell grid gap-12 md:grid-cols-[0.35fr_1fr]">
            <Eyebrow>{t.carte.dishAboutEyebrow}</Eyebrow>

            <Display
              as="p"
              className="text-[clamp(1.8rem,3.6vw,3.4rem)] leading-[1.18]"
              tone="ivoire"
            >
              {item.details}
            </Display>
          </div>
        </section>
      )}

      {/* =========================================================
          LE DÉTAIL
      ========================================================= */}

      <section className="bg-noir-profond py-24 md:py-32">
        <div className="nubi-shell grid gap-16 md:grid-cols-[0.4fr_1fr]">
          <div>
            <Eyebrow>{t.carte.dishDetailEyebrow}</Eyebrow>

            <Display
              as="h2"
              className="mt-6 text-[clamp(2.6rem,5.5vw,4.6rem)]"
            >
              {t.carte.dishDetailTitleOne}
              <br />
              {t.carte.dishDetailTitleTwo}
            </Display>
          </div>

          <div className="border-t border-mauve/25">
            {item.ingredients && item.ingredients.length > 0 && (
              <div className="grid gap-5 border-b border-mauve/25 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[9px] uppercase tracking-[0.28em] text-mauve-clair/75">
                  {t.carte.dishIngredientsLabel}
                </p>

                <ul className="grid gap-3 sm:grid-cols-2">
                  {item.ingredients.map((ingredient) => (
                    <li
                      key={ingredient}
                      className="flex items-center gap-3 text-sm text-mauve-clair/75"
                    >
                      <span className="h-px w-1 bg-feu" />
                      {ingredient}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {item.preparation && (
              <div className="grid gap-5 border-b border-mauve/25 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[9px] uppercase tracking-[0.28em] text-mauve-clair/75">
                  {t.carte.dishPreparationLabel}
                </p>

                <p className="max-w-xl text-sm leading-7 text-mauve-clair/75">
                  {item.preparation}
                </p>
              </div>
            )}

            {item.note && (
              <div className="grid gap-5 py-8 sm:grid-cols-[180px_1fr]">
                <p className="text-[9px] uppercase tracking-[0.28em] text-mauve-clair/75">
                  {t.carte.dishNoteLabel}
                </p>

                <p className="max-w-xl text-sm leading-7 text-mauve-clair/75">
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

      <section className="border-t border-mauve/25 py-20">
        <div className="nubi-shell flex flex-col gap-8 border border-mauve/35 bg-noir p-8 sm:flex-row sm:items-center sm:justify-between md:p-10">
          <div>
            <Eyebrow>{t.carte.dishSelectionEyebrow}</Eyebrow>

            <Display as="h3" className="mt-4 text-4xl">
              {item.name}
            </Display>

            <p className="mt-3 text-sm text-mauve-clair/75">
              {t.carte.dishPriceNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <AddToSelection item={item} />

            <Cta href="/book">{t.carte.reserveShort}</Cta>
          </div>
        </div>
      </section>

      {/* =========================================================
          PRÉCÉDENT / SUIVANT
      ========================================================= */}

      <section className="border-t border-mauve/25 py-24 md:py-32">
        <div className="nubi-shell">
          <div className="mb-12 flex items-end justify-between gap-8">
            <div>
              <Eyebrow>{t.carte.dishContinueEyebrow}</Eyebrow>

              <Display
                as="h2"
                className="mt-5 text-[clamp(2.4rem,5.5vw,4.5rem)]"
              >
                {t.carte.dishContinueTitle}
              </Display>
            </div>

            <Link
              href="/carte"
              className="hidden items-center gap-3 text-[9px] font-medium uppercase tracking-[0.25em] text-mauve-clair/75 transition-colors duration-500 hover:text-feu sm:inline-flex"
            >
              {t.carte.filterAll}
              <ArrowRight size={13} />
            </Link>
          </div>

          {/* Le visuel dans son cadre, le nom sur l'encre dessous : rien
              n'est écrit sur la photo, même à 40 %. */}
          <div className="grid gap-px bg-mauve/20 sm:grid-cols-2">
            {[
              { neighbour: previous, dir: t.carte.neighbourPrev },
              { neighbour: next, dir: t.carte.neighbourNext },
            ].map(({ neighbour, dir }) => (
              <Link
                key={dir}
                href={itemHref(neighbour)}
                className="group flex flex-col bg-noir"
              >
                <div className="nubi-cadre aspect-[16/10] overflow-hidden">
                  <img
                    alt={neighbour.name}
                    className="nubi-photo transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
                    loading="lazy"
                    src={neighbour.image}
                  />
                </div>

                <div className="flex flex-1 flex-col gap-4 p-7 md:p-9">
                  <span className="text-[9px] uppercase tracking-[0.25em] text-feu">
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
