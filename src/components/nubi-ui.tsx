"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

/* =========================================================
   NUBI — PRIMITIVES, D'APRÈS LES PHOTOS DU LIEU

   Le lieu ne se photographie que dans trois familles : le noir du ciel de
   Cotonou, le blanc froid de la terrasse de jour, et le violet de ses
   propres néons. Tout le site se tient là, et les différences d'univers
   viennent du fond et de la photo, jamais d'une couleur.

   Cinq motifs :

   · le LISÉRÉ — la façade n'est pas éclairée, elle est dessinée par un
     trait de LED. C'est `Contour`, et il remplace les halos.
   · le PLATEAU — les cocktails et les assiettes sont posés sur un noir
     absolu, dans un cadre arrêté, avec UNE seule tache de couleur. C'est
     `Plate`, et c'est ainsi que toute photo du site est montrée.
   · la BANDE PLEINE — jamais un mot ne se pose sur un visage. Le texte
     vit sur de l'encre pleine, sous ou à côté de la photo.
   · la GLACE — les bandeaux et les cartes sont des panneaux translucides
     posés sur la page, allumés sur leur arête haute.
   · la RONDEUR — trois rayons, un par nature de surface : le cadre photo,
     la carte, le champ.
========================================================= */

/* --- Grain de l'atmosphère --- */

export function Grain() {
  return (
    <div
      aria-hidden="true"
      className="nubi-grain pointer-events-none fixed inset-0 z-[60] opacity-[0.02] mix-blend-screen"
    />
  );
}

/* --- Ton des sections ---

   Chaque ton porte sa propre écriture : un accent qui s'y lit vraiment
   (les ratios sont mesurés sur les fonds réels, pas devinés) et des filets
   assez discrets pour ne pas concurrencer la photo.

   Deux familles de fonds seulement : les nuits (noir, profond, nuit
   bleutée) et les jours (blanc froid, marbre). Le sable de terrasse et le
   lin des tables sont sortis — la chaleur du lieu ne se met plus en
   surface, elle reste dans les photographies.
--------------------------------------------------------- */

export type SurfaceTone = "noir" | "clair" | "perle" | "profond" | "nuit";

/* Un accent de maison (le violet des néons), un accent de piste (le
   magenta, réservé à la boîte), et deux neutres de service. */
type Accent = "brand" | "neon" | "perle" | "ivoire";

export const SURFACES: Record<
  SurfaceTone,
  {
    shell: string;
    body: string;
    muted: string;
    hairline: string;
    /* Le fond est-il pâle ? C'est la seule question qui change les
       couleurs : une teinte lisible sur l'encre est illisible sur le
       blanc, et l'inverse est vrai aussi. */
    light: boolean;
    accent: Record<Accent, string>;
  }
> = {
  /* Le fond de page : le noir du ciel de Cotonou. Les filets en sont les
     reflets mauves, jamais du gris. */
  noir: {
    shell: "bg-encre text-blanc",
    body: "text-blanc",
    muted: "text-mauve-clair/75",
    hairline: "border-mauve/25",
    light: false,
    accent: {
      brand: "text-violet-clair",
      neon: "text-neon",
      perle: "text-perle",
      ivoire: "text-mauve-clair",
    },
  },
  /* Le jour de la terrasse : un blanc froid de ciel voilé. Aucune teinte
     claire ne s'y lit — une section pâle écrit en encre profonde. */
  clair: {
    shell: "bg-blanc text-encre",
    body: "text-encre",
    muted: "text-encre/70",
    hairline: "border-encre/12",
    light: true,
    accent: {
      brand: "text-violet",
      neon: "text-neon-profond",
      perle: "text-ombre",
      ivoire: "text-encre/70",
    },
  },
  /* Le marbre du comptoir et le ciel voilé : le jour, en plus grave. */
  perle: {
    shell: "bg-perle text-encre",
    body: "text-encre",
    muted: "text-encre/70",
    hairline: "border-encre/15",
    light: true,
    accent: {
      brand: "text-violet-profond",
      neon: "text-neon-profond",
      perle: "text-ombre",
      ivoire: "text-encre/70",
    },
  },
  /* Le noir absolu des façades : les bandeaux de fin de page. */
  profond: {
    shell: "bg-noir-profond text-blanc",
    body: "text-blanc",
    muted: "text-mauve-clair/75",
    hairline: "border-mauve/20",
    light: false,
    accent: {
      brand: "text-violet-clair",
      neon: "text-neon",
      perle: "text-perle",
      ivoire: "text-mauve-clair",
    },
  },
  /* La boîte : ses murs sont d'une nuit bleutée, le néon n'y est qu'un
     tube allumé dedans. */
  nuit: {
    shell: "bg-nuit text-blanc",
    body: "text-blanc",
    muted: "text-mauve-clair/75",
    hairline: "border-mauve/30",
    light: false,
    accent: {
      brand: "text-violet-clair",
      neon: "text-neon-clair",
      perle: "text-perle",
      ivoire: "text-mauve-clair",
    },
  },
};

/* --- Le liseré : trait de LED qui s'éteint aux deux bouts --- */

export function Contour({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`nubi-contour ${className}`} />;
}

/* --- Surtitre : filet + capitales espacées --- */

export function Eyebrow({
  children,
  tone = "brand",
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

  /* Le filet suit l'encre du ton : sur un fond pâle, aucune teinte claire
     ne porte sous 2:1. */
  const rules: Record<Accent, string> = surface_.light
    ? {
        brand: "bg-violet",
        neon: "bg-neon-profond",
        perle: "bg-encre/40",
        ivoire: "bg-encre/30",
      }
    : {
        brand: "bg-violet-clair",
        neon: "bg-neon",
        perle: "bg-perle",
        ivoire: "bg-mauve-clair/50",
      };

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {rule && (
        <span className={`h-px w-14 rounded-full ${rules[tone]}`} />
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
  as?: "h1" | "h2" | "h3" | "p";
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

/* --- Bouton d'action ---

   Plein = le violet de la maison sur l'encre ; le texte d'action est
   toujours de l'encre sur une couleur claire, jamais l'inverse.
   Vide = une glace posée sur le fond, allumée sur son arête. --- */

export function Cta({
  children,
  href,
  variant = "solid",
  tone = "brand",
  newTab = false,
  className = "",
}: {
  children: ReactNode;
  href: string;
  variant?: "solid" | "outline" | "ghost" | "noir" | "contour";
  tone?: Accent;
  newTab?: boolean;
  className?: string;
}) {
  const skins: Record<Accent, { solid: string; outline: string }> = {
    brand: {
      solid:
        "border border-violet bg-violet text-blanc hover:border-violet-clair hover:bg-violet-clair hover:text-encre",
      outline:
        "nubi-glass text-blanc hover:border-violet-clair hover:text-violet-clair",
    },
    perle: {
      solid: "border border-perle bg-perle text-encre hover:bg-blanc",
      outline: "nubi-glass text-blanc hover:border-perle hover:text-perle",
    },
    neon: {
      solid: "border border-neon bg-neon text-encre hover:bg-neon-clair",
      outline: "nubi-glass text-blanc hover:border-neon hover:text-neon",
    },
    ivoire: {
      solid: "border border-blanc bg-blanc text-encre hover:bg-violet-clair",
      outline: "nubi-glass text-blanc hover:border-blanc hover:text-blanc",
    },
  };

  const variants = {
    solid: skins[tone].solid,
    outline: skins[tone].outline,
    ghost: "border border-transparent bg-blanc text-encre hover:bg-violet-clair",
    /* Deux rendus pour les sections de jour : plein encre, ou filet
       d'encre — jamais une couleur pâle. */
    noir: "border border-encre bg-encre text-blanc hover:border-violet hover:bg-violet hover:text-blanc",
    contour:
      "border border-encre/25 bg-transparent text-encre hover:border-encre hover:bg-encre hover:text-blanc",
  };

  return (
    <Link
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`group inline-flex items-center justify-center gap-4 rounded-full px-8 py-4 text-[10px] font-medium uppercase tracking-[0.25em] transition-all duration-500 ${variants[variant]} ${className}`}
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
  tone = "brand",
  surface = "noir",
  newTab = false,
  className = "",
}: {
  children: ReactNode;
  href: string;
  tone?: Accent;
  surface?: SurfaceTone;
  newTab?: boolean;
  className?: string;
}) {
  /* Sur l'encre, l'accent s'allume au survol. Sur une surface de jour, il
     n'existe aucune teinte claire lisible : le survol prend l'encre
     profonde du ton, jamais la teinte vive. */
  const dark: Record<Accent, string> = {
    brand:
      "border-mauve/40 text-blanc hover:border-violet-clair hover:text-violet-clair",
    neon: "border-mauve/40 text-blanc hover:border-neon hover:text-neon",
    perle: "border-mauve/40 text-blanc hover:border-perle hover:text-perle",
    ivoire: "border-mauve/40 text-blanc hover:border-blanc hover:text-blanc",
  };

  const light: Record<Accent, string> = {
    brand: "border-encre/25 text-encre hover:border-violet hover:text-violet",
    neon: "border-encre/25 text-encre hover:border-neon-profond hover:text-neon-profond",
    perle: "border-encre/25 text-encre hover:border-ombre hover:text-ombre",
    ivoire: "border-encre/25 text-encre hover:border-encre hover:text-encre",
  };

  const map = SURFACES[surface].light ? light : dark;

  return (
    <Link
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-flex w-fit items-center gap-4 border-b pb-3 text-[10px] font-medium uppercase tracking-[0.25em] transition-colors duration-500 ${map[tone]} ${className}`}
    >
      {children}
      <span aria-hidden="true">↗</span>
    </Link>
  );
}

/* --- Le plateau : une photo posée sur l'encre, dans un cadre ---

   C'est la façon dont toutes les photos du lieu sont prises : un sujet,
   un fond sombre, une seule couleur. La légende, elle, ne se pose jamais
   sur l'image — elle prend sa propre bande de glace en dessous. --- */

export type PhotoFocus = "haut" | "centre" | "bas";

const CROP: Record<PhotoFocus, string> = {
  haut: "nubi-crop-haut",
  centre: "nubi-crop-centre",
  bas: "nubi-crop-bas",
};

export function Plate({
  src,
  alt,
  focus = "centre",
  height = "h-[42vh] max-h-[460px] min-h-[240px] md:h-[56vh] md:max-h-[620px]",
  caption,
  surface = "noir",
  className = "",
  imgClassName = "",
}: {
  src: string;
  alt: string;
  focus?: PhotoFocus;
  height?: string;
  caption?: ReactNode;
  surface?: SurfaceTone;
  className?: string;
  imgClassName?: string;
}) {
  const surface_ = SURFACES[surface];

  return (
    <figure
      className={`relative overflow-hidden rounded-cadre ${surface_.hairline} border ${
        surface_.light ? "bg-white/60" : "bg-panneau/40"
      } ${className}`}
    >
      <div className={`relative overflow-hidden ${height}`}>
        <img
          src={src}
          alt={alt}
          className={`nubi-photo ${CROP[focus]} ${imgClassName}`}
        />
      </div>

      {caption && (
        <figcaption
          className={`flex items-baseline justify-between gap-6 border-t ${surface_.hairline} bg-inherit px-6 py-5 text-[10px] uppercase tracking-[0.22em] ${surface_.muted}`}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/* --- Hero de page : deux implantations, aucune ne écrit sur un visage ---

   "bande"  — la photo en plateau, le titre sur l'encre en dessous.
   "franc"  — le titre à gauche sur l'encre, le plateau à droite. --- */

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
  tone = "brand",
  ctaTone = "brand",
  scrim = "sombre",
  footer,
  layout = "bande",
  focus = "centre",
  imageAlt = "",
  plateHeight,
}: {
  image: string;
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  cta?: string;
  ctaHref?: string;
  secondary?: string;
  secondaryHref?: string;
  tone?: Accent;
  ctaTone?: Accent;
  /* "clair" pose le hero sur le blanc froid de la terrasse : tout y est
     écrit à l'encre profonde. */
  scrim?: "sombre" | "clair";
  footer?: ReactNode;
  layout?: "bande" | "franc";
  focus?: PhotoFocus;
  imageAlt?: string;
  plateHeight?: string;
}) {
  const light = scrim === "clair";
  const surface: SurfaceTone = light ? "clair" : "noir";
  const surface_ = SURFACES[surface];
  const accentClass = surface_.accent[tone];

  const hasActions =
    Boolean(cta && ctaHref) || Boolean(secondary && secondaryHref);

  const heading = (
    <>
      <Eyebrow tone={tone} surface={surface} rule className="mb-8">
        {eyebrow}
      </Eyebrow>

      <h1
        className={`font-revolve text-[clamp(2.9rem,8.5vw,7.5rem)] leading-[0.85] tracking-[-0.03em] ${surface_.body}`}
      >
        {title}
        {accent && (
          <>
            <br />
            <span className={accentClass}>{accent}</span>
          </>
        )}
      </h1>
    </>
  );

  const actions = (
    <div className="flex flex-col gap-8">
      {lead && (
        <p className={`max-w-md text-sm leading-7 ${surface_.muted}`}>{lead}</p>
      )}

      {hasActions && (
        <div className="flex flex-wrap gap-4">
          {cta && ctaHref && (
            <Cta href={ctaHref} tone={ctaTone} variant={light ? "noir" : "solid"}>
              {cta}
            </Cta>
          )}

          {secondary && secondaryHref && (
            <Cta
              href={secondaryHref}
              variant={light ? "contour" : "outline"}
              tone={ctaTone}
            >
              {secondary}
            </Cta>
          )}
        </div>
      )}
    </div>
  );

  return (
    <section className={`relative overflow-hidden ${surface_.shell}`}>
      <div className="nubi-shell relative z-10 pb-16 pt-28 md:pb-24 md:pt-36">
        {layout === "bande" ? (
          <>
            <Plate
              src={image}
              alt={imageAlt}
              focus={focus}
              surface={surface}
              height={
                plateHeight ??
                "h-[46vh] max-h-[520px] min-h-[260px] md:h-[62vh] md:max-h-[660px]"
              }
            />

            <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-12 md:items-end md:gap-12">
              <div className="md:col-span-7">{heading}</div>
              <div className="md:col-span-5">{actions}</div>
            </div>
          </>
        ) : (
          <div className="grid items-center gap-12 md:grid-cols-12 md:gap-16">
            <div className="md:col-span-6">
              {heading}
              <div className="mt-12">{actions}</div>
            </div>

            <div className="md:col-span-6">
              <Plate
                src={image}
                alt={imageAlt}
                focus={focus}
                surface={surface}
                height={plateHeight ?? "h-[52vh] max-h-[620px] min-h-[320px]"}
              />
            </div>
          </div>
        )}

        {footer && (
          <div
            className={`mt-16 flex flex-wrap items-end justify-between gap-6 border-t pt-5 text-[9px] uppercase tracking-[0.25em] ${surface_.hairline} ${light ? "text-encre/70" : "text-mauve-clair/75"}`}
          >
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
  tone = "brand",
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
    <div className={align === "center" ? `text-center ${className}` : className}>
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
        className={`mt-6 text-[clamp(2.4rem,6vw,5rem)] ${accent ? accentClass : ""}`}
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

/* --- Gabarit d'implantation ---

   Le site n'a que trois largeurs de colonne : le gabarit de la page, la
   colonne dirigée par un titre, et la colonne de lecture. Elles vivent
   dans globals.css, donc aucune page n'a à inventer la sienne. */

export type ColumnWidth = "wide" | "column" | "read";

const COLUMN_CLASS: Record<ColumnWidth, string> = {
  wide: "",
  column: "nubi-column",
  read: "nubi-read",
};

export function Container({
  width = "wide",
  className = "",
  children,
}: {
  width?: ColumnWidth;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`nubi-shell relative z-10 ${COLUMN_CLASS[width]} ${className}`}>
      {children}
    </div>
  );
}

export function SectionShell({
  surface = "noir",
  width = "wide",
  id,
  contour = false,
  className = "",
  children,
}: {
  surface?: SurfaceTone;
  width?: ColumnWidth;
  id?: string;
  /* Le liseré d'ouverture : le seul ornement dont une section a besoin. */
  contour?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const surface_ = SURFACES[surface];

  return (
    <section
      id={id}
      className={`relative overflow-hidden py-28 md:py-40 ${surface_.shell} ${className}`}
    >
      {contour && (
        <div className="nubi-shell">
          <Contour className="mb-20 md:mb-28" />
        </div>
      )}

      <Container width={width}>{children}</Container>
    </section>
  );
}

/* --- Paire d'appels à l'agir : réserver d'abord, découvrir ensuite --- */

export function CtaPair({
  primary,
  secondary,
  surface = "noir",
  tone = "brand",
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
     mêmes sur tout le site, donc ils vivent dans le dictionnaire. */
  const primaryCta = primary ?? { label: t.ui.reserveTable, href: "/book" };
  const secondaryCta = secondary ?? { label: t.ui.viewCarte, href: "/carte" };

  const lightSurface = SURFACES[surface].light;

  const variants = lightSurface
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

/* --- Bandeau final de réservation, identique sur toutes les pages ---

   Le noir absolu des façades, ouvert et fermé par un liseré, et une dalle
   de glace au centre : c'est la dernière image du lieu avant l'action. --- */

export function ReserveBanner({
  eyebrow,
  title,
  accent,
  lead,
  tone = "brand",
  ctaTone = "brand",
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
    <section className="relative overflow-hidden bg-noir-profond py-28 md:py-40">
      <div className="nubi-shell">
        <Contour className="mb-20 md:mb-28" />
      </div>

      <Container width="read">
        <div className="nubi-glass rounded-cadre px-7 py-14 text-center md:px-14 md:py-16">
          <Eyebrow tone={tone} surface="profond" className="justify-center">
            {eyebrow ?? t.ui.bannerEyebrow}
          </Eyebrow>

          <Display
            tone={tone}
            surface="profond"
            className="mt-7 text-[clamp(2.8rem,7vw,6rem)]"
          >
            {title ?? t.ui.bannerTitle}
            <br />
            <span className={SURFACES.profond.accent[tone]}>
              {accent ?? t.ui.bannerAccent}
            </span>
          </Display>

          {lead && (
            <p className="mx-auto mt-8 max-w-md text-sm leading-7 text-mauve-clair/75">
              {lead}
            </p>
          )}

          <CtaPair
            className="mt-12 justify-center"
            align="center"
            tone={ctaTone}
            primary={primary}
            secondary={secondary}
          />
        </div>
      </Container>
    </section>
  );
}
