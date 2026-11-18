"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { porteeSurFronton } from "@/lib/nubi/chrome";

import { Photo } from "@/components/photo";
/* Nubi — primitives de mise en page */

/* --- Grain de l'atmosphère, calé sur la home --- */

export function Grain() {
  return (
    <div
      aria-hidden="true"
      className="nubi-grain pointer-events-none fixed inset-0 z-[60] opacity-[0.025] mix-blend-screen"
    />
  );
}

export function Monogramme({
  className = "",
  anneau = true,
}: {
  className?: string;
  anneau?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {anneau && (
        <circle
          className="nubi-sceau-anneau"
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      )}

      <g className="nubi-sceau-n" fill="currentColor">
        <path d="M66.93 78.96C66.93 78.96 63.62 79.3 63.46 79.31C58.64 79.6 54.02 76.94 51.54 72.85C50.24 70.71 49.2 68.4 48.43 65.91C47.09 61.45 46.39 56.89 46.33 52.23C46.25 49.54 46.09 46.63 45.86 43.5C45.63 40.37 45.23 37.51 44.66 34.91C44.09 32.22 43.18 29.85 41.94 27.79C40.69 25.73 38.87 23.95 36.47 22.43C36.41 22.37 36.33 22.32 36.21 22.26C36.21 22.23 36.2 22.22 36.17 22.22L36.17 72.38C36.17 74.3 35.48 75.94 34.11 77.31C32.74 78.69 31.1 79.37 29.18 79.37L29.18 28.61C29.18 26.35 29.97 24.44 31.56 22.9C33.15 21.36 35.1 20.6 37.41 20.63C37.96 20.63 38.31 20.64 38.48 20.67C39.91 20.84 41.27 21.27 42.56 21.96C44.87 23.22 46.66 24.94 47.92 27.12C49.18 29.31 50.16 31.66 50.88 34.18C51.59 36.69 52.04 39.27 52.23 41.92C52.41 44.56 52.5 47.23 52.5 49.91C52.5 52.35 52.58 54.75 52.72 57.12C52.86 59.49 53.21 61.82 53.75 64.11C54.41 66.85 55.53 69.43 57.12 71.85C57.83 72.93 58.63 73.93 59.51 74.84C61.23 76.61 62.61 77.49 63.18 77.83C63.49 78.01 63.69 78.11 63.74 78.13C65.48 78.97 66.93 78.96 66.93 78.96Z" />
        <path d="M68.76 22.69C67.39 21.31 65.75 20.63 63.83 20.63L63.83 72.38C63.83 76.24 66.96 79.37 70.82 79.37L70.82 27.61C70.82 25.7 70.13 24.06 68.76 22.69Z" />
      </g>
    </svg>
  );
}

/* --- Halo de lumière tamisée --- */

export function Glow({
  color = "var(--nubi-halo)",
  className = "",
  opacity = "35",
  size = 500,
}: {
  color?: string;
  className?: string;
  opacity?: string;
  size?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full blur-[150px] ${className}`}
      style={{
        width: size,
        height: size,
        background: color,
        opacity: Number(opacity) / 100,
      }}
    />
  );
}

/* --- Surtitre : filet + capitales espacées --- */

/* La marque */
export function enMarque(texte: ReactNode): ReactNode {
  return texte;
}

export function Eyebrow({
  children,
  tone = "or",
  className = "",
}: {
  children: ReactNode;
  tone?: "or" | "lumiere" | "rouge" | "ivoire";
  className?: string;
}) {
  const tones = {
    or: "text-or",
    lumiere: "text-or",
    rouge: "text-or",
    ivoire: "text-ivoire/60",
  };

  return (
    <div className={`flex items-center ${className}`}>
      <span className={`text-[13px] uppercase tracking-[0.3em] ${tones[tone]}`}>
        {enMarque(children)}
      </span>
    </div>
  );
}

/* --- Titre display (police signature) --- */

export function Display({
  children,
  className = "",
  as: Tag = "h2",
}: {
  children: ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <Tag className={`font-revolve uppercase leading-[0.95] text-ivoire ${className}`}>
      {children}
    </Tag>
  );
}

/* --- Bouton de réservation / CTA --- */

export function Cta({
  children,
  href,
  variant = "solid",
  size = "md",
  tone = "or",
  newTab = false,
  className = "",
}: {
  children: ReactNode;
  href: string;
  variant?: "solid" | "outline" | "ghost" | "pleine";
  size?: "md" | "lg";

  tone?: "or" | "table" | "dehors" | "neutre";

  newTab?: boolean;
  className?: string;
}) {
  const densites = {
    solid: "",
    outline: "nubi-bouton-fruste",
    ghost: "nubi-bouton-nue",
    pleine: "nubi-bouton-pleine",
  };

  const teintes = {
    or: "",
    table: "nubi-bouton-table",
    dehors: "nubi-bouton-dehors",
    neutre: "nubi-bouton-neutre",
  };

  const sizes = {
    md: "gap-4 px-7 py-4 text-[10px] tracking-[0.25em]",
    lg: "min-h-14 w-full sm:min-h-16 gap-3 px-6 py-3 text-center text-[12px] tracking-[0.2em]",
  };

  return (
    <Link
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`nubi-bouton ${densites[variant]} ${teintes[tone]} group inline-flex items-center justify-center font-medium uppercase ${sizes[size]} ${className}`}
    >
      {children}

      <ArrowUpRight
        size={size === "lg" ? 18 : 15}
        className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
      />
    </Link>
  );
}

/* Lien d'accent, rendu comme un bouton */
export function UnderlineLink({
  children,
  href,
  newTab = false,
  className = "",
}: {
  children: ReactNode;
  href: string;

  newTab?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`nubi-bouton nubi-bouton-fruste group inline-flex w-fit items-center justify-center gap-4 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em] ${className}`}
    >
      {children}

      <ArrowUpRight
        size={15}
        className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
      />
    </Link>
  );
}

/* Hero pleine largeur commun à toutes les pages */

export function PageHero({
  image,
  alt,
  eyebrow,
  title,
  accent,
  lead,
  cta,
  ctaHref,
  cta2,
  cta2Href,
  cta2NewTab = false,
  variante = "plein",
  edition,
}: {
  variante?: "plein" | "journal";

  edition?: ReactNode;
  image: string;
  alt: string;
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  cta?: string;
  ctaHref?: string;

  cta2?: string;
  cta2Href?: string;

  cta2NewTab?: boolean;
  tone?: "or" | "rouge" | "lumiere";
  texte?: "bas" | "haut";
  align?: "left" | "center";
  remonte?: boolean;
}) {
  const porteLeFronton = porteeSurFronton(usePathname()) !== null;
  const journal = variante === "journal";

  const hauteur = journal ? "min-h-[76vh]" : "min-h-dvh";

  return (
    <section
      {...(porteLeFronton ? { "data-nubi-chrome": "fronton" } : {})}
      className={`nubi-fronton-blanc nubi-nuit relative overflow-hidden text-ivoire ${hauteur}`}
    >
      <Photo
        src={image}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
        fill
        sizes="100vw"
        priority
      />
      <div aria-hidden="true" className="absolute inset-0 bg-[rgb(10_8_16/0.22)]" />

      <div
        className={
          journal
            ? `nubi-shell relative z-10 flex w-full flex-col items-start justify-end pb-14 pt-[120px] text-left md:pt-[150px] ${hauteur}`
            : `relative z-10 mx-auto flex w-full max-w-[1400px] flex-col items-center justify-center px-3 pb-24 pt-[104px] text-center md:px-12 md:pt-[120px] ${hauteur}`
        }
      >
        {journal ? (
          <div className="flex w-full flex-wrap items-baseline justify-between gap-4 border-b border-ivoire/25 pb-4">
            <Eyebrow tone="ivoire" className="[&_span]:text-ivoire/80">{eyebrow}</Eyebrow>

            {edition && (
              <span
                suppressHydrationWarning
                className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60"
              >
                {edition}
              </span>
            )}
          </div>
        ) : (
          <Eyebrow tone="ivoire" className="justify-center [&_span]:text-ivoire/80">{eyebrow}</Eyebrow>
        )}

        <h1 className={`${journal ? "mt-8" : "mt-5"} font-revolve uppercase tracking-[0.06em] text-ivoire`}>
          {title}
          {accent && (
            <>
              {" "}
              <span>{accent}</span>
            </>
          )}
        </h1>
        {lead && <p className="mt-6 max-w-xl text-ivoire/85">{enMarque(lead)}</p>}
        {cta && ctaHref && (
          <div
            className={`flex w-full max-w-xl max-sm:flex-row max-sm:!gap-3 max-sm:px-2 flex-col gap-4 sm:flex-row ${
              journal ? "mt-9" : "mt-10 justify-center"
            }`}
          >
            <Cta href={ctaHref} variant="pleine" size="lg" className="max-sm:!w-auto max-sm:flex-1 max-sm:!px-0.5 max-sm:!text-[12px] max-sm:!tracking-[0.04em] max-sm:[&>svg]:hidden max-sm:!whitespace-normal whitespace-nowrap">
              {cta}
            </Cta>
            {cta2 && cta2Href && (
              <Cta href={cta2Href} variant="outline" size="lg" newTab={cta2NewTab} className="max-sm:!w-auto max-sm:flex-1 max-sm:!px-0.5 max-sm:!text-[12px] max-sm:!tracking-[0.04em] max-sm:[&>svg]:hidden max-sm:!whitespace-normal whitespace-nowrap">
                {cta2}
              </Cta>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/* --- En-tête de section --- */

export function SectionHeading({
  eyebrow,
  title,
  accent,
  lead,
  align = "left",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  tone?: "or" | "rouge" | "lumiere";
  align?: "left" | "center";
  className?: string;
}) {
  const centre = align === "center";

  return (
    <div className={centre ? `text-center ${className}` : className}>
      {eyebrow && <Eyebrow className={centre ? "justify-center" : ""}>{eyebrow}</Eyebrow>}
      <h2 className="mt-4 font-revolve uppercase leading-[0.95] text-ivoire">
        {title}
        {accent && (
          <>
            {" "}
            <span className="text-or">{accent}</span>
          </>
        )}
      </h2>
      {lead && (
        <p className={`mt-5 text-ivoire/70 ${centre ? "mx-auto max-w-xl" : "max-w-lg"}`}>
          {enMarque(lead)}
        </p>
      )}
    </div>
  );
}
