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

/* La nappe floue est du DÉCOR, et le décor du lieu se rend à l'argent (loi
   du 2026-10-06). Elle est donc lue en `var(--nubi-halo)` : posée en
   `style` inline, aucune utilitaire de surface ne l'atteindrait, mais un
   token, lui, descend de la portée du lieu — argent sur le site, bleu de
   mer sur l'agenda et le dehors, braise sur les tables, néon dans la boîte.
   Un lieu peut toujours dire son halo en `color` explicite ; sans lui, c'est
   la portée qui répond. */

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

/* --- La marque ---

   Le nom du lieu se lit dans sa police, même posé dans une étiquette ou
   une phrase d'interface : `NUBI` en Revolve, le reste en Poppins. Le
   geste est pris ici, une fois, aux exutoires de texte des primitives --
   les pages n'ont pas à ledger un span, et aucune occurrence ne peut
   être oubliée. Une chaîne qui ne porte pas le nom ressort intacte. */
export function enMarque(texte: ReactNode): ReactNode {
  if (typeof texte !== "string" || !texte.includes("NUBI")) {
    return texte;
  }

  return texte
    .split(/(NUBI)/g)
    .map((partie, index) =>
      partie === "NUBI" ? (
        <span key={index} className="font-revolve">
          NUBI
        </span>
      ) : (
        partie
      )
    );
}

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
  /* La clé `or` reste le nom historique de l'appel du lieu, mais un
     surtitre n'est pas un appel : c'est une étiquette. Elle prend donc le
     MÉTAL (loi du 2026-10-06 — « le décor de toutes les pages devient de
     l'argent et des nuances d'argent »). `--nubi-metal` rend l'argent
     profond sur le jour (6,7 sur le blanc de la marque) et l'argent clair
     sur l'encre (14,7), et un lieu peut le reprendre : la boîte le rend à
     son néon, parce que chez elle le métal EST la griffe. Le titre, lui,
     garde sa couleur pleine — c'est `accents`, dans les primitives. */
  const tones = {
    or: "text-metal",
    lumiere: "text-lumiere",
    rouge: "text-rouge",
    ivoire: "text-ivoire/60",
  };

  const rules = {
    or: "bg-metal",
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
  size = "md",
  tone = "or",
  className = "",
}: {
  children: ReactNode;
  href: string;
  variant?: "solid" | "outline" | "ghost" | "pleine";
  size?: "md" | "lg";
  /* La teinte de la plaque. Par défaut `or` : le bouton prend l'accent de la
     page où il est posé — le violet de la boîte, le bleu de la terrasse,
     l'or du sunset — sans que la page ait à le nommer. `table` et `dehors`
     forcent l'accent d'un univers (la gastronomie, les terrasses) là où le
     bouton parle d'un lieu précis ; `neutre` donne la glace d'ivoire, sans
     teinte, pour les back-offices et les rangées. */
  tone?: "or" | "table" | "dehors" | "neutre";
  className?: string;
}) {
  /* Trois densités de la même glace, écrites dans `globals.css` : la pleine
     plaque pour le geste principal, la glace frugale pour le secondaire, le
     bouton nu pour les listes. Plus aucun `bg-*` ni `text-*` ici — la couleur
     est dans la plaque, l'écriture reste l'encre de la page. */
  const densites = {
    solid: "",
    outline: "nubi-bouton-fruste",
    ghost: "nubi-bouton-nue",
    /* La pleine couleur posée au repos : c'est exactement l'état que le
       survol accorde aux trois autres, tenu d'emblée. Un fronton qui pose
       deux portes peut donc les distinguer sans inventer une quatrième
       matière — la principale est pleine, la seconde reste en glace. */
    pleine: "nubi-bouton-pleine",
  };

  const teintes = {
    or: "",
    table: "nubi-bouton-table",
    dehors: "nubi-bouton-dehors",
    neutre: "nubi-bouton-neutre",
  };

  /* Deux pas seulement. `md` est le bouton de partout ; `lg` est réservé aux
     fronts où le bouton doit tenir contre un titre monumentale — et il prend
     pour cela toute la place qu'on lui donne : `w-full` sur la colonne du
     hero, 64 px de haut pour que la porte se voie de loin. */
  const sizes = {
    md: "gap-4 px-7 py-4 text-[10px]",
    lg: "h-16 w-full gap-5 px-10 text-[13px]",
  };

  return (
    <Link
      href={href}
      className={`nubi-bouton ${densites[variant]} ${teintes[tone]} group inline-flex items-center justify-center font-medium uppercase tracking-[0.25em] ${sizes[size]} ${className}`}
    >
      {children}

      <ArrowUpRight
        size={size === "lg" ? 18 : 15}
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
  newTab = false,
  className = "",
}: {
  children: ReactNode;
  href: string;
  tone?: "or" | "rouge";
  /* Un lien qui garde l'onglet actuel permet de revenir en arrière avec le
     bouton du navigateur ; c'est le comportement par défaut, et celui de la
     carte complète. `newTab` n'est là que pour les sorties qui doivent
     laisser la page en place (réservation externe, document). */
  newTab?: boolean;
  className?: string;
}) {
  const tones = {
    or: "hover:border-or hover:text-or",
    rouge: "hover:border-rouge hover:text-rouge",
  };

  return (
    <Link
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-flex w-fit items-center gap-4 border-b border-ivoire/20 pb-3 text-[10px] font-medium uppercase tracking-[0.25em] text-ivoire transition-colors duration-500 ${tones[tone]} ${className}`}
    >
      {children}
      {/* La flèche dit où l'on va : oblique quand l'onglet se dédouble,
          droite quand la page prend la place de la session en cours. */}
      <span aria-hidden="true">{newTab ? "↗" : "→"}</span>
    </Link>
  );
}

/* --- Hero pleine largeur commun à toutes les pages --- */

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

  return (
    <section className="relative min-h-[92vh] overflow-hidden bg-noir">
      <img
        src={image}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div className="absolute inset-0 bg-noir/60" />
      <div className="absolute inset-0 bg-gradient-to-r from-noir via-noir/45 to-noir/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-noir via-transparent to-noir/40" />
      {/* L'halo du hero n'est plus une hexagonale par ton : c'est
          `--nubi-halo`, la nappe du lieu (argent sur le site, ciel sur
          l'agenda et le dehors, braise sur les tables, néon dans la boîte).
          Le `tone`, lui, ne sert plus qu'aux écritures pleines. */}
      <Glow opacity="22" className="-left-32 top-1/3" />

      <div className="nubi-shell relative z-10 flex min-h-[92vh] flex-col justify-end pb-16 pt-36 md:pb-20">
        <div className="max-w-5xl">
          <Eyebrow tone={tone} className="mb-8">
            {eyebrow}
          </Eyebrow>

          <h1 className="font-revolve text-[clamp(3.6rem,11vw,10rem)] leading-[0.82] tracking-[-0.03em] text-ivoire">
            {title}
            {accent && (
              <>
                <br />
                <span className={accents[tone]}>{accent}</span>
              </>
            )}
          </h1>

          {(lead || cta) && (
            <div className="mt-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              {lead && (
                <p className="max-w-md text-sm leading-7 text-ivoire/60">
                  {enMarque(lead)}
                </p>
              )}

              {cta && ctaHref && <Cta href={ctaHref}>{cta}</Cta>}
            </div>
          )}
        </div>

        {footer && (
          <div className="mt-16 flex items-end justify-between border-t border-ivoire/10 pt-5 text-[9px] uppercase tracking-[0.25em] text-ivoire/60">
            {enMarque(footer)}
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
          {enMarque(lead)}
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

  /* Une seule hexagonale posée en `style` inline ne se corrigait pas par la
     surface : la terrasse devait le dire ici (`glow="#CDD8E2"`). Depuis la
     loi du 2026-10-06, `Glow` lit `--nubi-halo` par défaut — le lieu répond
     de sa nappe, et le bandeau ne garde que l'écriture de son appel. */

  return (
    <section className="relative overflow-hidden border-t border-ivoire/10 bg-noir-profond px-6 py-28 md:px-10 md:py-40">
      <Glow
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
          <p className="mx-auto mt-8 max-w-md text-sm leading-7 text-ivoire/60">
            {enMarque(lead)}
          </p>
        )}

        <Cta href="/book" className="mt-10">
          Réserver
        </Cta>
      </div>
    </section>
  );
}
