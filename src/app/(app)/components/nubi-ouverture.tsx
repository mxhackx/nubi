"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NUBI } from "@/lib/nubi/brand";

/* --- Les trois gestes de seuil ---

   Ils vivent par-dessus le site, jamais dedans : un store d'encre qui
   se lève à la première venue sur l'accueil, une lumière qui balaie
   l'écran quand on change de page, un fil qui se tend au fur et à
   mesure du défilement. Aucun ne reçoit un clic, aucun ne transforme
   un ancêtre de `fixed` — le contenu d'une page en cours, l'étape d'un
   `/book` comprise, ne perd ni état ni position.

   Tout le mouvement est écrit dans `globals.css` : sans une ligne de
   script jouée, le store monte quand même et le fil reste éteint. */

export function NubiOuverture() {
  const pathname = usePathname();

  /* Le lieu ne s'ouvre qu'une fois : la page d'accueil, au chargement
     du document. Les retours en navigation interne laissent la porte
     ouverte. */
  if (pathname !== "/") {
    return null;
  }

  return (
    <div aria-hidden="true" className="nubi-ouverture">
      <div className="nubi-ouverture-signes">
        <span className="nubi-ouverture-nom font-revolve text-[clamp(3rem,8vw,6.8rem)] leading-[0.86]">
          NUBI
        </span>

        <span className="nubi-ouverture-trace" />

        <span className="nubi-ouverture-baseline text-[10px] font-medium uppercase tracking-[0.32em]">
          {NUBI.baseline}
        </span>

        {/* Le second filet n'est pas un cadre : c'est le compte à rebours.
            Il se tend sous la baseline et s'arrête à pleine largeur quand
            le store commence à monter. */}
        <span className="nubi-ouverture-fil" />
      </div>
    </div>
  );
}

export function NubiTraversee() {
  const pathname = usePathname();
  const derniere = useRef(pathname);
  const [balaiee, setBalaiee] = useState<string | null>(null);

  /* La première venue ne se balaye pas : c'est le store qui joue. */
  useEffect(() => {
    if (pathname === derniere.current) {
      return;
    }

    derniere.current = pathname;
    setBalaiee(pathname);
  }, [pathname]);

  if (!balaiee) {
    return null;
  }

  /* La clé change à chaque itinéraire : l'élément se remonte, la
     lumière repart de la gauche. */
  return <span key={balaiee} aria-hidden="true" className="nubi-traversee" />;
}

export function NubiJauge() {
  return <span aria-hidden="true" className="nubi-jauge" />;
}
