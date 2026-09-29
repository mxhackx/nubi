"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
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

/* --- Ton des sections ---

   La home alterne déjà quatre fonds ; les pages internes s'appuient sur la
   même échelle au lieu de rester entièrement sombres. Chaque ton porte sa
   propre écriture : un accent qui lit bien sur son fond, et des filets
   assez discrets pour ne pas crier la couleur.
------------------------------------------------========= */

export type SurfaceTone = "noir" | "clair" | "vert" | "profond";

/* Un accent par univers : or (maison), rouge (restaurant), ciel (terrasse),
   violet (boîte). Chaque ton porte trois valeurs — médium, clair pour lire
   sur fond sombre, profond pour lire sur ivoire — comme la charte le fait
   déjà avec l'or et le rouge. */
type Accent = "or" | "rouge" | "lumiere" | "vert" | "ivoire" | "ciel" | "violet";

const GLOW_COLORS: Record<Accent, string> = {
  or: "#D4A44B",
  rouge: "#5E1820",
  lumiere: "#F1C75B",
  vert: "#18382D",
  ivoire: "#D4A44B",
  ciel: "#1F4658",
  violet: "#3B2560",
};

export const SURFACES: Record<
  SurfaceTone,
  {
    shell: string;
    body: string;
    muted: string;
    hairline: string;
    accent: Record<Accent, string>;
  }
> = {
  noir: {
    shell: "bg-noir text-ivoire",
    body: "text-ivoire",
    muted: "text-ivoire/50",
    hairline: "border-ivoire/10",
    accent: {
      or: "text-or",
      rouge: "text-rouge-clair",
      lumiere: "text-lumiere",
      vert: "text-ivoire/70",
      ivoire: "text-ivoire/60",
      ciel: "text-ciel",
      violet: "text-violet-clair",
    },
  },
  clair: {
    /* Sur ivoire, l'or #D4A44B tombe sous le seuil de lisibilité :
       l'accent d'une section claire est vert, rouge, ciel ou violet
       profond — jamais doré ni dans sa valeur claire. */
    shell: "bg-ivoire text-noir",
    body: "text-noir",
    muted: "text-noir/60",
    hairline: "border-noir/12",
    accent: {
      or: "text-noir",
      rouge: "text-rouge",
      lumiere: "text-noir",
      vert: "text-vert",
      ivoire: "text-noir/60",
      ciel: "text-ciel-profond",
      violet: "text-violet",
    },
  },
  vert: {
    shell: "bg-vert text-ivoire",
    body: "text-ivoire",
    muted: "text-ivoire/65",
    hairline: "border-ivoire/15",
    accent: {
      or: "text-lumiere",
      rouge: "text-lumiere",
      lumiere: "text-lumiere",
      vert: "text-ivoire",
      ivoire: "text-ivoire/70",
      ciel: "text-ciel-clair",
      violet: "text-violet-clair",
    },
  },
  profond: {
    shell: "bg-noir-profond text-ivoire",
    body: "text-ivoire",
    muted: "text-ivoire/45",
    hairline: "border-ivoire/10",
    accent: {
      or: "text-or",
      rouge: "text-rouge-clair",
      lumiere: "text-lumiere",
      vert: "text-ivoire/70",
      ivoire: "text-ivoire/60",
      ciel: "text-ciel",
      violet: "text-violet-clair",
    },
  },
};

/* --- Halo de lumière tamisée --- */
export function Glow({
  color = "#18382D",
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
  surface = "noir",
  rule = false,
  className = "",
}: {
  children: ReactNode;
  tone?: Accent;
  surface?: SurfaceTone;
  rule?: boolean;
  className?: string;
}) {
  const surface_ = SURFACES[surface];

  const rules: Record<Accent, string> = {
    or: "bg-or",
    lumiere: "bg-lumiere",
    rouge: "bg-rouge",
    vert: "bg-vert",
    ivoire: "bg-ivoire/40",
    ciel: "bg-ciel",
    violet: "bg-violet-clair",
  };

  /* Le filet d'une section claire se lit en valeur profonde, jamais en
     médium délavé ; l'or et le vert y restent verts botanique. */
  const rulesClair: Record<Accent, string> = {
    ...rules,
    or: "bg-vert",
    lumiere: "bg-vert",
    ivoire: "bg-noir/30",
    ciel: "bg-ciel-profond",
    violet: "bg-violet",
  };

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {rule && (
        <span
          className={`h-px w-14 ${
            surface === "clair" ? rulesClair[tone] : rules[tone]
          }`}
        />
      )}

      <span
        className={`text-[10px] font-medium uppercase tracking-[0.32em] ${surface_.accent[tone]}`}
      >
        {children}
      </span>
    </div>
  );
}

/* --- Titre display (police signature) --- */

export function Display({
  children,
  tone,
  surface = "noir",
  className = "",
  as: Tag = "h2",
}: {
  children: ReactNode;
  tone?: Accent;
  surface?: SurfaceTone;
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <Tag
      className={`font-revolve leading-[0.86] tracking-[-0.02em] ${
        tone ? SURFACES[surface].accent[tone] : SURFACES[surface].body
      } ${className}`}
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
  tone = "or",
  className = "",
}: {
  children: ReactNode;
  href: string;
  variant?: "solid" | "outline" | "ghost" | "noir" | "contour";
  tone?: Accent;
  className?: string;
}) {
  /* Peau des deux variantes plein cadre/sombre, par accent d'univers.
     Le bouton garde la même forme partout : seule la teinte change. */
  const skins: Record<Accent, { solid: string; outline: string }> = {
    or: {
      solid:
        "border border-or bg-or text-noir hover:border-lumiere hover:bg-lumiere",
      outline:
        "border border-ivoire/25 bg-transparent text-ivoire hover:border-or hover:text-or",
    },
    lumiere: {
      solid:
        "border border-lumiere bg-lumiere text-noir hover:border-or hover:bg-or",
      outline:
        "border border-ivoire/25 bg-transparent text-ivoire hover:border-lumiere hover:text-lumiere",
    },
    ciel: {
      solid:
        "border border-ciel bg-ciel text-noir hover:border-ciel-clair hover:bg-ciel-clair",
      outline:
        "border border-ivoire/25 bg-transparent text-ivoire hover:border-ciel hover:text-ciel",
    },
    violet: {
      solid:
        "border border-violet-clair bg-violet-clair text-noir hover:border-violet hover:bg-violet hover:text-ivoire",
      outline:
        "border border-ivoire/25 bg-transparent text-ivoire hover:border-violet-clair hover:text-violet-clair",
    },
    rouge: {
      solid:
        "border border-rouge bg-rouge text-ivoire hover:border-rouge-clair hover:bg-rouge-clair",
      outline:
        "border border-ivoire/25 bg-transparent text-ivoire hover:border-rouge-clair hover:text-rouge-clair",
    },
    vert: {
      solid: "border border-vert bg-vert text-ivoire hover:bg-vert-profond",
      outline:
        "border border-ivoire/25 bg-transparent text-ivoire hover:border-vert hover:text-ivoire/80",
    },
    ivoire: {
      solid:
        "border border-ivoire bg-ivoire text-noir hover:border-or hover:bg-or",
      outline: "border border-ivoire/25 bg-transparent text-ivoire hover:bg-ivoire/10",
    },
  };

  const variants = {
    solid: skins[tone].solid,
    outline: skins[tone].outline,
    ghost:
      "border border-transparent bg-ivoire text-noir hover:border-rouge hover:bg-rouge hover:text-ivoire",
    /* Deux rendus pour les sections claires : le plein noir remplace le
       plein or, le contour reprend le filet au lieu du liseré ivoire. */
    noir: "border border-noir bg-noir text-ivoire hover:border-vert hover:bg-vert",
    contour:
      "border border-noir/30 bg-transparent text-noir hover:border-noir hover:bg-noir hover:text-ivoire",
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
  tone?: Accent;
  className?: string;
}) {
  const tones: Record<Accent, string> = {
    or: "hover:border-or hover:text-or",
    /* #A9444E tombe à 2,97 sur noir ; seule sa variante claire s'y lit. */
    rouge: "hover:border-rouge-clair hover:text-rouge-clair",
    lumiere: "hover:border-lumiere hover:text-lumiere",
    ciel: "hover:border-ciel hover:text-ciel",
    violet: "hover:border-violet-clair hover:text-violet-clair",
    vert: "hover:border-ivoire/60 hover:text-ivoire/80",
    ivoire: "hover:border-ivoire hover:text-ivoire",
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

/* --- Hero pleine largeur commun à toutes les pages --- */

export function PageHero({
  image,
  eyebrow,
  title,
  accent,
  lead,
  cta,
  ctaHref,
  secondary,
  secondaryHref,
  tone = "or",
  ctaTone = "or",
  footer,
}: {
  image: string;
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  cta?: string;
  ctaHref?: string;
  /* Deuxième action du hero : découvrir avant de réserver. */
  secondary?: string;
  secondaryHref?: string;
  tone?: Accent;
  /* Les pages d'univers (terrasse, boîte) habillent leurs boutons de
     leur accent ; les autres pages gardent l'or de la maison. */
  ctaTone?: Accent;
  footer?: ReactNode;
}) {
  const accentClass = SURFACES.noir.accent[tone];

  const hasActions =
    Boolean(cta && ctaHref) || Boolean(secondary && secondaryHref);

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
      <Glow color={GLOW_COLORS[tone]} opacity="22" className="-left-32 top-1/3" />

      <div className="nubi-shell relative z-10 flex min-h-[92vh] flex-col justify-end pb-16 pt-36 md:pb-20">
        <div className="max-w-5xl">
          <Eyebrow tone={tone} rule className="mb-8">
            {eyebrow}
          </Eyebrow>

          <h1 className="font-revolve text-[clamp(3.6rem,11vw,10rem)] leading-[0.82] tracking-[-0.03em] text-ivoire">
            {title}
            {accent && (
              <>
                <br />
                <span className={accentClass}>{accent}</span>
              </>
            )}
          </h1>

          {(lead || hasActions) && (
            <div className="mt-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              {lead && (
                <p className="max-w-md text-sm leading-7 text-ivoire/60">
                  {lead}
                </p>
              )}

              {hasActions && (
                <div className="flex flex-wrap gap-4">
                  {cta && ctaHref && (
                    <Cta href={ctaHref} tone={ctaTone}>
                      {cta}
                    </Cta>
                  )}

                  {secondary && secondaryHref && (
                    <Cta href={secondaryHref} variant="outline" tone={ctaTone}>
                      {secondary}
                    </Cta>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {footer && (
          <div className="mt-16 flex items-end justify-between border-t border-ivoire/10 pt-5 text-[9px] uppercase tracking-[0.25em] text-ivoire/35">
            {footer}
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
  surface = "noir",
  align = "left",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  tone?: Accent;
  surface?: SurfaceTone;
  align?: "left" | "center";
  className?: string;
}) {
  const surface_ = SURFACES[surface];
  const accentClass = surface_.accent[tone];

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
          surface={surface}
          className={align === "center" ? "justify-center" : ""}
        >
          {eyebrow}
        </Eyebrow>
      )}

      <Display
        surface={surface}
        className={`mt-6 text-[clamp(2.6rem,6.5vw,5.5rem)] ${
          accent ? accentClass : ""
        }`}
      >
        {title}
        {accent && (
          <>
            <br />
            <span className={accentClass}>{accent}</span>
          </>
        )}
      </Display>

      {lead && (
        <p
          className={`mt-7 text-sm leading-7 ${surface_.muted} ${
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

/* --- Section habillée : fond, texte et filet d'un même ton ---

   Une page qui garde le même fond du haut en bas fatigue l'œil. Ce
   conteneur rend l'alternance triviale : on choisit le ton, la
   typographie suit. */

export function SectionShell({
  surface = "noir",
  id,
  className = "",
  children,
}: {
  surface?: SurfaceTone;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`relative overflow-hidden px-6 py-24 md:px-10 md:py-32 ${SURFACES[surface].shell} ${className}`}
    >
      {children}
    </section>
  );
}

/* --- Paire d'appels à l'agir : réserver d'abord, découvrir ensuite --- */

export function CtaPair({
  primary,
  secondary,
  surface = "noir",
  tone = "or",
  align = "left",
  className = "",
}: {
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  surface?: SurfaceTone;
  tone?: Accent;
  align?: "left" | "center";
  className?: string;
}) {
  const { t } = useI18n();

  /* Réserver d'abord, découvrir ensuite : les deux appels restent les
     mêmes sur tout le site, donc ils vivent dans la dictionnaire. */
  const primaryCta = primary ?? { label: t.ui.reserveTable, href: "/book" };
  const secondaryCta = secondary ?? { label: t.ui.viewCarte, href: "/carte" };

  const variants =
    surface === "clair"
      ? { primary: "noir" as const, secondary: "contour" as const }
      : { primary: "solid" as const, secondary: "outline" as const };

  return (
    <div
      className={`flex flex-col gap-4 sm:flex-row ${
        align === "center" ? `justify-center ${className}` : className
      }`}
    >
      <Cta href={primaryCta.href} variant={variants.primary} tone={tone}>
        {primaryCta.label}
      </Cta>

      <Cta href={secondaryCta.href} variant={variants.secondary} tone={tone}>
        {secondaryCta.label}
      </Cta>
    </div>
  );
}

/* --- Bandeau final de réservation, identique sur toutes les pages --- */

export function ReserveBanner({
  eyebrow,
  title,
  accent,
  lead,
  tone = "or",
  ctaTone = "or",
  primary,
  secondary,
}: {
  eyebrow?: string;
  title?: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  tone?: Accent;
  ctaTone?: Accent;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  const { t } = useI18n();

  return (
    <section className="relative overflow-hidden border-t border-ivoire/10 bg-noir-profond px-6 py-28 md:px-10 md:py-40">
      <Glow
        color={GLOW_COLORS[tone]}
        opacity="20"
        className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        size={560}
      />

      <div className="relative mx-auto max-w-[1000px] text-center">
        <Eyebrow tone={tone} className="justify-center">
          {eyebrow ?? t.ui.bannerEyebrow}
        </Eyebrow>

        <Display tone={tone} className="mt-7 text-[clamp(3rem,8vw,6.8rem)]">
          {title ?? t.ui.bannerTitle}
          <br />
          <span className={SURFACES.profond.accent[tone]}>
            {accent ?? t.ui.bannerAccent}
          </span>
        </Display>

        {lead && (
          <p className="mx-auto mt-8 max-w-md text-sm leading-7 text-ivoire/45">
            {lead}
          </p>
        )}

        <CtaPair
          className="mt-12"
          align="center"
          tone={ctaTone}
          primary={primary}
          secondary={secondary}
        />
      </div>
    </section>
  );
}
