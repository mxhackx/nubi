"use client";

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

import { useId } from "react";
import "./GlassSurface.css";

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

export default function GlassSurface({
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
