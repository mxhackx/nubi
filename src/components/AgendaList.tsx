"use client";

import { useMemo, useState } from "react";
import Reveal from "./Reveal";
import Section from "./ui/Section";
import SectionHeading from "./ui/SectionHeading";
import EventCard from "./EventCard";
import SpecularButton from "./ui/SpecularButton";
import {
  AGENDA,
  CATEGORIES,
  FILTRES_VIDES,
  JOURS_SEMAINE,
  MOIS,
  compteLabel,
  filtrer,
  filtresActifs,
  monthKey,
  monthLabel,
  type Filtres,
} from "@/lib/agenda";
import type { NubiEvent } from "@/lib/content";

/* =========================================================
   L'AGENDA FILTRABLE

   Toute la liste tient dans ce composant : c'est lui qui retient les
   filtres, et un seul. Les rendez-vous sont groupés par mois, du plus
   ancien au plus récent — les soirées passées restent visibles, la
   maison ne réécrit pas son histoire.

   « Maintenant » arrive du serveur, en prop : calculé ici, l'heure de
   Cotonou serait celle du navigateur, et deux visiteurs ne verraient
   pas le même « Passé ».
========================================================= */

/* Six cartes, puis six autres. Le mois en cours se découvre sans
   faire défiler les trois quarts de l'année. */
const PALIER = 6;

const t = AGENDA.filtres;

export default function AgendaList({ maintenant }: { maintenant: number }) {
  const [filtres, setFiltres] = useState<Filtres>(FILTRES_VIDES);
  const [palier, setPalier] = useState(PALIER);

  /* Un seul passage sur la liste : filtrer, couper au palier, puis
     ranger par mois. Les trois nombres viennent du même calcul. */
  const { buckets, reste, total } = useMemo(() => {
    const resultats = filtrer(filtres);
    const visibles = resultats.slice(0, palier);

    const groupes: { mois: string; evenements: NubiEvent[] }[] = [];
    for (const event of visibles) {
      const mois = monthKey(event.startsAt);
      const courant = groupes[groupes.length - 1];
      if (courant && courant.mois === mois) courant.evenements.push(event);
      else groupes.push({ mois, evenements: [event] });
    }

    return { buckets: groupes, reste: resultats.length - visibles.length, total: resultats.length };
  }, [filtres, palier]);

  const maj = <Cle extends keyof Filtres>(cle: Cle, valeur: Filtres[Cle]) => {
    setFiltres((current) => ({ ...current, [cle]: valeur }));
    setPalier(PALIER);
  };

  /* Depuis la liste des types, on ne change pas seulement le filtre :
     on remonte voir le résultat. */
  const choisirCategorie = (categorie: string) => {
    maj("categorie", categorie);
    document.getElementById("rendez-vous")?.scrollIntoView({ block: "start" });
  };

  const actifs = filtresActifs(filtres);

  return (
    <>
      <Section
        id="rendez-vous"
        heading={
          <SectionHeading eyebrow={t.eyebrow} title={t.title} lede={t.lede} />
        }
        aside={
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {actifs && <span className="text-wine-deep">{t.actifs}</span>}
            <span aria-live="polite">{compteLabel(total, t)}</span>
            {actifs && (
              <button
                type="button"
                onClick={() => {
                  setFiltres(FILTRES_VIDES);
                  setPalier(PALIER);
                }}
                className="navlink font-medium text-ink"
              >
                {t.reset}
              </button>
            )}
          </p>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <label className="block">
            <span className="mb-1.5 block text-xs text-ink-soft">{t.recherche}</span>
            <input
              className="field"
              type="search"
              value={filtres.recherche}
              onChange={(event) => maj("recherche", event.target.value)}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs text-ink-soft">{t.categorie}</span>
            <select
              className="field"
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

          <label className="block">
            <span className="mb-1.5 block text-xs text-ink-soft">{t.mois}</span>
            <select
              className="field"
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

          <label className="block">
            <span className="mb-1.5 block text-xs text-ink-soft">{t.jour}</span>
            <select
              className="field"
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
        </div>

        {total === 0 ? (
          <div className="mt-12 rounded-[var(--radius-card)] border border-[var(--color-line)] bg-surface-raised p-7 sm:p-9">
            <p className="eyebrow">{AGENDA.vide.eyebrow}</p>
            <h3 className="mt-3 text-[1.5rem]">{AGENDA.vide.title}</h3>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-ink-soft">
              {AGENDA.vide.lede}
            </p>
            <button
              type="button"
              onClick={() => {
                setFiltres(FILTRES_VIDES);
                setPalier(PALIER);
              }}
              className="navlink mt-6 text-sm font-medium text-ink"
            >
              {AGENDA.vide.reset}
            </button>
          </div>
        ) : (
          <div className="mt-12 space-y-14">
            {buckets.map(({ mois, evenements }) => (
              <div key={mois}>
                <Reveal>
                  <h3 className="text-[1.4rem] sm:text-[1.6rem]">{monthLabel(mois)}</h3>
                  <p className="mt-1 text-xs text-ink-soft">
                    {compteLabel(evenements.length, AGENDA.mois)}
                  </p>
                </Reveal>

                <ul className="mt-8 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {evenements.map((event, index) => (
                    <Reveal as="li" key={event.slug} delay={index * 70}>
                      <EventCard event={event} maintenant={maintenant} />
                    </Reveal>
                  ))}
                </ul>
              </div>
            ))}

            {reste > 0 && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[var(--color-line)] pt-9">
                <SpecularButton size="md" tone="line" onClick={() => setPalier((v) => v + PALIER)}>
                  {AGENDA.suite.label}
                </SpecularButton>
                <p className="text-xs text-ink-soft">
                  {AGENDA.suite.reste.replace("{n}", String(reste))}
                </p>
              </div>
            )}
          </div>
        )}
      </Section>

      {/* Les genres de la maison, tels qu'ils apparaissent dans les données :
          cliquer sur l'un d'eux filtre la liste et remonte au premier mois. */}
      <Section
        id="univers"
        heading={
          <SectionHeading
            eyebrow={AGENDA.types.eyebrow}
            title={AGENDA.types.title}
            lede={AGENDA.types.lede}
          />
        }
      >
        <ul className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-line)] bg-[var(--color-line)] sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((categorie) => {
            const actif = filtres.categorie === categorie;
            return (
              <li key={categorie} className="bg-surface-raised">
                <button
                  type="button"
                  onClick={() => choisirCategorie(categorie)}
                  className="flex w-full items-baseline justify-between gap-4 p-6 text-left"
                >
                  <span className={`text-[1.15rem] ${actif ? "text-wine-deep" : ""}`}>
                    {categorie}
                  </span>
                  <span className="shrink-0 text-xs text-ink-soft">
                    {AGENDA.types.action}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
}
