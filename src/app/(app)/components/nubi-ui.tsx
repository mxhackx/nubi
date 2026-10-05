"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

/* =========================================================
   NUBI — PRIMITIVES DE MISE EN PAGE

   Ces blocs sont partagés par toutes les pages pour que le
   rythme visuel de la home se retrouve partout : grain, halos,
   titres display, CTA dorés, heroes pleine largeur.
========================================================= */

/* --- Grain de l'atmosphère, calé sur la home --- */

export function Grain() {
  return (
    <div
      aria-hidden="true"
      className="nubi-grain pointer-events-none fixed inset-0 z-[60] opacity-[0.025] mix-blend-screen"
    />
  );
}

/* --- Halo de lumière tamisée --- */

export function Glow({
  color = "#130932",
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

export function Eyebrow({
  children,
  tone = "or",
  rule = false,
  className = "",
}: {
  children: ReactNode;
  tone?: "or" | "lumiere" | "rouge" | "ivoire";
  rule?: boolean;
  className?: string;
}) {
  const tones = {
    or: "text-or",
    lumiere: "text-lumiere",
    rouge: "text-rouge",
    ivoire: "text-ivoire/60",
  };

  const rules = {
    or: "bg-or",
    lumiere: "bg-lumiere",
    rouge: "bg-rouge",
    ivoire: "bg-ivoire/40",
  };

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {rule && <span className={`h-px w-14 ${rules[tone]}`} />}

      <span
        className={`text-[10px] font-medium uppercase tracking-[0.32em] ${tones[tone]}`}
      >
        {children}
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
    <Tag
      className={`font-revolve leading-[0.86] tracking-[-0.02em] text-ivoire ${className}`}
    >
      {children}
    </Tag>
  );
}

/* --- Bouton de réservation / CTA --- */

export function Cta({
  children,
  href,
  variant = "solid",
  className = "",
}: {
  children: ReactNode;
  href: string;
  variant?: "solid" | "outline" | "ghost";
  className?: string;
}) {
  const variants = {
    solid:
      "border border-or bg-or text-noir hover:border-lumiere hover:bg-lumiere",
    outline:
      "border border-ivoire/25 bg-transparent text-ivoire hover:border-or hover:text-or",
    ghost:
      "border border-transparent bg-ivoire text-noir hover:border-rouge hover:bg-rouge hover:text-ivoire",
  };

  return (
    <Link
      href={href}
      className={`group inline-flex items-center justify-center gap-4 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em] transition-all duration-500 ${variants[variant]} ${className}`}
    >
      {children}

      <ArrowUpRight
        size={15}
        className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
      />
    </Link>
  );
}

/* --- Lien suivez-moi souligné --- */

export function UnderlineLink({
  children,
  href,
  tone = "or",
  className = "",
}: {
  children: ReactNode;
  href: string;
  tone?: "or" | "rouge";
  className?: string;
}) {
  const tones = {
    or: "hover:border-or hover:text-or",
    rouge: "hover:border-rouge hover:text-rouge",
  };

  return (
    <Link
      href={href}
      className={`inline-flex w-fit items-center gap-4 border-b border-ivoire/20 pb-3 text-[10px] font-medium uppercase tracking-[0.25em] text-ivoire transition-colors duration-500 ${tones[tone]} ${className}`}
    >
      {children}
      <span aria-hidden="true">↗</span>
    </Link>
  );
}

/* --- Hero commune à toutes les pages ---

   La photo est un cadre, l'écriture est une glace posée dessous. Aucun mot
   ne se pose sur l'image — donc jamais sur un visage. Les pages appellent
   le même hero avec les mêmes mots : seule la composition bouge. */

export function PageHero({
  image,
  eyebrow,
  title,
  accent,
  lead,
  cta,
  ctaHref,
  tone = "or",
  footer,
}: {
  image: string;
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  cta?: string;
  ctaHref?: string;
  tone?: "or" | "rouge" | "lumiere";
  footer?: ReactNode;
}) {
  const accents = { or: "text-or", rouge: "text-rouge", lumiere: "text-lumiere" };
  const glows = {
    or: "#B98CE8",
    rouge: "#7A2620",
    lumiere: "#46BCE4",
  };

  return (
    <section className="relative overflow-hidden bg-noir pb-14 pt-28 md:pb-16 md:pt-32">
      <div className="nubi-shell relative">
        <div className="relative h-[38vh] overflow-hidden border border-ivoire/12 md:h-[48vh] lg:h-[56vh]">
          <img
            src={image}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-noir/70 via-noir/10 to-noir/25" />
          <Glow color={glows[tone]} opacity="22" className="-left-32 bottom-0" />
        </div>

        <div className="nubi-glass relative mt-4 px-6 py-10 md:mt-5 md:px-10 md:py-12">
          <div className="max-w-5xl">
            <Eyebrow tone={tone} className="mb-7">
              {eyebrow}
            </Eyebrow>

            <h1 className="font-revolve text-[clamp(3.2rem,9vw,8.5rem)] leading-[0.84] tracking-[-0.03em] text-ivoire">
              {title}
              {accent && (
                <>
                  <br />
                  <span className={accents[tone]}>{accent}</span>
                </>
              )}
            </h1>

            {(lead || cta) && (
              <div className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                {lead && (
                  <p className="max-w-md text-sm leading-7 text-ivoire/60">
                    {lead}
                  </p>
                )}

                {cta && ctaHref && <Cta href={ctaHref}>{cta}</Cta>}
              </div>
            )}
          </div>

          {footer && (
            <div className="mt-10 flex items-end justify-between border-t border-ivoire/10 pt-5 text-[9px] uppercase tracking-[0.25em] text-ivoire/35">
              {footer}
            </div>
          )}
        </div>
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
  tone = "or",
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
  const accents = { or: "text-or", rouge: "text-rouge", lumiere: "text-lumiere" };

  return (
    <div
      className={
        align === "center"
          ? `text-center ${className}`
          : `${className}`
      }
    >
      {eyebrow && (
        <Eyebrow
          tone={tone}
          className={align === "center" ? "justify-center" : ""}
        >
          {eyebrow}
        </Eyebrow>
      )}

      <Display
        className={`mt-6 text-[clamp(2.6rem,6.5vw,5.5rem)] ${
          accent ? accents[tone] : ""
        }`}
      >
        {title}
        {accent && (
          <>
            <br />
            <span className={accents[tone]}>{accent}</span>
          </>
        )}
      </Display>

      {lead && (
        <p
          className={`mt-7 text-sm leading-7 text-ivoire/50 ${
            align === "center" ? "mx-auto max-w-lg" : "max-w-md"
          }`}
        >
          {lead}
        </p>
      )}
    </div>
  );
}

/* --- Bandeau final de réservation, identique sur toutes les pages --- */

export function ReserveBanner({
  eyebrow = "NUBI · Cotonou",
  title = "Prenez",
  accent = "place.",
  lead,
  tone = "or",
}: {
  eyebrow?: string;
  title?: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  tone?: "or" | "rouge";
}) {
  const accents = { or: "text-or", rouge: "text-rouge" };
  const glows = { or: "#B98CE8", rouge: "#7A2620" };

  return (
    <section className="relative overflow-hidden border-t border-ivoire/10 bg-noir-profond px-6 py-28 md:px-10 md:py-40">
      <Glow
        color={glows[tone]}
        opacity="20"
        className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        size={560}
      />

      <div className="relative mx-auto max-w-[1000px] text-center">
        <Eyebrow tone={tone} className="justify-center">
          {eyebrow}
        </Eyebrow>

        <Display className="mt-7 text-[clamp(3rem,8vw,6.8rem)]">
          {title}
          <br />
          <span className={accents[tone]}>{accent}</span>
        </Display>

        {lead && (
          <p className="mx-auto mt-8 max-w-md text-sm leading-7 text-ivoire/45">
            {lead}
          </p>
        )}

        <Cta href="/book" className="mt-10">
          Réserver
        </Cta>
      </div>
    </section>
  );
}
