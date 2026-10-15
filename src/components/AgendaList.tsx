"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, RotateCcw, Search, X } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./ui/SectionHeading";
import EventCard from "./EventCard";
import {
  AGENDA,
  CATEGORIES,
  FILTRES_VIDES,
  JOURS_SEMAINE,
  MOIS,
  compteLabel,
  duMois,
  filtrer,
  filtresActifs,
  monthLabel,
  type Filtres,
} from "@/lib/agenda";

/* =========================================================
   LE TABLEAU DE BORD DE L'AGENDA

   L'ordre de parcours vient de la page d'événements de nubi, et il est
   pensé : les mois d'abord (02), les genres de soirée ensuite (03), les
   filtres ENFIN, en bandeau d'encre. Choisir un genre se fait après avoir
   vu la programmation, pas avant — c'est la main qui descend vers le
   réglage, jamais le réglage qui bloque la lecture.

   Trois temps, un seul état : les filtres vivent ici, et la liste des
   mois se recompose au-dessus d'eux.
========================================================= */

/* Six cartes par mois, puis six autres. Le mois en cours se découvre sans
   faire défiler les trois quarts de l'année. */
const PALIER = 6;

const t = AGENDA.filtres;

export default function AgendaList({
  maintenant,
  exclure,
}: {
  maintenant: number;
  /** La soirée déjà passée à la une : la liste ne la répète pas. */
  exclure?: string;
}) {
  const [filtres, setFiltres] = useState<Filtres>(FILTRES_VIDES);
  const [palier, setPalier] = useState(PALIER);

  /* Un seul passage sur la liste, puis une repartition par mois : les
     trois nombres (total, mois visibles, reste) viennent du même calcul. */
  const { groupes, total } = useMemo(() => {
    const resultats = filtrer(filtres).filter((event) => event.slug !== exclure);

    const groupes = MOIS.map((mois) => ({
      mois,
      evenements: duMois(mois, resultats),
    })).filter((groupe) => groupe.evenements.length > 0);

    return { groupes, total: resultats.length };
  }, [filtres, exclure]);

  const maj = <Cle extends keyof Filtres>(cle: Cle, valeur: Filtres[Cle]) => {
    setFiltres((current) => ({ ...current, [cle]: valeur }));
    setPalier(PALIER);
  };

  /* Depuis la liste des genres, on ne change pas seulement le filtre : on
     descend le voir, la bande de filtres étant en bout de parcours. */
  const choisirCategorie = (categorie: string) => {
    maj("categorie", filtres.categorie === categorie ? "toutes" : categorie);
    document.getElementById("filtrer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const reinitialiser = () => {
    setFiltres(FILTRES_VIDES);
    setPalier(PALIER);
  };

  const actifs = filtresActifs(filtres);

  return (
    <>
      {/* 02 — les mois, du plus ancien au plus récent */}
      {groupes.map((groupe, index) => {
        const [mois, annee] = monthLabel(groupe.mois).split(" ");
        const visibles = groupe.evenements.slice(0, palier);
        const reste = groupe.evenements.length - visibles.length;

        return (
          <section
            key={groupe.mois}
            className="border-t border-[var(--color-line)]"
            id={`mois-${groupe.mois}`}
          >
            <div className="shell py-20 sm:py-24">
              {/* Le titre du mois et son comptage se pilent et se centrent en
                  portrait ; le face-à-face revient à md. */}
              <div className="flex flex-col items-center gap-y-6 text-center md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-x-12 md:text-left">
                <SectionHeading
                  eyebrow={`${String(index + 2).padStart(2, "0")} / Calendar`}
                  title={mois}
                  display
                />
                <Reveal delay={120}>
                  <p className="text-[0.625rem] uppercase tracking-[0.2em] text-ink-soft">
                    <span className="text-wine">{annee}.</span>{" "}
                    {compteLabel(groupe.evenements.length, AGENDA.mois)}
                  </p>
                </Reveal>
              </div>

              <ul className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {visibles.map((event, cardIndex) => (
                  <Reveal as="li" key={event.slug} delay={cardIndex * 70}>
                    <EventCard event={event} maintenant={maintenant} />
                  </Reveal>
                ))}
              </ul>

              {reste > 0 && (
                <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button
                    type="button"
                    onClick={() => setPalier((valeur) => valeur + PALIER)}
                    className="plaque plaque-pleine inline-flex items-center gap-4 px-6 py-3.5 text-[0.6875rem] font-medium uppercase tracking-[0.2em]"
                  >
                    {AGENDA.suite.label}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <p className="text-xs text-ink-soft">
                    {AGENDA.suite.reste.replace("{n}", String(reste))}
                  </p>
                </div>
              )}
            </div>
          </section>
        );
      })}

      {total === 0 && (
        <section className="border-t border-[var(--color-line)]">
          <div className="shell py-24 text-center sm:py-32">
            <Reveal>
              <p className="eyebrow justify-center">{AGENDA.vide.eyebrow}</p>
              <h2 className="face-display mt-6 text-[clamp(2rem,5vw,3.2rem)]">
                {AGENDA.vide.title}
              </h2>
              <p className="mx-auto mt-6 max-w-md leading-relaxed text-ink-soft">
                {AGENDA.vide.lede}
              </p>
              <button
                type="button"
                onClick={reinitialiser}
                className="plaque plaque-pleine mt-10 inline-flex items-center gap-3 px-6 py-3.5 text-[0.6875rem] font-medium uppercase tracking-[0.2em]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {AGENDA.vide.reset}
              </button>
            </Reveal>
          </div>
        </section>
      )}

      {/* 03 — les genres de soirée : une ligne par genre, le chiffre devant,
          la flèche en face, et le filet qui se tend sous la main. */}
      <section className="border-t border-[var(--color-line)]">
        <div className="shell py-20 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.45fr_1fr]">
            <SectionHeading
              eyebrow={AGENDA.types.eyebrow}
              title={AGENDA.types.title}
              lede={AGENDA.types.lede}
              display
            />

            <div className="grid border-t border-[var(--color-line)]">
              {CATEGORIES.map((categorie, index) => {
                const choisi = filtres.categorie === categorie;

                return (
                  <button
                    key={categorie}
                    type="button"
                    onClick={() => choisirCategorie(categorie)}
                    aria-pressed={choisi}
                    className="group relative flex items-center justify-between gap-6 border-b border-[var(--color-line)] py-6 text-left transition-all duration-500 hover:px-4"
                  >
                    <span className="flex items-baseline gap-5">
                      <span className="text-[0.6875rem] tracking-[0.2em] text-wine">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`face-display text-[1.75rem] leading-none md:text-[2.1rem] ${
                          choisi ? "text-brand-deep" : "text-ink"
                        }`}
                      >
                        {categorie}
                      </span>
                    </span>

                    <ArrowUpRight
                      className="h-5 w-5 shrink-0 text-brand transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                      aria-hidden="true"
                    />

                    <span className="absolute bottom-0 left-0 h-px w-0 bg-brand transition-all duration-500 group-hover:w-full" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 05 — la bande de filtres, en bout de parcours et sur l'encre : la
          seule entorse au blanc de la page, comme le bandeau de nubi. */}
      <section id="filtrer" className="scroll-mt-24 bg-encre text-canvas">
        <div className="shell py-14 sm:py-16">
          {/* Le rang de tête de la bande se centre en portrait, comme
              partout : à 390 px, le titre et le comptage s'empilaient déjà,
              mais collés au bord gauche. */}
          <div className="mb-9 flex flex-col items-center gap-4 border-b border-canvas/12 pb-7 text-center md:flex-row md:items-end md:justify-between md:text-left">
            <div>
              <p className="text-[0.625rem] font-medium uppercase tracking-[0.22em] text-brand-soft">
                {t.eyebrowBande}
              </p>
              <h2 className="face-display mt-5 text-[clamp(1.75rem,3.2vw,2.5rem)] leading-none">
                {t.title}
              </h2>
            </div>

            <p className="text-[0.625rem] uppercase tracking-[0.22em] text-canvas/60" aria-live="polite">
              {compteLabel(total, t)}
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">{t.recherche}</span>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-canvas/50"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <input
                className="champ-nuit pl-11 pr-11"
                type="search"
                placeholder={t.recherche}
                value={filtres.recherche}
                onChange={(event) => maj("recherche", event.target.value)}
              />
              {filtres.recherche && (
                <button
                  type="button"
                  onClick={() => maj("recherche", "")}
                  aria-label="Effacer la recherche"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-canvas/50 transition-colors hover:text-canvas"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              )}
            </label>

            <label className="lg:min-w-[190px]">
              <span className="sr-only">{t.mois}</span>
              <select
                className="champ-nuit"
                value={filtres.mois}
                onChange={(event) => maj("mois", event.target.value)}
              >
                <option value="tous">{t.moisTous}</option>
                {MOIS.map((mois) => (
                  <option key={mois} value={mois}>
                    {monthLabel(mois)}
                  </option>
                ))}
              </select>
            </label>

            <label className="lg:min-w-[190px]">
              <span className="sr-only">{t.jour}</span>
              <select
                className="champ-nuit"
                value={String(filtres.jour)}
                onChange={(event) =>
                  maj("jour", event.target.value === "tous" ? "tous" : Number(event.target.value))
                }
              >
                <option value="tous">{t.jourTous}</option>
                {JOURS_SEMAINE.map((jour) => (
                  <option key={jour.index} value={jour.index}>
                    {jour.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="lg:min-w-[190px]">
              <span className="sr-only">{t.categorie}</span>
              <select
                className="champ-nuit"
                value={filtres.categorie}
                onChange={(event) => maj("categorie", event.target.value)}
              >
                <option value="toutes">{t.categorieToutes}</option>
                {CATEGORIES.map((categorie) => (
                  <option key={categorie} value={categorie}>
                    {categorie}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {actifs && (
            <div className="mt-7 flex items-center justify-between gap-6 border-t border-canvas/12 pt-6">
              <p className="text-[0.625rem] uppercase tracking-[0.22em] text-canvas/60">
                {t.actifs}
              </p>
              <button
                type="button"
                onClick={reinitialiser}
                className="text-[0.8125rem] font-medium uppercase tracking-[0.2em] text-canvas underline underline-offset-4 transition-colors hover:text-brand-soft"
              >
                {t.reset}
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
