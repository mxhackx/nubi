"use client";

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

import Image from "next/image";
import { useRef, useState } from "react";
import "./AccordionGallery.css";

export type AccordionPanel = {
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

export default function AccordionGallery({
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
