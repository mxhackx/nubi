"use client";

/* =========================================================
   L'ACCUEIL, D'UN SEUL MORCEAU

   Les briques (la révélation au défilement, le lockup, la plaque, la surface
   de verre, la galerie en accordéon, l'écran d'ouverture) et les sept
   sections de l'accueil sont écrites ici, recopiées à l'identique depuis
   `components/`. Seuls restent dehors :

     · `SiteHeader` et `SiteFooter` — la barre et le pied sont partagés avec
       les autres pages et se suivent depuis leur fichier ;
     · les trois feuilles de style (`IntroSplash.css`, `GlassSurface.css`,
       `AccordionGallery.css`) : `@keyframes`, `@supports` et `@media` ne
       tiennent pas dans un `.tsx` ;
     · les données (`@/lib/content`, `@/lib/carte`, `@/lib/format`).

   Conséquence assumée : la page est un composant client, toujours rendu côté
   serveur au build. Les fichiers d'origine restent en place et servis aux
   autres pages ; une retouche de l'accueil se fait **ici**.
========================================================= */

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import "../components/IntroSplash.css";
import "../components/ui/AccordionGallery.css";
import "../components/ui/GlassSurface.css";
import {
  CONTACT,
  EVENTS,
  GALLERY,
  HOURS,
  REVIEWS,
  SPACES,
  type Review,
} from "@/lib/content";
import { COUNTS, cheminFiche, familleFiche, findItem, type CarteItem } from "@/lib/carte";
import { dayNumber, isUpcoming, monthShort, timeRange } from "@/lib/format";

/* =========================================================
   REVEAL — recopié de components/Reveal.tsx
========================================================= */


/* Une seule mécanique de révélation pour tout le site :
   le bloc monte de 18px et arrive à opacité 1, une fois. */


function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  as?: "div" | "section" | "li" | "figure" | "header";
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    /* En mouvement réduit, le CSS rend .reveal déjà visible : l’observateur
       reste le seul chemin qui donne l’état, rien à synchronous-seter ici. */
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShown(true);
            io.disconnect();
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      // @ts-expect-error — la ref est valide pour tous les tags autorisés
      ref={ref}
      className={`reveal ${className}`}
      data-shown={shown}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}

/* =========================================================
   BOUTON — recopié de components/ui/Bouton.tsx
========================================================= */


/* =========================================================
   LE BOUTON DE LA MAISON

   Deux styles, un seul mouvement, et plus rien de calculé : la matière est
   toute entière dans `.plaque`, `.plaque-pleine` et `.plaque-nue` à la fin de
   `globals.css`. Le composant ne fait que poser les classes — il n'est donc
   « client » nulle part, et aucune page n'embarque de WebGL pour aligner
   deux portées.

     · `pleine`  — le style du pied de page, généralisé : lavis nacré au
       repos, la couleur du lieu sous la main. C'est l'action principale.
     · `nue`     — le second style : le filet seul, sans fond. C'est la
       seconde action d'une portée — voir la carte, nous écrire, appeler.

   `fond="sombre"` n'est pas une troisième finition mais la même paire
   retournée : posée sur une photo ou sur l'encre, la pleine se charge du
   violet dès le repos et la nue prend le crème.

   Les trois tailles reprennent au pixel près l'échelle du bouton qu'elle
   remplace : mêmes graisses, mêmes paddings, même 4 px d'angle.
========================================================= */

const TAILLES = {
  sm: "px-[1.15rem] py-[0.55rem] text-[0.8125rem]",
  md: "px-[1.7rem] py-[0.8rem] text-[0.9375rem]",
  lg: "px-[2.2rem] py-4 text-[1.0625rem]",
} as const;

type BoutonProps = {
  children: React.ReactNode;
  /** Une adresse mène à un `<Link>`, son absence à un `<button>`. */
  href?: string;
  type?: "button" | "submit";
  taille?: keyof typeof TAILLES;
  variante?: "pleine" | "nue";
  fond?: "clair" | "sombre";
  /** L'état choisi : date, catégorie, espace déjà retenu. */
  active?: boolean;
  disabled?: boolean;
  className?: string;
};

function Bouton({
  children,
  href,
  type = "button",
  taille = "md",
  variante = "pleine",
  fond = "clair",
  active = false,
  disabled = false,
  className = "",
}: BoutonProps) {
  const classes = [
    "plaque",
    variante === "nue" ? "plaque-nue" : "plaque-pleine",
    fond === "sombre" ? "plaque-nuit" : "",
    TAILLES[taille],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <Link href={href} className={classes} data-on={active ? "true" : undefined}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled}
      data-on={active ? "true" : undefined}
    >
      {children}
    </button>
  );
}

/* =========================================================
   GLASSSURFACE — recopié de components/ui/GlassSurface.tsx
========================================================= */


/* =========================================================
   SURFACE DE VERRE

   Une seule recette, réutilisée partout : le fond derrière la
   surface est flouté puis légèrement distordu par un bruit SVG.
   Le contenu, lui, reste net — on ne déforme jamais un texte.

   url() dans backdrop-filter n'est pas universel : la règle de
   base ne pose qu'un flou, et le @supports ajoute la distorsion
   quand le moteur sait la faire. Sans quoi on obtient du verre
   dépoli simple, jamais une surface cassée.
========================================================= */


type GlassSurfaceProps = {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** Rayon de la surface — on reste sur celui des cartes du site. */
  borderRadius?: number;
  /** Flou du fond, en px. */
  blur?: number;
  /** Amplitude du déplacement, en px. Au-delà de 12, la nappe ondule. */
  displace?: number;
  /** Taille du grain, en px : plus c'est grand, plus la distorsion est lente. */
  distortionScale?: number;
  /** Décalé chromatique par couche, en px. */
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  /** Teinte posée sur le verre, couleur pure (pas de dégradé). */
  tint?: string;
  opacity?: number;
  mixBlendMode?: React.CSSProperties["mixBlendMode"];
};

function GlassSurface({
  children,
  className = "",
  style,
  /* Le verre épouse le carré de la charte (4px), jamais un rayon propre. */
  borderRadius = 4,
  blur = 7,
  displace = 7,
  distortionScale = 130,
  redOffset = 0,
  greenOffset = 1,
  blueOffset = 2,
  tint = "color-mix(in srgb, var(--color-canvas) 46%, transparent)",
  opacity = 1,
  mixBlendMode = "normal",
}: GlassSurfaceProps) {
  // useId renvoie des « : » : on les retire pour garder un fragment d'URL propre.
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  const filterId = `glass-${raw}`;
  const baseFrequency = 1 / Math.max(distortionScale, 12);

  return (
    <div
      className={`glass ${className}`.trim()}
      style={
        {
          ...style,
          borderRadius: `${borderRadius}px`,
          "--glass-blur": `${blur}px`,
          "--glass-url": `url(#${filterId})`,
          "--glass-tint": tint,
          "--glass-opacity": `${opacity}`,
        } as React.CSSProperties
      }
    >
      <svg className="glass__defs" aria-hidden="true" focusable="false">
        <defs>
          <filter
            id={filterId}
            x="-8%"
            y="-8%"
            width="116%"
            height="116%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency={baseFrequency}
              numOctaves="1"
              seed="7"
              result="grain"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="grain"
              scale={displace}
              xChannelSelector="R"
              yChannelSelector="G"
              result="warp"
            />
            <feColorMatrix
              in="warp"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="r0"
            />
            <feColorMatrix
              in="warp"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="g0"
            />
            <feColorMatrix
              in="warp"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="b0"
            />
            <feOffset in="r0" dx={redOffset} dy={0} result="r" />
            <feOffset in="g0" dx={0} dy={greenOffset} result="g" />
            <feOffset in="b0" dx={0} dy={blueOffset} result="b" />
            <feBlend mode="screen" in="r" in2="g" result="rg" />
            <feBlend mode="screen" in="rg" in2="b" />
          </filter>
        </defs>
      </svg>

      <span className="glass__tint" style={{ mixBlendMode }} aria-hidden="true" />
      <span className="glass__edge" aria-hidden="true" />
      {children}
    </div>
  );
}

/* =========================================================
   ACCORDIONGALLERY — recopié de components/ui/AccordionGallery.tsx
========================================================= */


/* =========================================================
   GALERIE EN ACCORDÉON

   Trois panneaux, un seul ouvert. Celui qui prend la place
   découvre son texte ; les autres se replient en tranches
   verticales avec leur titre lu de bas en haut.

   Deux réglages comptent ici :
     --expand  la part du panneau ouvert (le reste se partage)
     --shift   la dérive de l'image, qui donne la profondeur

   Le tilt est facultatif et calé bas : 3°, pas 8. Au-delà, la
   photo part en objet de vitrine et le texte décroche.
========================================================= */


type AccordionPanel = {
  image: string;
  alt: string;
  label: string;
  caption?: string;
  badge?: string;
};

type AccordionGalleryProps = {
  items: AccordionPanel[];
  defaultIndex?: number;
  /** Index imposé depuis l'extérieur — la liste du lieu pilote l'accordéon. */
  activeIndex?: number;
  onActiveChange?: (index: number) => void;
  /** Part de la largeur prise par le panneau ouvert. */
  expandRatio?: number;
  trigger?: "hover" | "click";
  /** Seconde. */
  duration?: number;
  ease?: string;
  /** Amplitude de la dérive, en px. */
  parallax?: number;
  /** Décalé d'apparition des lignes de texte, en ms. */
  stagger?: number;
  /** Inclinaison maximale au pointeur, en degrés. 0 = aucune. */
  tilt?: number;
  /** Hauteur en pixels, ou valeur CSS telle quelle : `calc(100svh - 12rem)`
   *  sert quand le visuel doit absorber l'écran plutôt que de laisser du blanc. */
  height?: number | string;
  /** Sous 768 px l'accordéon se couche : on peut lui donner une hauteur distincte. */
  mobileHeight?: number | string;
  gap?: number;
  radius?: number;
  orientation?: "horizontal" | "vertical";
  grayscale?: boolean;
  showLabels?: boolean;
  /** Les visuels n'ont pas la même place partout : on laisse le parent le dire. */
  sizes?: string;
  overlayColor?: string;
  textColor?: string;
  accentColor?: string;
  /** Un seul panneau : la respiration lente remplace l'ouverture. */
  breathe?: boolean;
  /** Le visuel du haut de page arrive avant les autres. */
  priority?: boolean;
  className?: string;
  ariaLabel?: string;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Un nombre devient des pixels ; une chaîne est une valeur CSS déjà complète. */
const longueur = (v: number | string) => (typeof v === "number" ? `${v}px` : v);

function AccordionGallery({
  items,
  defaultIndex = 0,
  activeIndex,
  onActiveChange,
  expandRatio = 0.52,
  trigger = "hover",
  duration = 0.6,
  ease = "cubic-bezier(0.22, 0.61, 0.36, 1)",
  parallax = 26,
  stagger = 60,
  tilt = 0,
  height = 460,
  mobileHeight,
  gap = 10,
  /* Le rayon suit la charte (`--radius-photo`, 4px) : la WebGL ne doit pas
     arrondir plus carré que le contenant CSS qui la masque. */
  radius = 4,
  orientation = "horizontal",
  grayscale = false,
  showLabels = true,
  sizes = "(max-width: 767px) 92vw, 50vw",
  overlayColor = "var(--veil-photo)",
  textColor = "var(--color-canvas)",
  accentColor = "var(--color-brand-soft)",
  breathe = false,
  priority = false,
  className = "",
  ariaLabel = "Galerie",
}: AccordionGalleryProps) {
  const count = items.length;
  const [internalActive, setInternalActive] = useState(() =>
    clamp(defaultIndex, 0, Math.max(count - 1, 0)),
  );
  const rootRef = useRef<HTMLDivElement>(null);

  if (count === 0) return null;

  /* Piloté ou libre : quand un index est imposé, l'accordéon ne garde plus
     l'état pour lui et prévient seulement. */
  const piloted = activeIndex !== undefined;
  const active = piloted ? clamp(activeIndex, 0, count - 1) : internalActive;
  const select = (index: number) => {
    if (!piloted) setInternalActive(index);
    onActiveChange?.(index);
  };

  const open = count === 1 ? 1 : clamp(expandRatio, 0.2, 0.9);
  const closed = count > 1 ? (1 - open) / (count - 1) : 0;

  const move = (delta: number) => {
    const next = clamp(active + delta, 0, count - 1);
    select(next);
    rootRef.current?.querySelectorAll<HTMLButtonElement>("[data-panel]")[next]?.focus();
  };

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!tilt) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty("--tilt-x", `${(-y * tilt).toFixed(2)}deg`);
    event.currentTarget.style.setProperty("--tilt-y", `${(x * tilt).toFixed(2)}deg`);
  };

  const resetTilt = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!tilt) return;
    event.currentTarget.style.setProperty("--tilt-x", "0deg");
    event.currentTarget.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <div
      ref={rootRef}
      className={`acc ${className}`.trim()}
      data-orientation={orientation}
      role="group"
      aria-label={ariaLabel}
      style={
        {
          "--acc-h": longueur(height),
          "--acc-h-sm": longueur(mobileHeight ?? height),
          "--acc-gap": `${gap}px`,
          "--acc-radius": `${radius}px`,
          "--acc-dur": `${duration}s`,
          "--acc-ease": ease,
          "--acc-px": `${parallax}px`,
          "--acc-stagger": `${stagger}ms`,
          "--acc-overlay": overlayColor,
          "--acc-text": textColor,
          "--acc-accent": accentColor,
        } as React.CSSProperties
      }
    >
      {items.map((item, index) => {
        const on = index === active;
        const shift = count === 1 ? 0 : on ? 0 : index < active ? -parallax : parallax;
        return (
          <button
            type="button"
            key={item.image}
            data-panel
            data-on={on || undefined}
            data-breathe={breathe || undefined}
            aria-label={item.label}
            aria-expanded={on}
            tabIndex={on || count === 1 ? 0 : -1}
            className="acc__panel"
            style={
              {
                flexGrow: on ? open : closed,
                "--acc-shift": `${shift}px`,
                "--tilt-x": "0deg",
                "--tilt-y": "0deg",
              } as React.CSSProperties
            }
            onPointerEnter={(event) => {
              if (trigger === "hover" && event.pointerType === "mouse") select(index);
            }}
            onPointerMove={onPointerMove}
            onPointerLeave={resetTilt}
            onFocus={() => select(index)}
            onClick={() => select(index)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                move(1);
              }
              if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                move(-1);
              }
            }}
          >
            <span className="acc__media">
              <Image
                src={item.image}
                alt={item.alt}
                fill
                priority={priority}
                sizes={sizes}
                className={`acc__img${grayscale ? " acc__img--gray" : ""}`}
                draggable={false}
              />
            </span>

            <span className="acc__scrim" aria-hidden="true" />

            {showLabels && (
              <span className="acc__stack" aria-hidden="true">
                <span className="acc__side">
                  <span className="acc__side-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="acc__side-label">{item.label}</span>
                </span>

                <span className="acc__body">
                  <span className="acc__head">
                    <span className="acc__label">{item.label}</span>
                    {item.badge && <span className="acc__badge">{item.badge}</span>}
                  </span>
                  {item.caption && <span className="acc__caption">{item.caption}</span>}
                </span>
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* =========================================================
   INTROSPLASH — recopié de components/IntroSplash.tsx
========================================================= */


/* L’ouverture du lieu : le lockup NUBI se pose, puis se retire.
   Une fois par session — on ne le rejoue pas à chaque page.
   Le pilotement est en attribut data-phase, pas en state : les keyframes CSS
   démarrent à l’apparition de l’élément, et rien n’est conditionné à une frame
   de rendu (l’intro ne peut donc pas rester bloquée en arrière-plan). */


const INTRO_JALON = "nubi:intro-shown";
const INTRO_TENUE = 1900;
const INTRO_FONDU = 700;

function IntroSplash() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let reduced = false;
    try {
      reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      reduced = false;
    }

    let alreadyShown = false;
    try {
      alreadyShown = window.sessionStorage.getItem(INTRO_JALON) === "1";
    } catch {
      /* Navigation privée fermée : on joue l’intro quand même, sans la retenir. */
    }

    if (reduced || alreadyShown) return;

    root.dataset.phase = "in";
    document.documentElement.dataset.intro = "1";

    const timers = [
      window.setTimeout(() => {
        /* Le repère de session ne se pose qu’au moment où l’intro commence à se
           retirer : un remontage strict (StrictMode, rechargement en plein
           générique) ne peut plus consommer le droit de jouer avant qu’il soit
           réellement joué. */
        try {
          if (!reduced) window.sessionStorage.setItem(INTRO_JALON, "1");
        } catch {
          /* stockages indisponibles : l’intro se rejouera, sans gravité. */
        }
        root.dataset.phase = "leaving";
      }, INTRO_TENUE),
      window.setTimeout(() => {
        root.dataset.phase = "idle";
        delete document.documentElement.dataset.intro;
      }, INTRO_TENUE + INTRO_FONDU),
    ];

    return () => {
      timers.forEach(clearTimeout);
      root.dataset.phase = "idle";
      delete document.documentElement.dataset.intro;
    };
  }, []);

  return (
    <div ref={rootRef} className="intro" data-phase="idle" aria-hidden="true">
      <div className="intro__stage">
        <span className="intro__word">NUBI</span>
        <span className="intro__baseline">
          <i />
          Bar &amp; Restaurant
          <i />
        </span>
      </div>
    </div>
  );
}


/* =========================================================
   HERO DE L'ACCUEIL

   Deux lectures d'un même écran, une seule écriture :
     · en portrait (sous 1400 px), la photo de la maison prend tout l'écran et
       l'écriture passe en crème — c'est la page d'accueil d'un téléphone,
       elle s'ouvre sur le lieu, pas sur une carte de couleur ;
     · à partir de 1400 px, le blanc revient, la photo reprend sa colonne de
       droite, le texte ses couleurs d'encre, et l'écriture se range à gauche.

   Le fond de portrait est la recette éprouvée des heroes de pages
   secondaires : l'argent tient la place pendant la charge, un voile descend
   sur l'encre pour porter le texte. La photo est la même des deux côtés —
   une seule adresse à tenir à jour.
========================================================= */

const PHOTO = "/images/nubi-nuit-illumine-3.webp";
const PHOTO_ALT = "Le NUBI de nuit, terrasses et façade illuminées";

function Hero() {
  /* Le hero tient son premier écran en portrait — la photo est le fond de la
     page — et se dimensionne sur son contenu à partir de 1400 px : 96 px de blanc,
     la photo, 96 px. Forcer 100 svh sous une colonne de 520 px rendait 147 px
     d'air en haut et autant en bas ; sur un grand écran, c'est le vide qui
     prenait l'expansion. Le trait du dessus laisse donc pointer la section
     suivante, ce qui se lit comme une invite à descendre. */
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden py-20 sm:py-24 grand:min-h-0">
      {/* Le fond de portrait : toute la hauteur du hero, jamais une bande. */}
      <div className="argent absolute inset-0 grand:hidden" aria-hidden="true">
        <Image src={PHOTO} alt="" fill priority sizes="100vw" className="object-cover" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, var(--veil-3) 0%, var(--veil-5) 55%, var(--veil-7) 100%)",
          }}
        />
      </div>

      {/* La nappe : un halo de violet très dilué derrière le titre, un reflet
          d'argent derrière la photo. Aucun des deux ne prend de place — la
          lumière change, pas la disposition. Ils n'ont de sens que sur le
          blanc, donc ils restent à partir de 1400 px. */}
      <span
        aria-hidden="true"
        className="nappe -left-16 top-1/3 hidden h-80 w-80 bg-brand/10 grand:block"
      />
      <span
        aria-hidden="true"
        className="nappe -right-10 top-20 hidden h-96 w-96 bg-argent/22 grand:block"
      />

      <div className="shell relative z-10 grid gap-12 grand:grid-cols-[1.15fr_0.85fr] grand:gap-16">
        {/* La colonne de gauche occupe la même bande que la photo, mais elle y
            centre son écriture. Le texte étant désormais centré lui aussi,
            épingler le chapeau en haut et la ligne de pied en bas laissait un
            trou de 300 px entre les deux appels et l'adresse — la colonne se
            tenait par ses deux extrémités, et plus rien ne portait le milieu.
            Le bloc se pose donc à mi-hauteur de la photo, avec son rythme
            interne (12 px de respiration avant la ligne de pied). Le texte,
            lui, se centre des deux côtés du seuil : en portrait parce que le
            hero n'est qu'un écran de photo, sur le blanc du desktop parce que
            la colonne a sa propre largeur et que rien ne forçait ses lignes à
            s'étirer. */}
        <div className="flex flex-col text-center grand:justify-center grand:text-left">
          <div>
            {/* ESSAI — la nature de nubi sur notre structure. Le marqueur de
                section devient un filet de 3 rem suivi d'une micro-capitale
                numérotée, espacée à 0.35em : c'est ainsi que la page de
                référence annonce chacun de ses mouvements. Rien n'est posé
                sur le token partagé `eyebrow`, qui garde sa couleur de
                laiton partout ailleurs — le balayage ne viendra qu'après
                feu vert. */}
            <Reveal>
              <div className="flex items-center justify-center gap-4 grand:justify-start">
                <span
                  aria-hidden="true"
                  className="h-px w-12 bg-canvas/45 grand:bg-[var(--color-line-strong)]"
                />
                <span className="text-[0.625rem] uppercase tracking-[0.35em] text-canvas/75 grand:text-ink-soft">
                  01 — {CONTACT.district} · {CONTACT.city}
                </span>
              </div>
            </Reveal>

            {/* Le mot, à l'échelle du lieu. La page de référence écrit NUBI à
                26vw, conduite 0.68, resserée à -0.045em : le nom tient
                l'écran, et la phrase passe au rang de dessous de titre. Le
                corps est borné par la colonne, pas par le viewport — à 13vw
                sur un poste fixe, le mot déborderait sur la photo.
                Et le mot prend la police du lockup, non celle des titres : à
                quatre capitales, Revolve ne se casse pas, elle signe. */}
            <Reveal delay={90}>
              <h1 className="mt-5 font-[family-name:var(--font-logo)] text-[clamp(4.5rem,19vw,9rem)] leading-[0.72] tracking-[-0.045em] text-canvas grand:text-ink">
                NUBI
              </h1>
            </Reveal>

            <Reveal delay={170}>
              <p className="mx-auto mt-7 max-w-xl text-[1.0625rem] leading-snug text-canvas/90 grand:mx-0 grand:text-ink">
                On vient pour un verre, on reste pour la nuit.
              </p>
            </Reveal>

            <Reveal delay={210}>
              <p className="mx-auto mt-3 max-w-xl text-[0.9375rem] grand:mx-0 leading-relaxed text-canvas/72 grand:text-ink-soft">
                Des terrasses face à la Route des Pêches, un comptoir de cocktails signatures,
                une piste qui se remplit après minuit — et, bientôt, un restaurant gastronomique.
              </p>
            </Reveal>

            {/* Les deux appels se retournent avec le fond, comme tout le reste du
                site : sous 1400 px la page s'ouvre sur la photo et les deux
                plaques prennent la finition de nuit — la pleine se charge du
                violet, la nue garde le crème. Sur le blanc du desktop, elles
                reprennent celle de la maison. Deux portées donc, posées d'une
                classe utilitaire — la plaque vit dans la couche `components`,
                une utilitaire la bat.

                En portrait, la rangée ne se pile plus : le premier appel se
                colle au bord gauche, le second au bord droit, et l'espace utile
                du premier écran les sépare. Sur la tablette, les deux reviennent
                côte à côte, centrés sous le titre. Sur le poste fixe, ils se
                rangent à gauche sous le paragraphe, comme le reste du texte. Le
                corps est celui du `md` : à 360 px, deux `lg` se touchaient déjà.
                Le centrage s'écrit en intervalle, `md:max-grand:`, parce qu'un
                `grand:` ne bat pas un `md:` — voir la note du palier. */}
            <Reveal delay={240}>
              <div className="mt-9 flex w-full items-center justify-between gap-3 md:max-grand:justify-center grand:justify-start grand:gap-3">
                <Bouton href="/book" taille="md" fond="sombre" className="grand:hidden">
                  Réserver
                </Bouton>
                <Bouton href="/book" taille="lg" className="hidden grand:inline-flex">
                  Réserver
                </Bouton>
                <Bouton
                  href="/carte"
                  taille="md"
                  variante="nue"
                  fond="sombre"
                  className="grand:hidden">
                  Voir la carte
                </Bouton>
                <Bouton href="/carte" taille="lg" variante="nue" className="hidden grand:inline-flex">
                  Voir la carte
                </Bouton>
              </div>
            </Reveal>
          </div>

          <Reveal delay={320}>
            <dl className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-t border-canvas/20 pt-6 text-[0.8125rem] text-canvas grand:justify-start grand:border-[var(--color-line)] grand:text-ink">
              <div>
                <dt className="eyebrow text-[0.625rem] text-canvas/60 grand:text-or">Service</dt>
                <dd className="mt-1.5">
                  {HOURS[0].days.split(" — ")[0]} — {HOURS[1].days.split(" — ")[1]}, dès 18:00
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-[0.625rem] text-canvas/60 grand:text-or">Adresse</dt>
                <dd className="mt-1.5">
                  <a
                    href={CONTACT.maps}
                    target="_blank"
                    rel="noreferrer"
                    className="navlink text-canvas/85 grand:text-ink-soft"
                  >
                    {CONTACT.street}, {CONTACT.district}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="eyebrow text-[0.625rem] text-canvas/60 grand:text-or">
                  Réservations
                </dt>
                <dd className="mt-1.5">
                  <a
                    href={`tel:${CONTACT.phoneDial}`}
                    className="navlink text-canvas/85 grand:text-ink-soft"
                  >
                    {CONTACT.phoneDisplay}
                  </a>
                </dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <Reveal delay={140} className="hidden grand:block">
          <AccordionGallery
            items={[
              {
                image: PHOTO,
                alt: PHOTO_ALT,
                label: "La terrasse",
                caption: "Une heure après le coucher du soleil.",
              },
            ]}
            ariaLabel="Le NUBI de nuit"
            breathe
            priority
            sizes="(max-width: 1399px) 92vw, 46vw"
            height={620}
            mobileHeight={400}
            overlayColor="var(--veil-photo)"
          />
        </Reveal>
      </div>

      {/* Le grain photographique, au seuil où il ne salit pas le blanc : il
        * donne du relief à l'écran d'entrée sans toucher aux interactions. */}
      <span
        aria-hidden="true"
        className="grain pointer-events-none absolute inset-0 opacity-[0.03]"
      />
    </section>
  );
}

/* =========================================================
   EVENTS — recopié de components/Events.tsx
========================================================= */


/* Trois événements, jamais plus : la landing annonce, elle n’archive pas. */
const UPCOMING = EVENTS.filter((event) => isUpcoming(event.endsAt)).slice(0, 3);

/* =========================================================
   LES RENDEZ-VOUS DE L’ACCUEIL

   La fiche vient de la page d’accueil de nubi : plus de cartes posées
   dans une grille, mais des lignes séparées par un seul filet — l’image à
   16/10, le titre, et un carré de flèche qui se remplit de la couleur du
   lieu sous la main.

   Sa composition, elle, a changé d’un cran. La date était une colonne de
   110 px à gauche, avec un quantième de 52 px et le mois en étiquette
   espacée ; l’heure et le lieu, eux, étaient écrits deux fois plus loin,
   sous le résumé. Le lecteur devait donc relier un chiffre isolé à un titre
   séparé par une photo, et trois informations de temps se répartissaient
   sur trois lignes. La colonne de date est devenue une ligne :
   « 19 SEPT · 18 — 23 », dans l’étiquette du lieu, juste au-dessus du
   titre. Le titre prend alors la parole la plus forte de la ligne — c’est
   lui qui date, visuellement, maintenant que le chiffre n’est plus là pour
   crier. Trois colonnes au lieu de quatre : image · texte · flèche.

   La structure de la section ne bouge pas : même bandeau, même colonne,
   même place dans la page. Sous 768 px, la ligne ne se joue plus en
   colonnes : image, texte et flèche s’empilent, centrés, dans cet ordre —
   la photo se voit d’abord, l’empilement tient en trois morceaux au lieu
   de quatre.
========================================================= */

function Events() {
  if (UPCOMING.length === 0) return null;

  return (
    <section
      id="evenements"
      className="relative overflow-hidden border-t border-[var(--color-line)]"
    >
      {/* Le halo de la section : la même nappe que sur nubi, en jour. Elle ne
          se voit pas, elle rend l'affiche moins plate. */}
      <span aria-hidden="true" className="nappe -left-24 top-8 h-72 w-72 bg-brand/8" />
      <div className="shell py-20 sm:py-24">
        {/* Le rang de tête se pile et se centre en portrait — le titre et sa
            note tenaient côte à côte dans 390 px. Le titre à gauche et la
            note à droite reviennent avec la place, à partir de md. */}
        <div className="flex flex-col items-center gap-y-6 text-center md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4 md:text-left">
          <div>
            <Reveal>
              <p className="eyebrow">À l’affiche</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="face-display mt-5 text-[clamp(2.1rem,4.8vw,3.2rem)]">
                Les nuits qui viennent
              </h2>
            </Reveal>
          </div>
          <Reveal delay={140}>
            <div className="max-w-xs text-sm leading-relaxed text-ink-soft">
              <p>L’accès reste libre. Les tables, elles, partent vite le week-end.</p>
              <Link href="/blog" className="navlink mt-3 block font-medium text-ink">
                Tout l’agenda
              </Link>
            </div>
          </Reveal>
        </div>

        <ul className="mt-12 divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
          {UPCOMING.map((event, index) => {
            return (
              <Reveal as="li" key={event.slug} delay={index * 80}>
                <Link href={`/events/${event.slug}`} className="group block">
                  {/* En portrait, la ligne ne tient plus en colonnes : à 390 px,
                      le texte tombait dans 46 % de la largeur — sept lignes pour
                      un résumé de deux. Les trois morceaux se pilent donc,
                      centrés, dans l'ordre du DOM — photo, écriture, flèche —,
                      et la grille en revient à trois colonnes au-dessus de
                      768 px, là où elle a sa place. */}
                  <article className="flex flex-col items-center gap-y-5 py-8 text-center md:grid md:grid-cols-[minmax(0,300px)_minmax(0,1fr)_auto] md:items-center md:gap-8 md:py-10 md:text-left">
                    {/* IMAGE — l’argent tient la place pendant la charge, et
                        se dérobe dès que la photo arrive. */}
                    <div className="argent relative block aspect-[16/10] w-full max-w-[300px] overflow-hidden rounded-[var(--radius-photo)] md:max-w-none">
                      <Image
                        src={event.image}
                        alt={event.alt}
                        fill
                        sizes="(max-width: 767px) 87vw, 21vw"
                        className="object-cover saturate-[0.78] transition-all duration-700 group-hover:scale-[1.03] group-hover:saturate-100"
                      />
                    </div>

                    {/* ÉCRITURE — la date, l'heure et le lieu se lisent dans la
                        même étiquette, au-dessus du titre : plus rien n'est
                        colonne à part. La date se lit en gris — c'est le rendez-vous qui répond sous la main, pas le lieu. */}
                    <div className="w-full md:w-auto">
                      <p className="text-[0.625rem] font-medium uppercase tracking-[0.22em] text-gris">
                        {dayNumber(event.startsAt)} {monthShort(event.startsAt)} ·{" "}
                        {timeRange(event.startsAt, event.endsAt)}
                      </p>
                      <h3 className="face-display mt-3 text-[1.75rem] leading-[1.08] text-ink transition-colors duration-300 group-hover:text-brand-deep md:text-[2rem]">
                        {event.title}
                      </h3>
                      <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft md:max-w-lg">
                        {event.excerpt}
                      </p>
                      <p className="mt-3 text-[0.8125rem] text-ink-soft">
                        {event.category} · {event.place}
                      </p>
                    </div>

                    {/* FLECHE — le carré se remplit de gris : la ligne entière répond sous la main. */}
                    <div className="flex h-11 w-11 items-center justify-center border border-[var(--color-line-strong)] text-ink-soft transition-all duration-500 group-hover:border-gris group-hover:bg-gris group-hover:text-canvas">
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </article>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* =========================================================
   PLACE — recopié de components/Place.tsx
========================================================= */


/* =========================================================
   LE LIEU

   Trois ambiances, trois carreaux. L'accordéon animé a sauté : ses
   panneaux se tassaient et se rouvraient sous la main, et le geste
   racontait mieux le mécanisme que le lieu. Les trois photos sont donc
   posées côte à côte, à parts égales, chacune tenant son univers — le
   filet est porté par la cellule, comme sur /carte, pour que la dernière
   rangée ne laisse jamais de trou gris.

   Le texte tient en une ligne : la page d'accueil annonce la maison, le
   détail de chaque ambiance se lit sur sa page.
========================================================= */

function Place() {
  return (
    /* Filet plein cadre comme les autres sections : posé sur la section et non
       sur le gabarit, il ne s'arrête pas au bord du contenu. */
    <section id="lieu" className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        {/* Le rang de tête se pile et se centre en portrait ; le titre à
            gauche et sa note à droite reviennent avec la place, à md. */}
        <div className="flex flex-col items-center gap-y-6 text-center md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4 md:text-left">
          <div>
            <Reveal>
              <p className="eyebrow">Le lieu</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="face-display mt-5 text-[clamp(2.1rem,4.8vw,3.2rem)]">
                Une maison, trois ambiances.
              </h2>
            </Reveal>
          </div>
          <Reveal delay={140}>
            <p className="max-w-xs text-sm leading-relaxed text-ink-soft">
              Une table ouverte sur les terrasses, un comptoir de cocktails, une piste qui se
              remplit après minuit.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid border-l border-t border-[var(--color-line)] sm:grid-cols-3">
          {SPACES.map((space, index) => (
            <Reveal as="li" key={space.slug} delay={index * 90}>
              <Link
                href={space.route}
                className="argent group relative block aspect-[3/4] overflow-hidden bg-canvas"
              >
                <Image
                  src={space.image}
                  alt={space.alt}
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className="object-cover saturate-[0.82] transition-all duration-1000 ease-[var(--ease-nubi)] group-hover:scale-[1.05] group-hover:saturate-100"
                />

                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(0deg, var(--color-ink) 12%, var(--veil-4) 44%, transparent 72%)",
                  }}
                />

                <span className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-5 md:px-6 md:pt-6">
                  <span className="text-[0.625rem] font-medium tracking-[0.2em] text-canvas/60">
                    {space.number}
                  </span>
                  {space.status === "soon" && (
                    <span className="rounded-[4px] border border-[var(--color-wine-soft)] px-2 py-1 text-[0.5625rem] font-medium uppercase tracking-[0.14em] text-canvas">
                      Bientôt
                    </span>
                  )}
                </span>

                <span className="absolute inset-x-0 bottom-0 block p-5 md:p-6">
                  <span className="face-display block text-[1.5rem] leading-[1.14] text-canvas md:text-[1.75rem]">
                    {space.name}
                  </span>
                  {/* L'emplacement de deux lignes est réservé : sans ça, la
                      légende la plus courte ferait monter ou descendre le nom
                      d'un carreau à l'autre, et la rangée ne lirait plus
                      d'un bloc. */}
                  <span className="mt-2 block min-h-[2.9rem] max-w-[28ch] text-sm leading-relaxed text-canvas/70">
                    {space.teaser}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* =========================================================
   LATABLE — recopié de components/LaTable.tsx
========================================================= */


/* =========================================================
   LA TABLE

   Il manquait ce que l'on mange. La page d'accueil disait les rendez-vous
   (Events), le lieu (Place), les images (Gallery) ; la carte n'était
   appelée que par le bouton du hero, et rien ne la montrait.

   Quatre plats, un par famille de service, choisis par leur slug dans
   `src/lib/carte.ts` — le poisson braisé est la signature de la maison, le
   poulet grillé sa grillade, les neems son à-partager, les calamars ses
   fruits de mer. Ils ne sont donc pas « les quatre premiers » : s'ils
   changent un jour, ce sera une ligne de slugs, pas un tri.

   Le carreau se distingue de celui du lieu par l'endroit où il écrit : ici
   le texte est sous la photo, sur le blanc, comme sur /carte — un plat se
   lit après l'avoir vu, et une légende posée sur une assiette assourdirait
   la photo. Chaque carreau mène à sa fiche, et la ligne du bas mène à la
   carte entière. Le filet reste porté par la cellule, la grille par la
   section : aucune rangée incomplète ne laisse de trou gris.
========================================================= */

const AU_MILIEU_DE_LA_TABLE = [
  "la-table/poisson-braise",
  "la-table/neems-poulets",
  "la-table/poulet-grille-sauces",
  "la-table/calamars-ail-persil",
] as const;

const PLATS = AU_MILIEU_DE_LA_TABLE.map(findItem).filter(
  (fiche): fiche is CarteItem => fiche !== undefined,
);

function LaTable() {
  return (
    <section id="table" className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        {/* Le rang de tête se pile et se centre en portrait ; le titre à
            gauche et sa note à droite reviennent avec la place, à md. */}
        <div className="flex flex-col items-center gap-y-6 text-center md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4 md:text-left">
          <div>
            <Reveal>
              <p className="eyebrow">Restaurant gastronomique · bientôt</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="face-display mt-5 text-[clamp(2.1rem,4.8vw,3.2rem)]">
                Ça se commande au milieu.
              </h2>
            </Reveal>
          </div>
          <Reveal delay={140}>
            <p className="max-w-xs text-sm leading-relaxed text-ink-soft">
              Braisé au feu de bois, grillades, fruits de mer et pizzas : {COUNTS.table} plats à
              partager, {COUNTS.cocktails} cocktails pour les accompagner.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid border-l border-t border-[var(--color-line)] sm:grid-cols-2 lg:grid-cols-4">
          {PLATS.map((plat, index) => (
            <Reveal
              as="li"
              key={plat.slug}
              delay={index * 90}
              className="border-b border-r border-[var(--color-line)] bg-canvas"
            >
              <Link href={cheminFiche(plat.slug)} className="group block h-full">
                <span className="argent relative block aspect-[4/3] overflow-hidden">
                  <Image
                    src={plat.image}
                    alt={plat.alt}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                    className="object-cover saturate-[0.82] transition-all duration-1000 ease-[var(--ease-nubi)] group-hover:scale-[1.05] group-hover:saturate-100"
                  />
                </span>

                {/* Deux lignes réservées sous chaque nom : sans ça, la
                    description la plus courte ferait monter ou descendre le
                    texte d'un carreau à l'autre. */}
                <span className="block p-5">
                  <span className="eyebrow block text-[0.625rem]">{familleFiche(plat.slug)}</span>
                  <span className="mt-2.5 block text-[1.0625rem] font-medium leading-snug text-ink transition-colors duration-500 ease-[var(--ease-nubi)] group-hover:text-brand">
                    {plat.name}
                  </span>
                  <span className="mt-1.5 block min-h-[2.6rem] text-sm leading-relaxed text-ink-soft">
                    {plat.description}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>

        <Reveal delay={120}>
          <p className="mt-10 text-sm text-ink-soft">
            <Link href="/carte" className="navlink font-medium text-ink">
              Voir la carte complète
            </Link>{" "}
            — les {COUNTS.table} plats et les {COUNTS.cocktails} cocktails, fiche par fiche.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* =========================================================
   GALLERY — recopié de components/Gallery.tsx
========================================================= */

/* =========================================================
   Petite galerie : huit visuels rangés en deux files de quatre.

   Les images sont posées telles quelles, dans leur cadre. Rien ne
   se déplie, rien ne s'agrandit, aucun écran ne recouvre la page :
   la galerie se lit ici, ou elle ne se lit pas.
========================================================= */


function Gallery() {
  return (
    <section id="galerie" className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        {/* Le rang de tête se pile et se centre en portrait ; le titre à
            gauche et sa note à droite reviennent avec la place, à md. */}
        <div className="flex flex-col items-center gap-y-6 text-center md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4 md:text-left">
          <div>
            <Reveal>
              <p className="eyebrow">Galerie</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="face-display mt-5 text-[clamp(2.1rem,4.8vw,3.2rem)]">
                Le lieu, en huit images
              </h2>
            </Reveal>
          </div>
          <Reveal delay={140}>
            <p className="max-w-[18rem] text-sm leading-relaxed text-ink-soft">
              Prises sur place, jamais dans une banque d’images. L’ordre va du jour à la nuit.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4">
          {GALLERY.map((photo, index) => (
            <Reveal
              as="li"
              key={photo.src}
              delay={index * 60}
              className="argent relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-photo)]"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 1023px) 44vw, 21vw"
                className="object-cover"
              />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* =========================================================
   REVIEWS — recopié de components/Reviews.tsx
========================================================= */


/* =========================================================
   AVIS — le paquet
   La carte du dessus glisse hors du paquet et la suivante remonte
   depuis le dessous, comme quand on distribue les cartes.
   À côté : un formulaire pour déposer le sien.
========================================================= */


type Card = Review & { id: string };

const CARDS: Card[] = REVIEWS.map((review, index) => ({ ...review, id: `seed-${index}` }));
const RYTHME = 5600;
const ECHANGE = 620;

/* Une seule recette de verre pour la section entière : même rayon, même flou,
   même teinte. Seule la surface qu'elle habille change. */
const GLASS = { borderRadius: 4, blur: 7, displace: 6 };
const GLASS_LAYER: React.CSSProperties = { position: "absolute", inset: 0 };

function Reviews() {
  const [cards, setCards] = useState<Card[]>(CARDS);
  const [order, setOrder] = useState<string[]>(CARDS.map((card) => card.id));
  const [leaving, setLeaving] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);

  const orderRef = useRef(order);
  const swapRef = useRef<number | null>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    orderRef.current = order;
  }, [order]);

  const advance = useCallback(() => {
    const current = orderRef.current;
    if (current.length < 2 || busyRef.current) return;
    busyRef.current = true;
    setLeaving(current[0]);
    swapRef.current = window.setTimeout(() => {
      setOrder(([first, ...rest]) => [...rest, first]);
      setLeaving(null);
      busyRef.current = false;
    }, ECHANGE);
  }, []);

  useEffect(
    () => () => {
      if (swapRef.current) window.clearTimeout(swapRef.current);
    },
    []
  );

  useEffect(() => {
    if (paused || order.length < 2) return;
    const timer = window.setTimeout(advance, RYTHME);
    return () => window.clearTimeout(timer);
  }, [paused, order, advance]);

  /* Le compteur suit la carte du dessus, pas le nombre de tours :
     une carte ajoutée depuis le formulaire change le compte sans tout décaler. */
  const frontIndex = Math.max(0, cards.findIndex((card) => card.id === order[0]));

  /* La carte du dessus s'incline au passage du pointeur : 3°, pas davantage.
     Le geste est écrit dans des variables CSS, la carte garde sa transition. */
  const tiltTo = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty("--deck-tilt-x", `${(-y * 3).toFixed(2)}deg`);
    event.currentTarget.style.setProperty("--deck-tilt-y", `${(x * 3).toFixed(2)}deg`);
  };

  const tiltHome = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty("--deck-tilt-x", "0deg");
    event.currentTarget.style.setProperty("--deck-tilt-y", "0deg");
  };

  return (
    <section id="avis" className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          {/* --------- Le paquet --------- */}
          <div className="flex h-full flex-col">
            {/* Le titre se centre en portrait, comme les autres rangs de tête ;
                le paquet de cartes, lui, garde sa composition. */}
            <div className="text-center lg:text-left">
              <Reveal>
                <p className="eyebrow">Avis</p>
              </Reveal>
              <Reveal delay={80}>
                <h2 className="face-display mx-auto mt-5 max-w-md text-[clamp(2.1rem,4.8vw,3.2rem)] lg:mx-0">
                  Le public en parle.
                </h2>
              </Reveal>
            </div>

            <Reveal delay={150} className="mt-12 flex-1">
              <div
                className="deck"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
                aria-live="off"
              >
                {order.map((id, position) => {
                  const card = cards.find((c) => c.id === id);
                  if (!card) return null;
                  const depth = Math.min(position, 3);
                  const isFront = position === 0;
                  return (
                    <article
                      key={id}
                      className={`deck-card rounded-[var(--radius-card)]${
                        isFront ? "" : " border border-[var(--color-line)]"
                      }`}
                      data-leaving={leaving === id}
                      style={{
                        transform: `translate3d(0, ${-depth * 11}px, 0) scale(${1 - depth * 0.035}) rotate(${
                          depth === 0 ? 0 : depth % 2 ? 0.7 : -0.8
                        }deg)`,
                        opacity: position > 2 ? 0 : 1,
                        zIndex: 40 - depth,
                        pointerEvents: isFront ? "auto" : "none",
                        boxShadow: isFront ? "var(--shadow-card)" : "none",
                      }}
                      aria-hidden={!isFront}
                    >
                      <div
                        className="deck-tilt"
                        onPointerMove={isFront ? tiltTo : undefined}
                        onPointerLeave={tiltHome}
                      >
                        {/* Le verre n’habille que la carte du dessus : elle seule a un fond
                            à traverser — les cartes serrées juste derrière elle. */}
                        {isFront && <GlassSurface style={GLASS_LAYER} {...GLASS} tint="var(--laque-creme)" />}

                        {/* La note et la citation forment un bloc centré dans la carte,
                            la signature reste collée en bas : une carte d'un paquet a une
                            taille à elle, le blanc qui reste se répartit autour du texte
                            au lieu de s'empiler sous lui. */}
                        <div className="relative flex flex-1 flex-col p-6 sm:p-8">
                          <div className="flex flex-1 flex-col justify-center">
                            <Rating value={card.rating} size={16} />
                            <p className="mt-6 text-[1.25rem] leading-[1.55] text-ink">
                              {card.content}
                            </p>
                          </div>
                          <footer className="mt-6 flex items-center justify-between gap-4 border-t border-[var(--color-line)] pt-4 text-sm">
                            <span className="font-medium">{card.name}</span>
                            <span className="text-xs text-ink-soft">{card.context}</span>
                          </footer>
                          {card.pending && (
                            <span className="absolute right-5 top-5 rounded-[5px] border border-[var(--color-wine)] px-2 py-0.5 text-[0.625rem] font-medium tracking-[0.12em] text-wine uppercase">
                              En attente
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </Reveal>

            <div className="mt-6 flex items-center gap-5">
              <button
                type="button"
                onClick={advance}
                className="navlink text-sm font-medium text-ink"
              >
                Carte suivante
              </button>
              <span className="text-xs tabular-nums text-ink-soft">
                {String(frontIndex + 1).padStart(2, "0")} /{" "}
                {String(cards.length).padStart(2, "0")}
              </span>
              <span className="text-xs text-ink-soft">
                {paused ? "lecture en pause" : "défilement automatique"}
              </span>
            </div>
          </div>

          {/* --------- Déposer un avis --------- */}
          <Reveal delay={120}>
            <ReviewForm
              onAdd={(card) => {
                setCards((current) => [...current, card]);
                setOrder((current) => [card.id, ...current.filter((id) => id !== card.id)]);
                setLeaving(null);
              }}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* Étoile fine, tracé de 1,6 px, en laiton : la note se lit d’un coup d’œil, sans pointillé
   à décrypter. La même forme sert dans le paquet et dans le formulaire. */
function Star({ filled, size = 14 }: { filled: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={filled ? "var(--color-or)" : "none"}
      stroke={filled ? "var(--color-or)" : "var(--color-line-strong)"}
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <path d="M12 3.7l2.55 5.2 5.75.84-4.16 4.06.98 5.72L12 16.8l-5.12 2.72.98-5.72L3.7 9.74l5.75-.84z" />
    </svg>
  );
}

function Rating({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="flex items-center gap-1" role="img" aria-label={`${value} sur 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} filled={i < value} size={size} />
      ))}
    </span>
  );
}

function ReviewForm({ onAdd }: { onAdd: (card: Card) => void }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) return setError("Indiquez un prénom, au minimum deux lettres.");
    if (content.trim().length < 20) return setError("Encore quelques mots : la note courte fait 20 caractères.");
    setError(null);
    onAdd({
      id: `local-${Date.now()}`,
      name: name.trim(),
      rating,
      content: content.trim(),
      context: "Votre avis",
      pending: true,
    });
    setDone(true);
    setName("");
    setContent("");
    setRating(5);
  };

  if (done) {
    return (
      <div className="relative rounded-[var(--radius-card)] border border-[var(--color-line)] p-7">
        <GlassSurface style={GLASS_LAYER} {...GLASS} tint="var(--laque-creme)" />
        <div className="relative">
          <p className="eyebrow">Merci</p>
          <h3 className="mt-4 text-[1.75rem]">Votre carte rejoint le paquet.</h3>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            Elle s’affiche ici même, marquée « en attente », jusqu’à ce que l’équipe la publie sur
            le site. Rien n’est encore envoyé : la base d’avis en ligne reste à brancher.
          </p>
          <button
            type="button"
            onClick={() => setDone(false)}
            className="navlink mt-6 text-sm font-medium text-ink"
          >
            Écrire un autre avis
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="relative rounded-[var(--radius-card)] border border-[var(--color-line)] p-7"
      noValidate
    >
      <GlassSurface style={GLASS_LAYER} {...GLASS} tint="var(--laque-creme)" />

      <div className="relative">
        <p className="eyebrow">Vous étiez au NUBI</p>
        <h3 className="mt-4 text-[1.75rem]">Racontez la soirée.</h3>

        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs text-ink-soft">Prénom</span>
            <input
              className="field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aïcha"
              maxLength={40}
              autoComplete="name"
            />
          </label>

          <fieldset>
            <legend className="mb-2 block text-xs text-ink-soft">Votre note</legend>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} sur 5`}
                  aria-pressed={rating === value}
                  onClick={() => setRating(value)}
                  className="grid h-8 w-8 place-items-center rounded-[6px] transition-transform duration-300 hover:scale-110"
                >
                  <Star filled={value <= rating} size={18} />
                </button>
              ))}
              <span className="ml-1 text-xs tabular-nums text-ink-soft">{rating} / 5</span>
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-1.5 block text-xs text-ink-soft">Votre avis</span>
            <textarea
              className="field min-h-28 resize-y"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="La terrasse, le service, un plat ou un cocktail qui vous ont marqué…"
              maxLength={400}
            />
          </label>
        </div>

        {error && <p className="mt-4 text-sm text-wine">{error}</p>}

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Bouton type="submit" taille="md">
            Envoyer mon avis
          </Bouton>
          <span className="text-xs text-ink-soft">Publication après relecture.</span>
        </div>
      </div>
    </form>
  );
}

/* =========================================================
   FINALCTA — recopié de components/FinalCta.tsx
========================================================= */


/* =========================================================
   L'APPEL FINAL DE L'ACCUEIL

   Le fond est l'entrée du NUBI, en soirée : un bandeau de fin ne peut pas
   parler d'autre chose que de venir. Il commande donc la réservation, comme
   la bande qui ferme les pages secondaires, et le second lien mène à
   l'histoire de la maison. Le titre ne répète jamais le bouton qu'il
   commande — « Découvrir NUBI » en titre et « Découvrir NUBI » en portée, à
   deux colonnes l'un de l'autre, ne laissait lire qu'un seul lien sur deux.

   La carte reste bordée, et non bord à bord : sur l'accueil, le blanc fait
   la règle et l'image l'exception. Le verre ne prend que sur un fond — la
   façade passe sous la nappe dépolie, et le texte devient crème.
========================================================= */
function FinalCta() {
  return (
    <section className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        {/* La carte a une hauteur, elle ne se contente plus de celle de son
            texte : l'entrée du NUBI se joue dans le bas du cadre, et le bloc
            titre + chapeau + deux boutons lui marchait dessus. Il se centre
            donc dans la photo. */}
        <div className="argent relative flex min-h-[420px] items-center overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)] lg:min-h-[480px]">
          <Image
            src="/images/nubi-entree-soiree.webp"
            alt="L’entrée du NUBI, illuminée en soirée"
            fill
            sizes="(max-width: 1023px) 92vw, 88vw"
            className="object-cover"
          />

          <GlassSurface
            className="absolute inset-0"
            borderRadius={4}
            blur={7}
            displace={6}
            distortionScale={170}
            tint="var(--veil-plate)"
          />

          <div className="relative w-full px-7 py-12 sm:px-12 sm:py-16">
            {/* En portrait, la carte ne tient qu'une colonne : le bloc se centre
                dans la photo, et retrouve sa répartition en deux colonnes —
                texte à gauche, appels à droite — avec l'espace. */}
            <div className="grid gap-10 text-center lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:text-left">
              <div>
                <Reveal>
                  <p className="eyebrow text-canvas">
                    {CONTACT.district} · {CONTACT.street}
                  </p>
                </Reveal>
                <Reveal delay={80}>
                  <h2 className="mt-5 text-[clamp(2.3rem,5.6vw,3.6rem)] text-canvas">
                    Passer la porte.
                  </h2>
                </Reveal>
                <Reveal delay={140}>
                  <p className="mx-auto mt-5 max-w-md leading-relaxed text-canvas/82 lg:mx-0">
                    On garde la table pour le soir qui vous arrange. Et ce que la maison devient
                    — ses trois espaces, le restaurant qui vient — tient en une page.
                  </p>
                </Reveal>
              </div>

              <Reveal delay={200}>
                <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-end">
                  <Bouton href="/book" taille="lg" fond="sombre">
                    Réserver une table
                  </Bouton>
                  <Bouton
                    href="/about"
                    taille="lg"
                    variante="nue"
                    fond="sombre">
                    Découvrir NUBI
                  </Bouton>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   LA PAGE
========================================================= */
export default function Home() {
  return (
    <>
      <IntroSplash />
      <SiteHeader portraitNuit />
      <main>
        <Hero />
        <Events />
        <Place />
        <LaTable />
        <Gallery />
        <Reviews />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}
