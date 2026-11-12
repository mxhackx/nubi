"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { porteeSurFronton } from "@/lib/nubi/chrome";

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

/* --- Le sceau : la « version icône » de la charte (p. 9-10) ---

   L'anneau et les deux tracés du « N » sont relevés AU VECTORIEL dans le
   PDF (pages 9 et 10), puis rebasés dans un `viewBox 0 0 100 100` : le
   cercle y fait 46 de rayon, exactement les 51,94 pt / 103,89 pt de la
   page. Rien n'est redessiné à main levée, et le signe garde sa proportion
   à toute taille.

   Il n'a pas de couleur : `currentColor`. Le sceau prend donc la teinte de
   ce qui l'entoure — l'ivoire du header, l'encre d'un pied de page, le
   blanc d'une plaque — sans qu'une portée de plus soit écrite dans
   `globals.css`.

   Le filet de l'anneau fait 2 unités pour 92 de diamètre, soit 2,2 %. La
   charte pose un cheveu à 0,96 % (1 pt sur 104) : à 44 px, la taille du
   sceau mobile, ce cheveu tombe à 0,42 px et ne se trace plus. C'est la
   seule liberté prise sur le dessin, et elle ne change que l'épaisseur.
   Sous ~32 px, c'est l'anneau qu'on retire (`anneau={false}`) et le « N »
   se lit seul — la charte le prévoit : « peut être utilisé seul ».

   Les deux classes `nubi-sceau-*` sont là pour la cérémonie d'ouverture,
   qui les anime sous `.nubi-ouverture-sceau` ; ailleurs elles sont inertes. */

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
  className = "",
}: {
  children: ReactNode;
  tone?: "or" | "lumiere" | "rouge" | "ivoire";
  className?: string;
}) {
  /* Style de l'accueil (2026-11-05) : l'étiquette framboise, une seule taille. */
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
  /* La teinte de la plaque. Par défaut `or` : le bouton prend l'accent de la
     page où il est posé — le violet de la boîte, le bleu de la terrasse,
     l'or du sunset — sans que la page ait à le nommer. `table` et `dehors`
     forcent l'accent d'un univers (la gastronomie, les terrasses) là où le
     bouton parle d'un lieu précis ; `neutre` donne la glace d'ivoire, sans
     teinte, pour les back-offices et les rangées. */
  tone?: "or" | "table" | "dehors" | "neutre";
  /* Une sortie (carte externe, itinéraire) garde la page en place. */
  newTab?: boolean;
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

/* --- Lien d'accent, rendu comme un bouton ---

   ORDRE DU 2026-10-30 — « les liens soulignés comme "Toute la carte" et
   autres, fais-en des boutons ». Le trait sous le mot disparaît : la porte
   prend la glace frugale des boutons secondaires (`nubi-bouton-fruste`),
   la même matière que les `Cta variant="outline"`, et la flèche du lieu.
   Le composant garde son nom historique pour ne pas réécrire dix appels,
   mais il ne rend plus un lien souligné : il rend un bouton. */
export function UnderlineLink({
  children,
  href,
  newTab = false,
  className = "",
}: {
  children: ReactNode;
  href: string;
  /* Un lien qui garde l'onglet actuel permet de revenir en arrière avec le
     bouton du navigateur ; c'est le comportement par défaut, et celui de la
     carte complète. `newTab` n'est là que pour les sorties qui doivent
     laisser la page en place (réservation externe, document). */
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

/* --- Hero pleine largeur commun à toutes les pages --- */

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
  footer,
  plein = false,
  variante = "plein",
  edition,
}: {
  /* Toute la hauteur de l'écran (2026-11-05 : le restaurant gastronomique). */
  plein?: boolean;
  /* LE FRONTON SE DÉCLINE EN DEUX GRAINS (2026-11-10) :
     · `plein` — le hero de l'accueil, écriture centrée sur toute la hauteur ;
     · `journal` — la manchette d'une page éditoriale : bande plus courte,
       écriture calée en bas à gauche sur la gouttière du corps, filet et
       ligne d'édition en tête. La photographie et son voile ne changent pas. */
  variante?: "plein" | "journal";
  /* La ligne d'édition, à droite du filet de la manchette. */
  edition?: ReactNode;
  image: string;
  alt: string;
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  cta?: string;
  ctaHref?: string;
  /* Deuxième porte, en glace : toute page à fronton en pose deux
     (sauf la boîte, le restaurant et la réservation). */
  cta2?: string;
  cta2Href?: string;
  /* La seconde porte peut aussi sortir (itinéraire, plan) : elle garde alors
     la page en place, comme la `newTab` de `Cta`. */
  cta2NewTab?: boolean;
  tone?: "or" | "rouge" | "lumiere";
  footer?: ReactNode;
  texte?: "bas" | "haut";
  align?: "left" | "center";
  remonte?: boolean;
}) {
  /* Le hero de l'accueil, pour toutes les pages (2026-11-05) : la photo
     entière, un voile uniforme, le texte blanc centré. Aucun dégradé, et la
     photo s'arrête net sur le blanc de la page. */
  const porteLeFronton = porteeSurFronton(usePathname()) !== null;
  const journal = variante === "journal";

  /* La manchette du journal ne prend pas toute la hauteur : la première
     bande de la page doit s'annoncer sous elle. Sa réserve haute reste
     celle du chrome (`pt-[150px]`), et sa gouttière est celle du corps
     (`nubi-shell`) pour que le filet d'édition tombe exactement sur les
     filets du fil. */
  const hauteur = journal ? "min-h-[76vh]" : "min-h-dvh";

  return (
    <section
      {...(porteLeFronton ? { "data-nubi-chrome": "fronton" } : {})}
      className={`nubi-fronton-blanc nubi-nuit relative overflow-hidden text-ivoire ${hauteur}`}
    >
      <img src={image} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-[rgb(10_8_16/0.5)]" />

      <div
        className={
          journal
            ? `nubi-shell relative z-10 flex w-full flex-col items-start justify-end pb-14 pt-[120px] text-left md:pt-[150px] ${hauteur}`
            : `relative z-10 mx-auto flex w-full max-w-[1400px] flex-col items-center justify-center px-6 pb-24 pt-[104px] text-center md:px-12 md:pt-[120px] ${hauteur}`
        }
      >
        {journal ? (
          /* LE FILET D'ÉDITION — le surtitre à gauche, la date à droite :
             c'est la seule règle de la manchette, et elle ouvre le journal. */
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
            className={`flex w-full max-w-xl flex-col gap-4 sm:flex-row ${
              journal ? "mt-9" : "mt-10 justify-center"
            }`}
          >
            <Cta href={ctaHref} variant="pleine" size="lg" className="whitespace-nowrap">
              {cta}
            </Cta>
            {cta2 && cta2Href && (
              <Cta href={cta2Href} variant="outline" size="lg" newTab={cta2NewTab} className="whitespace-nowrap">
                {cta2}
              </Cta>
            )}
          </div>
        )}
        {footer && (
          journal ? (
            /* LE COLOPHON — le pied de la manchette, sur le même filet que le
               corps, au lieu du bandeau centré du hero d'accueil. */
            <div className="mt-10 flex w-full flex-wrap items-center gap-x-8 gap-y-2 border-t border-ivoire/20 pt-4 text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
              {enMarque(footer)}
            </div>
          ) : (
            <div className="absolute inset-x-6 bottom-8 flex items-center justify-center gap-8 text-[13px] uppercase tracking-[0.2em] text-ivoire/80 md:inset-x-12">
              {enMarque(footer)}
            </div>
          )
        )}
      </div>
    </section>
  );
}

/* --- Le nom quand il est mis en lumière --- */

/* LOI DU 2026-10-21 : « quand le NUBI est mis en lumière, je préfère que tu
   utilises le logo ». Le nom de la maison ne s'écrit plus quand il tient l'
   accent lumineux d'un titre : il se montre, dessiné, la même image que le
   fronton de l'accueil.

   Deux mesures rather que du goût :
   — `h-[0.62em]` : l'échelle suit la FONTE du titre qu'elle couronne, et non
     un `vw` — à 11 `vw` de titre le mot faisait 158 px de corps, l'encre du
     logo à 0,62 `em` en fait 98, entre la capitale et l'ascendante ;
   — `brightness-0 invert` : la marque est dessinée à l'encre, et la maison a
     banni l'or. Le filtre est celui de la charte (`--nubi-marque`), en sens
     inverse : sur la photo du hero, la marque se lit blanche comme le reste
     de l'écriture.

   SOURCE VECTORIELLE LE 2026-10-27 — brief « corriger le logo qui apparaît
   pixelisé ». `/logo.png` faisait 146 px de haut : à l'échelle d'un titre de
   11 `vw` le mot était agrandi, et ses angles montaient en escalier.
   `/logo.svg` est le tracé de ce même fichier (recouvrement doux 0,96, masse
   d'encre 0,999) ; l'échelle en `em` et le filtre ne bougent pas. */
export function LogoDeMarque({ className = "" }: { className?: string }) {
  return (
    <img
      src="/logo.svg"
      alt="NUBI"
      className={`
        inline-block h-[0.62em] w-auto shrink-0
        align-middle
        brightness-0 invert
        ${className}
      `}
    />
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
  /* L'en-tête de section de l'accueil : étiquette, titre en capitales dont
     le dernier mot passe en framboise, texte en gris. */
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

/* --- Bandeau final : la sortie de page ---

   Il s'appelait « bandeau de réservation » et disait `Réserver` sur les
   treize pages — le mot revenait six fois par page (deux dans le chrome du
   haut, deux dans le pied, un dans le hero, ici). La réservation EST déjà
   dans le header et dans le pied, sur toute l'application : la sortie d'une
   page n'a donc plus à la répéter, elle ouvre la porte qui tient au sujet de
   la page. D'où `cta` et `ctaHref`, laissés à leur valeur d'origine par
   défaut pour que les pages non encore remaniées ne bougent pas. */

export function ReserveBanner({
  eyebrow = "NUBI · Cotonou",
  title = "Prenez",
  accent = "place.",
  lead,
  tone = "or",
  cta = "Réserver",
  ctaHref = "/book",
  surface = "jour",
}: {
  eyebrow?: string;
  title?: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  tone?: "or" | "rouge";
  cta?: ReactNode;
  ctaHref?: string;
  surface?: "jour" | "nuit";
}) {
  /* Même loi que dans `PageHero` : la seconde ligne du titre prend la valeur
     de la surface. Le marqueur ne se pose que sur la bande de NUIT — la liste
     d'ancêtres sombres est impossible ici, la racine de l'application est
     `bg-noir` et elle colorerait les onze bandeaux de jour, dont l'accent est
     le violet d'écriture validé. La boîte, seule page à passer `surface="nuit"`,
     reprend son néon par la portée `.nubi-club`. */
  const nuit = surface === "nuit";
  const accents = {
    or: nuit ? "text-or nubi-accent-titre" : "text-or",
    rouge: "text-rouge",
  };

  /* LOI DU 2026-10-21 — LE BANDEAU DU BAS EST EN JOUR. « Les sections du bas
     sur presque toutes les pages sont noires, je les veux en blanches » : les
     onze pages portent ce bandeau, il est donc corrigé une fois ici plutôt que
     onze fois là-bas. La portée `nubi-jour` est posée sur la bande elle-même,
     et non sur chaque écriture : l'ivoire y retombe à l'encre, le filet
     `ivoire/10` à un filet d'encre, et l'accent `or` au violet d'écriture — la
     maison ne choisit pas la couleur du texte, elle choisit la surface.
     Le `Glow` part avec le fond sombre : un bouquet flouté de 560 px n'a
 jamais été qu'une teinte peinte sur une surface, et sur le blanc il ne dit
     plus rien. Les mesures verticales sont réduites d'un cran (112 / 160 px
     au lieu de 160 / 224) avec le pied de page compacte.

     LE « PRESQUE » DE LA LOI, DIT PAR `surface` (second ordre, le même jour) :
     « sur la page Boite je veux que le final cta soit comme avant ». La
     boîte de nuit est une page de nuit jusqu'au bout (`<main class="nubi-club
     bg-noir">`), et sa sortie blanche y faisait une couture blanche en bas
     d'une descente sombre. Le bandeau reprend donc sa surface d'avant —
     `bg-noir-profond`, son halo de 560 px et ses 112 / 160 px — sur place,
     par une valeur de prop, sans que les dix autres pages bougent. Une
     surface ne se redit pas page par page : elle se demande.

     ORDRE DU 2026-10-30 — « retire les lignes séparatrices de sections sur
     toutes les pages » : le bandeau ne porte plus de filet en tête. Le blanc
     (`nubi-jour bg-blanc`) ou le noir (`bg-noir-profond`) suffit à le
     détacher de la section qui précède ; sur la boîte, c'est la fin du noir
     qui fait la couture. */

  return (
    <section
      className={`
        relative overflow-hidden
        ${
          nuit
            ? "bg-noir-profond px-6 py-28 md:px-10 md:py-40"
            : "nubi-jour bg-blanc px-6 py-16 text-noir md:px-10 md:py-24"
        }
      `}
    >
      {nuit && (
        <Glow
          opacity="20"
          className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          size={560}
        />
      )}

      <div className="relative mx-auto max-w-[1000px] text-center">
        <Eyebrow tone={tone} className="justify-center">
          {eyebrow}
        </Eyebrow>

        {/* 74 px à 1440 : la bande de fin reste AU-DESSOUS du titre de hero
            (104) et AU-DESSUS du titre de section (66). À 108,8 elle criait
            plus fort que la page qu'elle fermait. */}
        <Display className="mt-7 text-[min(clamp(2.3rem,5.1vw,4.6rem),var(--nubi-plainte))]">
          {title}
          <br />
          <span className={accents[tone]}>{accent}</span>
        </Display>

        {lead && (
          <p className="mx-auto mt-8 max-w-xl text-base leading-8 text-ivoire/60">
            {enMarque(lead)}
          </p>
        )}

        <Cta href={ctaHref} className="mt-10">
          {cta}
        </Cta>
      </div>
    </section>
  );
}
