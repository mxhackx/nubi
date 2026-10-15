"use client";

/* =========================================================
   CARTE RÉFLÉCHISSANTE

   La version d'origine allume la webcam pour se réfléchir
   elle-même, et fait courir un reflet au ras du pointeur. Les
   deux gestes sont tombés ici : pas de getUserMedia — aucune
   demande d'accès caméra — et plus aucun effet au survol, la
   photo des soirées se regarde sans bouger.

   Il en reste la matière, posée une fois pour toutes : une
   ondulation de 4 px qui casse la netteté du numérique, un
   grain qui la mate, un fil clair qui la tient.
========================================================= */

import Image from "next/image";
import { useId } from "react";
import "./ReflectiveCard.css";

type ReflectiveCardProps = {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  children?: React.ReactNode;
  /** Amplitude de l'ondulation, en px. Au-delà de 6, la photo ondule comme sous l'eau. */
  displacementStrength?: number;
  /** Taille du grain, en px : petit = relief serré, grand = nappes larges. */
  noiseScale?: number;
  /** Opacité du grain (0 à 1). */
  roughness?: number;
  /** Voile posé sur le contenu, couleur plate. */
  overlayColor?: string;
  /** 0 = couleur pleine, 1 = noir et blanc. */
  grayscale?: number;
  /** Flou appliqué à la photo, en px. */
  blurStrength?: number;
  radius?: number;
  className?: string;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export default function ReflectiveCard({
  src,
  alt,
  sizes,
  priority = false,
  children,
  displacementStrength = 4,
  noiseScale = 30,
  roughness = 0.16,
  overlayColor = "var(--veil-2)",
  grayscale = 0.12,
  blurStrength = 0,
  /* Rayon de la charte : le calque matière se coupe à 4px comme le cadre. */
  radius = 4,
  className = "",
}: ReflectiveCardProps) {
  // useId renvoie des « : » : on les retire pour garder un fragment d'URL propre.
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  const rippleId = `ripple-${raw}`;
  const baseFrequency = 1 / Math.max(noiseScale, 4);
  const saturation = 1 - clamp01(grayscale);

  return (
    <div
      className={`reflect ${className}`.trim()}
      style={
        {
          "--reflect-radius": `${radius}px`,
          "--reflect-roughness": `${roughness}`,
          "--reflect-overlay": overlayColor,
        } as React.CSSProperties
      }
    >
      <svg className="reflect__defs" aria-hidden="true" focusable="false">
        <defs>
          <filter
            id={rippleId}
            x="-4%"
            y="-4%"
            width="108%"
            height="108%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency={baseFrequency}
              numOctaves="1"
              seed="4"
              result="grain"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="grain"
              scale={displacementStrength}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Débordée de dix px : la distorsion ne découvre jamais le coin de la carte. */}
      <div className="reflect__photo" style={{ filter: `url(#${rippleId})` }}>
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          draggable={false}
          style={{
            objectFit: "cover",
            filter: `saturate(${saturation}) contrast(1.04) brightness(1.02) blur(${blurStrength}px)`,
          }}
        />
      </div>

      <span className="reflect__grain" aria-hidden="true" />
      <span className="reflect__edge" aria-hidden="true" />
      <div className="reflect__content">{children}</div>
    </div>
  );
}
