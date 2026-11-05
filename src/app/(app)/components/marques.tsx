/* =========================================================
   NUBI — LES MARQUES DES RÉSEAUX

   Le glyphe d'Instagram et celui de WhatsApp, écrits une seule fois
   ici. `lucide` ne porte aucun logo de marque : le pied de page et la
   galerie de la boîte montraient donc un substitut (l'icône « Inspect »)
   à la place du vrai cercle. Ils prennent maintenant la géométrie
   officielle.

   Un seul `fill: currentColor`, jamais le dégradé orange-rose du fichier
   source. La loi du lieu s'applique à un logo comme à un bouton : c'est
   l'accent de l'espace qui parle — le néon de la boîte, l'or du sunset de
   la terrasse, la braise de la salle — et non une couleur importée d'ailleurs.
   Une marque peinte de ses propres couleurs poserait un troisième ton sur
   des pages qui n'en tiennent que deux. Le glyphe se lit donc à sa forme,
   et se colore comme tout le reste.
========================================================= */

import type { SVGProps } from "react";

/* `size` rend le composant interchangeable avec les icônes de la maison,
   qui prennent un nombre de pixels ; `className` garde la main dessus. */
type MarqueProps = SVGProps<SVGSVGElement> & { size?: number | string };

/* Le cadre arrondi, l'objectif, le point de flash : la géométrie
   officielle, réduite à un seul tracé — les deux calques du fichier
   source sont identiques et ne portent que le dégradé. */
/* 2026-11-04 — « redesign tous les svg pour les rendre cohérents » : les
   deux glyphes étaient pleins, au milieu d'icônes au trait. Ils sont
   redessinés sur la grille des icônes `lucide` — 24 × 24, trait
   `currentColor`, bouts et angles arrondis — et prennent la même
   épaisseur qu'elles (la règle `svg.lucide`, reprise par `.nubi-glyphe`). */
export function Instagram({ size = 24, className = "", ...props }: MarqueProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      width={size}
      height={size}
      className={`nubi-glyphe ${className}`}
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WhatsApp({ size = 24, className = "", ...props }: MarqueProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      width={size}
      height={size}
      className={`nubi-glyphe ${className}`}
      {...props}
    >
      <path d="M3.5 20.5l1.3-3.9A8.5 8.5 0 1 1 8 19.6z" />
      <path d="M9 8.6c.2 3.3 3 6.1 6.4 6.4l1-1.3-1.9-.9-.9.8a4.3 4.3 0 0 1-2.6-2.6l.8-.9-.9-1.9z" />
    </svg>
  );
}
