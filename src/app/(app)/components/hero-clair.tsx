"use client";

import type { ReactNode } from "react";
import { Cta, enMarque } from "./nubi-ui";

/* =========================================================
   HÉROS DE PAGE — style de l'accueil (2026-11-05)
   Même hero que l'accueil : la photo entière sous un voile uniforme, le
   texte blanc centré, la photo s'arrête net sur le blanc. Les props
   d'origine sont gardées pour que carte, contact et terrasse n'aient
   rien à changer. Version d'avant : `hero-clair.tsx.avant-style-accueil-05-11`.
========================================================= */

export function HeroClair({
  reperes,
  title,
  accent,
  lead,
  image,
  alt,
  principale,
  secondaire,
  note,
  fiche,
}: {
  reperes: string[];
  title: ReactNode;
  accent: ReactNode;
  lead: ReactNode;
  image: string;
  alt: string;
  principale: { label: string; href: string; newTab?: boolean };
  secondaire?: { label: string; href: string; newTab?: boolean };
  note?: string;
  fiche?: { label: string; value: ReactNode };
}) {
  const [etiquette, ...autres] = reperes;
  const pied = [...autres, ...(note ? [note] : [])];

  return (
    <section
      data-nubi-chrome="fronton"
      className="nubi-fronton-blanc nubi-nuit relative min-h-dvh overflow-hidden text-ivoire"
    >
      <img src={image} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-[rgb(10_8_16/0.5)]" />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1400px] flex-col items-center justify-center px-6 pb-28 pt-[104px] text-center md:px-12 md:pt-[120px]">
        {etiquette && (
          <p className="text-[13px] uppercase tracking-[0.3em] text-ivoire/80">{etiquette}</p>
        )}
        <h1 className="mt-5 font-revolve uppercase tracking-[0.06em] text-ivoire">
          {title} {accent}
        </h1>
        <p className="mt-6 max-w-xl text-ivoire/85">{enMarque(lead)}</p>

        <div className="mt-10 flex w-full max-w-xl flex-col justify-center gap-4 sm:flex-row">
          <Cta href={principale.href} variant="pleine" size="lg" newTab={principale.newTab} className="whitespace-nowrap">
            {principale.label}
          </Cta>
          {secondaire && (
            <Cta href={secondaire.href} variant="outline" size="lg" newTab={secondaire.newTab} className="whitespace-nowrap">
              {secondaire.label}
            </Cta>
          )}
        </div>

        {(pied.length > 0 || fiche) && (
          <p className="absolute inset-x-6 bottom-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[13px] uppercase tracking-[0.2em] text-ivoire/80">
            {pied.map((element) => (
              <span key={element}>{element}</span>
            ))}
            {fiche && (
              <span>
                {fiche.label} · {fiche.value}
              </span>
            )}
          </p>
        )}
      </div>
    </section>
  );
}
