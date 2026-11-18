"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Cta, enMarque } from "./nubi-ui";

import { Photo } from "@/components/photo";
const DUREE_IMAGE_MS = 3000;

export function HeroClair({
  etiquette,
  title,
  accent,
  lead,
  image,
  alt,
  principale,
  secondaire,
  diaporama,
}: {
  etiquette: string;
  title: ReactNode;
  accent: ReactNode;
  lead: ReactNode;
  image: string;
  alt: string;
  principale: { label: string; href: string; newTab?: boolean };
  secondaire?: { label: string; href: string; newTab?: boolean };
  diaporama?: string[];
}) {
  const reduit = useReducedMotion();
  const [actif, setActif] = useState(0);
  const total = diaporama?.length ?? 0;

  useEffect(() => {
    if (reduit || total < 2) return;

    const minuteur = window.setInterval(
      () => setActif((rang) => (rang + 1) % total),
      DUREE_IMAGE_MS,
    );

    return () => window.clearInterval(minuteur);
  }, [reduit, total]);

  return (
    <section
      data-nubi-chrome="fronton"
      className="nubi-fronton-blanc nubi-nuit relative min-h-dvh overflow-hidden text-ivoire"
    >
      {total > 1 ? (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 overflow-hidden"
        >
          {(diaporama ?? []).map((src, rang) => (
            <Photo
              key={`${src}-${rang}`}
              src={src}
              alt={alt}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1500ms] ease-in-out ${ rang === actif ? "opacity-100" : "opacity-0" }`}
              fill
              sizes="100vw"
              priority
            />
          ))}
        </div>
      ) : (
        <Photo
          src={image}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover"
          fill
          sizes="100vw"
          priority
        />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-[rgb(10_8_16/0.22)]" />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1400px] flex-col items-center justify-center px-3 pb-28 pt-[104px] text-center md:px-12 md:pt-[120px]">
        {etiquette && (
          <p className="text-[13px] uppercase tracking-[0.3em] text-ivoire/80">{etiquette}</p>
        )}
        <h1 className="mt-5 font-revolve uppercase tracking-[0.06em] text-ivoire">
          {title} {accent}
        </h1>
        <p className="mt-6 max-w-xl text-ivoire/85">{enMarque(lead)}</p>

        <div className="mt-10 flex w-full max-w-xl max-sm:flex-row max-sm:!gap-3 max-sm:px-2 flex-col justify-center gap-4 sm:flex-row">
          <Cta href={principale.href} variant="pleine" size="lg" newTab={principale.newTab} className="max-sm:!w-auto max-sm:flex-1 max-sm:!px-0.5 max-sm:!text-[12px] max-sm:!tracking-[0.04em] max-sm:[&>svg]:hidden max-sm:!whitespace-normal whitespace-nowrap">
            {principale.label}
          </Cta>
          {secondaire && (
            <Cta href={secondaire.href} variant="outline" size="lg" newTab={secondaire.newTab} className="max-sm:!w-auto max-sm:flex-1 max-sm:!px-0.5 max-sm:!text-[12px] max-sm:!tracking-[0.04em] max-sm:[&>svg]:hidden max-sm:!whitespace-normal whitespace-nowrap">
              {secondaire.label}
            </Cta>
          )}
        </div>
      </div>
    </section>
  );
}
