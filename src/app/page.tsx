"use client";

/* =========================================================
   L'ACCUEIL, D'UN SEUL MORCEAU

   Toute la page d'accueil est écrite ici : l'écran d'ouverture, le bandeau,
   les sept sections, le pied de page, et les quatre briques qu'ils appellent
   (la révélation au défilement, la plaque, la surface de verre, la galerie en
   accordéon). Aucun composant n'est importé d'un autre fichier — seuls trois
   imports restent extérieurs, et ce ne sont pas des composants :

     · les feuilles de style du verre et de l'accordéon, et celle de l'écran
       d'ouverture : leurs `@keyframes`, leurs `@supports` et leurs
       `@media` ne peuvent pas vivre dans un fichier `.tsx` ;
     · les données (`@/lib/content`, `@/lib/carte`, `@/lib/format`) : ce sont
       des listes, pas de la matière ;
     · `globals.css` reste servi par `layout.tsx`, comme sur toute la maison.

   Conséquence assumée : la page est un composant client. Elle est toujours
   rendue côté serveur au build — le HTML complet est dans la réponse — mais
   son arbre d'hydratation est unique, et `usePathname` s'y lit directement.

   Les fichiers d'origine (`components/Hero.tsx`, `components/SiteHeader.tsx`,
   `components/ui/GlassSurface.tsx`…) restent en place et intacts : les autres
   pages les importent encore. L'accueil, lui, ne les importe plus. Tant que
   ces deux écritures coexistent, une retouche de l'accueil se fait **ici** ;
   la même retouche sur une page secondaire se fait là-bas.
========================================================= */

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarPlus,
  ChevronDown,
  HomeIcon,
  Info,
  Mail,
  MapPin,
  Menu,
  Music2,
  Sparkles,
  Sun,
  Utensils,
  Wine,
  X,
} from "lucide-react";
import "../components/IntroSplash.css";
import "../components/ui/GlassSurface.css";
import "../components/ui/AccordionGallery.css";
import {
  CONTACT,
  EVENTS,
  GALLERY,
  HOURS,
  NAV,
  NAV_MAISON,
  NUBI,
  REVIEWS,
  ROUTES,
  SPACES,
  type NavItem,
  type Review,
  type Sol,
} from "@/lib/content";
import { COUNTS, cheminFiche, familleFiche, findItem, type CarteItem } from "@/lib/carte";
import { dayNumber, isUpcoming, monthShort, timeRange } from "@/lib/format";

/* =========================================================
   LES BRIQUES
========================================================= */

/* --- La révélation au défilement -------------------------------------------
   Une seule mécanique pour toute la page : le bloc monte de 18 px et arrive à
   opacité 1, une fois. En mouvement réduit, le CSS rend `.reveal` déjà
   visible : l'observateur reste le seul chemin qui donne l'état. */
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

/* --- Le lockup NUBI ---------------------------------------------------------
   Revolve pour le nom, Poppins pour la baseline. Utilisé tel quel dans
   l'intro, le bandeau et le pied.

   Le violet de marque est calibré pour le blanc : posé sur l'encre d'une
   barre de nuit, il s'éteint. `ton="nuit"` bascule donc le lockup sur
   `lueur`, le même parent à 280° que le reste de la nuit. */
function Logo({
  size = "md",
  withBaseline = true,
  ton = "jour",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  withBaseline?: boolean;
  ton?: "jour" | "nuit";
  className?: string;
}) {
  const couleur = ton === "nuit" ? "text-lueur" : "text-brand";

  return (
    <span
      className={`inline-flex flex-col items-center leading-none select-none ${className}`}
      aria-hidden="true"
    >
      <span
        className={`font-[family-name:var(--font-logo)] ${couleur}`}
        style={{
          fontSize: size === "lg" ? "clamp(3.5rem, 13vw, 8.5rem)" : size === "md" ? "1.65rem" : "1.25rem",
          letterSpacing: size === "lg" ? "0.02em" : "0.06em",
          lineHeight: 0.9,
        }}
      >
        NUBI
      </span>
      {withBaseline && (
        <span
          className={`mt-[0.45em] flex items-center gap-[0.7em] ${couleur}`}
          style={{
            fontSize: size === "lg" ? "clamp(0.7rem, 1.6vw, 1rem)" : "0.5rem",
            letterSpacing: "0.42em",
            textTransform: "uppercase",
            fontWeight: 500,
          }}
        >
          <i className={`block h-px w-[2.4em] ${ton === "nuit" ? "bg-lueur/70" : "bg-brand/70"}`} />
          Bar &amp; Restaurant
          <i className={`block h-px w-[2.4em] ${ton === "nuit" ? "bg-lueur/70" : "bg-brand/70"}`} />
        </span>
      )}
    </span>
  );
}

/* --- Le bouton de la maison -------------------------------------------------
   Deux styles, un seul mouvement, et plus rien de calculé : la matière est
   toute entière dans `.plaque`, `.plaque-pleine` et `.plaque-nue` à la fin de
   `globals.css`. Ici on ne pose que les classes — aucune page n'embarque de
   WebGL pour aligner deux portées.

     · `pleine`  — le style du pied de page, généralisé : lavis nacré au
       repos, la couleur du lieu sous la main. C'est l'action principale.
     · `nue`     — le second style : le filet seul, sans fond. C'est la
       seconde action d'une portée — voir la carte, nous écrire, appeler.

   `fond="sombre"` n'est pas une troisième finition mais la même paire
   retournée : posée sur une photo ou sur l'encre, la pleine se charge du
   violet dès le repos et la nue prend le crème.

   Les trois tailles reprennent au pixel près l'échelle du bouton qu'elle
   remplace : mêmes graisses, mêmes paddings, même 4 px d'angle. */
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

/* --- La surface de verre ----------------------------------------------------
   Une seule recette, réutilisée partout : le fond derrière la surface est
   flouté puis légèrement distordu par un bruit SVG. Le contenu, lui, reste
   net — on ne déforme jamais un texte.

   `url()` dans backdrop-filter n'est pas universel : la règle de base ne pose
   qu'un flou, et le `@supports` de `GlassSurface.css` ajoute la distorsion
   quand le moteur sait la faire. Sans quoi on obtient du verre dépoli simple,
   jamais une surface cassée. */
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
  /* Le nom du token, pas la recette : `--laque-5` est le blanc de la page à
     46 %, et il se règle dans `globals.css`. */
  tint = "var(--laque-5)",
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

/* --- La galerie en accordéon ------------------------------------------------
   Trois panneaux, un seul ouvert. Celui qui prend la place découvre son
   texte ; les autres se replient en tranches verticales avec leur titre lu de
   bas en haut. L'accueil n'en tient qu'un seul, posé dans la colonne du hero.

   Deux réglages comptent ici :
     --expand  la part du panneau ouvert (le reste se partage)
     --shift   la dérive de l'image, qui donne la profondeur

   Le tilt est facultatif et calé bas : 3°, pas 8. Au-delà, la photo part en
   objet de vitrine et le texte décroche. */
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
   LE CADRE
========================================================= */

/* --- L'écran d'ouverture ----------------------------------------------------
   L'ouverture du lieu : le lockup NUBI se pose, puis se retire.
   Une fois par session — on ne le rejoue pas à chaque page.
   Le pilotement est en attribut data-phase, pas en state : les keyframes CSS
   démarrent à l'apparition de l'élément, et rien n'est conditionné à une frame
   de rendu (l'intro ne peut donc pas rester bloquée en arrière-plan). */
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
      /* Navigation privée fermée : on joue l'intro quand même, sans la retenir. */
    }

    if (reduced || alreadyShown) return;

    root.dataset.phase = "in";
    document.documentElement.dataset.intro = "1";

    const timers = [
      window.setTimeout(() => {
        /* Le repère de session ne se pose qu'au moment où l'intro commence à se
           retirer : un remontage strict (StrictMode, rechargement en plein
           générique) ne peut plus consommer le droit de jouer avant qu'il soit
           réellement joué. */
        try {
          if (!reduced) window.sessionStorage.setItem(INTRO_JALON, "1");
        } catch {
          /* stockages indisponibles : l'intro se rejouera, sans gravité. */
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

/* --- Les icônes de la barre -------------------------------------------------
   Une entrée d'univers ou d'agenda se reconnaît à son signe, dans le déroulant
   comme dans le tiroir. */
const ICONES_NAV: Record<string, React.ComponentType<{ className?: string }>> = {
  "/": HomeIcon,
  "/terrasse": Sun,
  "/restaurant": Utensils,
  "/club": Music2,
  "/carte": Wine,
  "/blog": BookOpen,
  "/privatisation": Sparkles,
  "/contact": Mail,
  "/about": Info,
  "/book": CalendarPlus,
};

/* Est-on sur cette route, ou l'une de ses pages filles ? « /events/sunset »
   compte pour « Événements », « /terrasse » ne compte pas pour « Accueil ». */
function surRoute(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const TITRES_GROUPE = {
  univers: "L'Expérience",
  maison: "La maison",
} as const;

/* --- Le bandeau du haut -----------------------------------------------------
   L'architecture vient de nubi : le lockup à gauche, deux déroulants —
   « L'Expérience » sur les trois univers, « La maison » sur À propos et
   Contact, ces deux pages-là tenant dans le même compartiment —, trois
   entrées à plat, « Privatisation » et « Réserver » en actions à droite.
   L'implantation et la matière viennent de booking-app : un panneau posé
   sur la page plutôt que suspendu dans le noir, et une glace toujours
   floutée. Les entrées, elles, se lisent en bas de casse — les capitales
   espacées restent aux surtitres, aux étiquettes et aux plaques.

   Le bandeau n'a pas de couleur qui soit la sienne : il reçoit le `fond`
   de la page, « jour » ou « nuit », et porte la matière correspondante —
   le blanc de la maison ou l'encre de la nuit, avec ses filets, son
   survol et sa couleur de lieu. Tout passe par les variables de `.barre`
   et `.barre-nuit` (globals.css) ; ici on ne connaît que le nom de la
   variable. La page de nuit, qui s'ouvre plein cadre, n'a donc plus besoin
   d'être reconnue par son chemin : c'est elle qui le dit.

   Deux navigations, jamais trois : à plat au-dessus de 1120 px, en tiroir en
   dessous — le panneau entre par la droite, la page derrière passe sous une
   nappe d'encre floutée, et la réservation reste collée au bas du tiroir. */
function SiteHeader({
  fond = "jour",
  portraitNuit = false,
}: {
  fond?: Sol;
  /** La page s'ouvre-t-elle sur une photo plein cadre en portrait ? Voir
      `nuit` plus bas : la barre y prend le sol nuit tant que son voile n'est
      pas venu. */
  portraitNuit?: boolean;
}) {
  const [solid, setSolid] = useState(false);
  /* Un seul déroulant ouvert à la fois : « L'Expérience » et « La maison »
     partagent la mécanique, pas l'état. */
  const [groupeOuvert, setGroupeOuvert] = useState<"univers" | "maison" | null>(null);
  const [mobileOuvert, setMobileOuvert] = useState(false);
  const [etroit, setEtroit] = useState(false);
  const pathname = usePathname();
  const deriveRef = useRef<HTMLDivElement>(null);

  /* Le sol que déclare la page — « nuit » sur la boîte, « jour » ailleurs. */
  const solPage = fond === "nuit";

  /* L'accueil, en portrait, commande la photo de la maison comme fond du
     premier écran : le bandeau y reste transparent jusqu'au premier
     défilement, et ses lettres d'encre disparaissaient dessus. Tant que le
     voile n'est pas venu, la barre prend donc le sol de la nuit — crème,
     filets crème, logo lueur — et le rend à 1024 px, là où la photo reprend
     sa colonne de droite et le blanc sa place. */
  const nuit = solPage || (portraitNuit && etroit && !solid);

  /* Le voile, lui, ne dépend que du sol déclaré : sur l'accueil en portrait la
     barre reste transparente sur la photo, ce sont les lettres qui changent de
     matière, pas le fond. Sur la nuit, le bandeau se pose déjà plein : un voile
     transparent n'y ajouterait rien — il ne resterait que les lettres, sans
     assise. */
  const bandeauPlein = solid || solPage;

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!portraitNuit) return;
    const media = window.matchMedia("(max-width: 1023.98px)");
    const maj = () => setEtroit(media.matches);
    maj();
    media.addEventListener("change", maj);
    return () => media.removeEventListener("change", maj);
  }, [portraitNuit]);

  /* Le panneau se referme dès que l'on clique hors de lui, que l'on change
     de page, ou que la fenêtre grandit : un déroulant ouvert ne doit jamais
     survivre à la navigation. */
  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (deriveRef.current && !deriveRef.current.contains(event.target as Node)) {
        setGroupeOuvert(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  /* Le tiroir occupe toute la hauteur : la page derrière ne défile plus
     pendant qu'on parcourt les entrées, et Échap le referme. Le défilement
     est rendu à sa valeur d'avant à la fermeture, jamais forcé. Repasser
     au-dessus de 1120 px le referme aussi : le bouton n'existe plus à cette
     taille, et un tiroir fermé dans le noir empêcherait de scroller. */
  useEffect(() => {
    if (!mobileOuvert) return;

    const body = document.body;
    const valeurPrecedente = body.style.overflow;
    body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOuvert(false);
    };
    const large = window.matchMedia("(min-width: 1120px)");
    const onResize = () => {
      if (large.matches) setMobileOuvert(false);
    };

    document.addEventListener("keydown", onKeyDown);
    large.addEventListener("change", onResize);

    return () => {
      body.style.overflow = valeurPrecedente;
      document.removeEventListener("keydown", onKeyDown);
      large.removeEventListener("change", onResize);
    };
  }, [mobileOuvert]);

  /* Le changement de page referme tout : un déroulant ouvert ne survit pas à
     la navigation, et le panneau mobile non plus. Rien n'est passé par un
     effet — l'ajustement se fait pendant le rendu, la frame d'après étant
     déjà payée par le changement de route. */
  const [chemin, setChemin] = useState(pathname);
  if (chemin !== pathname) {
    setChemin(pathname);
    setGroupeOuvert(null);
    setMobileOuvert(false);
  }

  /* Les deux groupes se reconnaissent aux routes qu'ils ouvrent : la barre
     du haut se teint dès qu'on est sur l'une d'elles. La privatisation, qui
     n'est plus dans la liste à plat, se reconnaît de même dans le bloc de
     droite. */
  const groupeActif = {
    univers: SPACES.some((space) => surRoute(pathname, space.route)),
    maison: NAV_MAISON.some((maison) => surRoute(pathname, maison.href)),
  };
  const privatisationActive = surRoute(pathname, "/privatisation");

  const entree = (item: NavItem) => {
    if ("group" in item) {
      const groupe = item.group;
      const ouvert = groupeOuvert === groupe;

      /* Les lignes viennent des mêmes listes que le reste du site : les
         univers se déduisent de SPACES, la maison de NAV_MAISON. */
      const lignes =
        groupe === "univers"
          ? SPACES.map((space) => ({
              href: space.route,
              name: space.name,
              actif: surRoute(pathname, space.route),
              soon: space.status === "soon",
            }))
          : NAV_MAISON.map((maison) => ({
              href: maison.href,
              name: maison.name,
              actif: surRoute(pathname, maison.href),
              soon: false,
            }));

      return (
        <div key={groupe} className="relative" ref={ouvert ? deriveRef : undefined}>
          <button
            type="button"
            onClick={() => setGroupeOuvert(ouvert ? null : groupe)}
            onMouseEnter={() => setGroupeOuvert(groupe)}
            aria-expanded={ouvert}
            /* La couleur du groupe ouvert passe par le style, pas par une
               classe : `.navlink` est écrit hors couche et passerait donc
               devant toute utilitaire de couleur — le titre du groupe actif
               n'a jamais pris la couleur du lieu tant qu'il était écrit en
               `text-wine-deep`. */
            style={groupeActif[groupe] ? { color: "var(--barre-actif)" } : undefined}
            className="navlink flex items-center gap-2 text-[0.8125rem] font-medium"
          >
            {TITRES_GROUPE[groupe]}
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-300 ${
                ouvert ? "rotate-180" : ""
              }`}
            />
          </button>

          {ouvert && (
            <div
              onMouseLeave={() => setGroupeOuvert(null)}
              className="absolute left-1/2 top-full w-72 -translate-x-1/2 pt-4"
            >
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--barre-filet)] bg-[var(--barre-panneau)] shadow-[var(--barre-ombre)]">
                <p className="border-b border-[var(--barre-filet)] px-5 py-3 text-[0.625rem] uppercase tracking-[0.24em] text-[var(--barre-texte-eteint)]">
                  {groupe === "univers" ? (
                    <>
                      Les univers <span className="marque text-[var(--barre-texte)]">NUBI</span>
                    </>
                  ) : (
                    "La maison et ses hôtes"
                  )}
                </p>

                {lignes.map((ligne) => {
                  const Icone = ICONES_NAV[ligne.href] ?? MapPin;

                  return (
                    <Link
                      key={ligne.href}
                      href={ligne.href}
                      className={`group flex items-center gap-4 border-b border-[var(--barre-filet)] px-5 py-4 text-[0.8125rem] transition-colors duration-300 last:border-b-0 hover:bg-[var(--barre-survol)] ${
                        ligne.actif
                          ? "text-[var(--barre-actif)]"
                          : "text-[var(--barre-texte-eteint)] hover:text-[var(--barre-texte)]"
                      }`}
                    >
                      <Icone className="h-4 w-4 shrink-0" />
                      <span className="min-w-0 flex-1">{ligne.name}</span>
                      {ligne.soon && (
                        <span className="text-[0.5625rem] tracking-[0.12em] text-[var(--barre-actif)]">
                          Bientôt
                        </span>
                      )}
                      <ArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    const actif = surRoute(pathname, item.href);

    /* La casse suit celle de la maison : les entrées de la barre se lisent
       comme des mots, pas comme une devise. Les surtitres et les étiquettes
       restent en capitales espacées — c'est là que le traitement a du sens. */
    return (
      <Link
        key={item.href}
        href={item.href}
        className="navlink text-[0.8125rem] font-medium"
        aria-current={actif ? "page" : undefined}
        data-active={actif ? "true" : undefined}
      >
        {item.name}
      </Link>
    );
  };

  return (
    <header className={`barre ${nuit ? "barre-nuit" : ""} fixed inset-x-0 top-0 z-50 h-20`}>
      {/* Le fond du bandeau se pose sur une couche distincte, jamais sur
          l'en-tête lui-même : un `backdrop-filter` sur l'en-tête en fait le
          conteneur de tout descendant `fixed`. Le panneau, lui, se cherchait
          alors une viewport de 80 px — c'est de là que venait le « ça ne
          s'affiche pas parfois », dès que la page avait défilé.

          Le flou, lui, ne s'éteint plus : la barre est une glace dépolie dès
          la première ligne. Ce qui roule derrière elle se déforme sous son
          trait de bord. Seule l'assiette — 72 % de sol, pas 92 % — et son
          filet attendent le premier défilement. */
      <span
        aria-hidden="true"
        className="absolute inset-0 border-b transition-colors duration-500"
        style={{
          backgroundColor: bandeauPlein ? "var(--barre-fond)" : "transparent",
          borderColor: bandeauPlein ? "var(--barre-filet)" : "transparent",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
      />

      {/* Plein cadre : la barre ne se borne plus au gabarit des pages. Ses
          lettres touchent les bords d'un grand écran, et son rembourrage est
          celui du gabarit — `clamp(1.5rem, 4vw, 2.5rem)` — pour que le
          passage de l'une à l'autre ne se voie pas. */}
      <div className="relative flex h-full w-full items-center justify-between gap-8 px-[clamp(1.5rem,4vw,2.5rem)]">
        <Link href="/" aria-label="NUBI, accueil" className="shrink-0">
          <Logo size="sm" withBaseline={false} ton={nuit ? "nuit" : "jour"} />
        </Link>

        <nav
          className="hidden items-center gap-7 min-[1120px]:flex"
          aria-label="Sections"
        >
          {NAV.map(entree)}
        </nav>

        {/* Le bloc de droite tient les deux gestes du visiteur : la
            privatisation en lien nu, la réservation en plaque. Elles montent
            et descendent ensemble au seuil de 1120 px — dessous, le tiroir
            les reprend l'une et l'autre. */}
        <div className="flex items-center gap-5">
          <Link
            href="/privatisation"
            className="navlink hidden text-[0.8125rem] font-medium min-[1120px]:inline-flex"
            aria-current={privatisationActive ? "page" : undefined}
            data-active={privatisationActive ? "true" : undefined}
          >
            Privatisation
          </Link>

          <Bouton
            href="/book"
            taille="sm"
            fond={nuit ? "sombre" : "clair"}
            className="hidden min-[1120px]:inline-flex"
          >
            Réserver
          </Bouton>

          <button
            type="button"
            onClick={() => setMobileOuvert((ouvert) => !ouvert)}
            aria-label={mobileOuvert ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileOuvert}
            className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--barre-filet)] p-2.5 text-[var(--barre-texte)] transition-colors duration-200 hover:bg-[var(--barre-survol)] min-[1120px]:hidden"
          >
            {mobileOuvert ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* La nappe : le reste de la page passe sous un voile d'encre flouté.
          Elle est rendée même menu fermé — c'est là que se joue le
          glissement —, et `inert` la retire de la tabulation. Sur la nuit,
          le voile se densifie : à 30 % d'encre sur encre, la page derrière
          ne se retirait pas. */}
      <div
        aria-hidden="true"
        inert={!mobileOuvert}
        onClick={() => setMobileOuvert(false)}
        className={`fixed inset-0 z-40 bg-[var(--barre-nappe)] backdrop-blur-[6px] transition-opacity duration-500 ease-[var(--ease-nubi)] min-[1120px]:hidden ${
          mobileOuvert ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Le tiroir : il entre par la droite, comme partout ailleurs sur la
          maison. La liste reste la même — les entrées de `ROUTES`, sans
          « Réserver », qui est déjà collée au bas du panneau. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        inert={!mobileOuvert}
        className={`fixed inset-y-0 right-0 z-50 flex w-[min(88vw,380px)] flex-col border-l border-[var(--barre-filet)] bg-[var(--barre-panneau)] text-[var(--barre-texte)] shadow-[var(--shadow-tiroir)] transition-transform duration-500 ease-[var(--ease-nubi)] min-[1120px]:hidden ${
          mobileOuvert ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--barre-filet)] px-6 py-5">
          <span className={nuit ? "eyebrow-nuit" : "eyebrow"}>Menu</span>
          <button
            type="button"
            onClick={() => setMobileOuvert(false)}
            aria-label="Fermer le menu"
            className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--barre-filet)] p-2 text-[var(--barre-texte)] transition-colors duration-200 hover:bg-[var(--barre-survol)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain" aria-label="Sections">
          <ul className="divide-y divide-[var(--barre-filet)] border-b border-[var(--barre-filet)]">
            {ROUTES.filter((route) => route.href !== "/book").map((route) => {
              const Icone = ICONES_NAV[route.href] ?? MapPin;
              const actif = surRoute(pathname, route.href);

              return (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    onClick={() => setMobileOuvert(false)}
                    className={`flex items-center gap-4 px-6 py-4 transition-colors duration-300 ${
                      actif
                        ? "bg-[var(--barre-survol)] text-[var(--barre-actif)]"
                        : "text-[var(--barre-texte)] hover:bg-[var(--barre-survol)]"
                    }`}
                    aria-current={actif ? "page" : undefined}
                  >
                    <Icone
                      className={`h-4 w-4 shrink-0 ${
                        actif ? "text-[var(--barre-actif)]" : "text-[var(--barre-texte-eteint)]"
                      }`}
                    />
                    <span className="min-w-0 flex-1 text-[1.0625rem] leading-tight">
                      {route.name}
                    </span>
                    {actif && (
                      <span className="text-[0.5625rem] uppercase tracking-[0.16em] text-[var(--barre-actif)]">
                        Ici
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="shrink-0 border-t border-[var(--barre-filet)] px-6 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {/* L'action se retourne avec le sol : assiette d'encre et lettres
              crème le jour, assiette crème et lettres d'encre la nuit — un
              bloc violet sur du violet n'aurait rien dit du tout. */}
          <Link
            href="/book"
            onClick={() => setMobileOuvert(false)}
            className="flex items-center justify-between gap-4 rounded-[var(--radius-control)] bg-[var(--barre-texte)] px-5 py-4 text-[0.6875rem] font-medium uppercase tracking-[0.25em] text-[var(--barre-panneau)]"
          >
            Réserver une table
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}

/* --- Les trois signes du pied -----------------------------------------------
   Des tracés tenus ici plutôt que dans un jeu d'icônes : la flèche du pied de
   page doit se poser pile sur le filet du lien, et le losange de l'accordéon
   n'existe nulle part dans `lucide`. */
function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
    >
      {diagonal ? (
        <path
          d="M4.5 11.5 11.5 4.5M5 4.5h6.5V11"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M2.5 8h10m-4-4 4 4-4 4"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-[18px] w-[18px]"
    >
      <rect
        x="3.25"
        y="3.25"
        width="17.5"
        height="17.5"
        rx="5.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="12"
        cy="12"
        r="4"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="17.7" cy="6.6" r="1" fill="currentColor" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-[18px] w-[18px]"
    >
      <path
        d="M20.1 11.7a8.1 8.1 0 0 1-11.9 7.1L4 20l1.3-4a8.1 8.1 0 1 1 14.8-4.3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 8.1c.2-.4.4-.4.7-.4h.4c.2 0 .3.1.4.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.3 0 .6.6 1 1.4 1.8 2.5 2.3.2.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.7-.5 1.3-1.1 1.6-.6.3-1.4.4-2.2.1-1-.3-2.3-.9-3.5-2.1-1.1-1.1-1.8-2.5-2-3.4-.2-.8.1-1.5.8-2.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

/* Les deux listes du pied, écrites à la main plutôt que déduites de `NAV` :
   « Découvrir » reprend les trois univers, et le reste tient en quatre
   lignes. La galerie et la privatisation ont quitté la barre du haut — elles
   vivent ici, ou sur leur propre page. */
const LE_SITE = [
  { name: "La carte", href: "/carte" },
  { name: "Privatisation", href: "/privatisation" },
];

const EN_Dessous = [
  { name: "À la une", href: "/blog" },
  { name: "À propos", href: "/about" },
  { name: "Contact", href: "/contact" },
];

/* --- Le pied de page --------------------------------------------------------
   Trois colonnes — Contact, Découvrir, Horaires — posées sur le sol de la
   page, une ligne de mentions dessous. Le ruban du haut prend la couleur du
   sol : l'encre sur la page de nuit, le blanc lavé ailleurs. */
function SiteFooter({ fond = "jour" }: { fond?: Sol }) {
  const nuit = fond === "nuit";
  const rubrique = nuit ? "eyebrow-nuit" : "eyebrow";

  const lien =
    "group inline-flex w-fit items-center gap-2 text-sm text-[var(--barre-texte-eteint)] transition-colors duration-200 hover:text-[var(--barre-texte)]";

  return (
    <footer
      id="contact"
      className={`barre ${nuit ? "barre-nuit" : ""} border-t border-[var(--barre-filet)] bg-[var(--barre-pied)]`}
    >
      <div className="px-[clamp(1.25rem,4vw,2.75rem)] pt-12 sm:pt-14 lg:pt-16">
        {/* Identité et adresse */}
        <div className="flex flex-col gap-6 border-b border-[var(--barre-filet)] pb-8 sm:flex-row sm:items-center sm:justify-between sm:gap-10 sm:pb-9">
          <div className="shrink-0">
            <Logo size="md" ton={fond} />
          </div>

          <a
            href={CONTACT.maps}
            target="_blank"
            rel="noreferrer"
            className="group flex w-fit items-center gap-3 text-sm text-[var(--barre-texte-eteint)] transition-colors hover:text-[var(--barre-texte)]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-[18px] w-[18px] shrink-0"
            >
              <path
                d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <circle
                cx="12"
                cy="10"
                r="2.3"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>

            <span>{CONTACT.addressLine}</span>

            <ArrowIcon diagonal />
          </a>
        </div>

        {/* Trois colonnes */}
        <div className="grid gap-9 py-10 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-16 lg:py-12">
          {/* Contact */}
          <section>
            <p className={rubrique}>Contact</p>

            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href={`tel:${CONTACT.phoneDial}`}
                  className="w-fit text-sm text-[var(--barre-texte-eteint)] transition-colors hover:text-[var(--barre-texte)]"
                >
                  {CONTACT.phoneDisplay}
                </a>
              </li>

              <li>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="break-all text-sm text-[var(--barre-texte-eteint)] transition-colors hover:text-[var(--barre-texte)]"
                >
                  {CONTACT.email}
                </a>
              </li>
            </ul>

            <div className="mt-6 flex items-center gap-4">
              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Nubi sur Instagram"
                title="Instagram"
                className="flex h-9 w-9 items-center justify-center border border-[var(--barre-filet)] text-[var(--barre-texte-eteint)] transition-colors hover:border-[var(--barre-texte)] hover:text-[var(--barre-texte)]"
              >
                <InstagramIcon />
              </a>

              <a
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noreferrer"
                aria-label="Contacter Nubi sur WhatsApp"
                title="WhatsApp"
                className="flex h-9 w-9 items-center justify-center border border-[var(--barre-filet)] text-[var(--barre-texte-eteint)] transition-colors hover:border-[var(--barre-texte)] hover:text-[var(--barre-texte)]"
              >
                <WhatsAppIcon />
              </a>
            </div>
          </section>

          {/* Navigation */}
          <section className="border-t border-[var(--barre-filet)] pt-7 sm:border-t-0 sm:pt-0">
            <p className={rubrique}>Découvrir</p>

            <ul className="mt-5 space-y-3">
              {SPACES.map((space) => (
                <li key={space.slug}>
                  <Link href={space.route} className={lien}>
                    {space.name}
                  </Link>
                </li>
              ))}

              {LE_SITE.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={lien}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Horaires et réservation */}
          <section className="border-t border-[var(--barre-filet)] pt-7 sm:col-span-2 lg:col-span-1 lg:border-t-0 lg:pt-0">
            <p className={rubrique}>Horaires</p>

            <dl className="mt-5 border-t border-[var(--barre-filet)]">
              {HOURS.map((row) => (
                <div
                  key={row.days}
                  className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-[var(--barre-filet)] py-3"
                >
                  <dt className="text-sm text-[var(--barre-texte-eteint)]">
                    {row.days}
                  </dt>

                  <dd
                    className={`text-right text-sm tabular-nums ${
                      row.time === "Fermé"
                        ? "text-[var(--barre-texte-eteint)]"
                        : "text-[var(--barre-texte)]"
                    }`}
                  >
                    {row.time}
                  </dd>
                </div>
              ))}
            </dl>

            <Link
              href="/book"
              className={`plaque plaque-pleine ${
                nuit ? "plaque-nuit" : ""
              } group mt-6 inline-flex min-h-12 w-full items-center justify-between gap-5 px-5 py-3 text-[0.6875rem] font-medium uppercase tracking-[0.15em] sm:w-auto sm:min-w-60`}
            >
              <span>Réserver une table</span>
              <ArrowIcon />
            </Link>
          </section>
        </div>

        {/* Mentions et navigation secondaire */}
        <div className="flex flex-col gap-4 border-t border-[var(--barre-filet)] py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p className="text-[10px] leading-5 tracking-wide text-[var(--barre-texte-eteint)]">
            © {new Date().getFullYear()}{" "}
            <span className="marque text-[var(--barre-texte)]">
              {NUBI.name}
            </span>
            {" · "}
            {NUBI.legal}
          </p>

          <nav aria-label="Navigation secondaire">
            <ul className="flex flex-wrap gap-x-5 gap-y-3">
              {EN_Dessous.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[10px] tracking-wide text-[var(--barre-texte-eteint)] transition-colors hover:text-[var(--barre-texte)]"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}

/* LA SUITE DES SECTIONS */
</content>
