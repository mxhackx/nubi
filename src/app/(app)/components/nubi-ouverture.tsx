"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/* --- Les trois gestes du porche ---

   Ils vivent par-dessus le site, jamais dedans : le nom du lieu qui se pose
   à la première venue sur l'accueil, une lumière qui balaie l'écran quand on
   change de page, un fil qui se tend au fur et à mesure du défilement. Aucun
   ne reçoit un clic, aucun ne transforme un ancêtre de `fixed` — le contenu
   d'une page en cours, l'étape d'un `/book` comprise, ne perd ni état ni
   position.

   Tout le mouvement est écrit dans `globals.css` : le composant ne fait que
   dire à quelle phase on en est.

   LOI DU 2026-10-20 ter — le store d'encre qui se levait sur la gouttière
   gauche est retiré, remplacé par l'intro de `nubi-blanc` : `NUBI` arrive de
   flou à net au centre, sa ligne « Bar & Restaurant » monte sous lui, puis la
   scène entière s'efface en montant. Le geste d'avant est conservé en CSS
   dans `.retired/ouverture-store.css`, avec ses sept battements commentés. */

/* Les deux temps du porche, en millisecondes : la scène tient 1,9 s, elle
   s'efface en 0,7 s. 2,6 s au total, la durée exacte de l'ancien store. */
const TENIR = 1900;
const EFFACER = 700;

export function NubiOuverture() {
  const pathname = usePathname();
  const racine = useRef<HTMLDivElement>(null);

  /* Le pilotement est en attribut `data-phase`, pas en état React : les
     keyframes CSS démarrent à l'apparition de l'élément et rien n'est
     conditionné à une frame de rendu. Le porche ne peut donc pas rester
     bloqué en arrière-plan si un remontage arrive pendant le geste. */
  useEffect(() => {
    if (pathname !== "/") {
      return;
    }

    const root = racine.current;
    if (!root) {
      return;
    }

    /* La marque de la première venue est posée sur `<html>` par le script du
       gabarit racine, avant le premier tracé : elle a déjà consommé le droit
       de jouer pour la session, et écarte le retour arrière. Sans elle, pas
       de porche — le composant ne relit pas le sessionStorage, il aurait déjà
       été consommé par ce même script. */
    const premiereVenue =
      document.documentElement.dataset.nubiOuverture === "1";

    let reduit = false;
    try {
      reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      reduit = false;
    }

    if (!premiereVenue || reduit) {
      return;
    }

    root.dataset.phase = "in";
    /* Tant que le porche tient l'écran, la page ne défile pas derrière lui. */
    document.documentElement.dataset.nubiPorche = "1";

    const minuteurs = [
      window.setTimeout(() => {
        root.dataset.phase = "leaving";
      }, TENIR),
      window.setTimeout(() => {
        root.dataset.phase = "idle";
        delete document.documentElement.dataset.nubiPorche;
      }, TENIR + EFFACER),
    ];

    return () => {
      minuteurs.forEach((minuteur) => window.clearTimeout(minuteur));
      root.dataset.phase = "idle";
      delete document.documentElement.dataset.nubiPorche;
    };
  }, [pathname]);

  if (pathname !== "/") {
    return null;
  }

  return (
    <div ref={racine} className="nubi-porche" data-phase="idle" aria-hidden="true">
      <div className="nubi-porche-scene">
        {/* Le nom d'abord, en Revolve — le visage de la marque, pas celui
            d'une phrase. Ses lettres partent espacées et floues, et se
            resserrent en tenant : c'est le mot qui se met au point.
            `font-enseigne` depuis le 2026-10-29 au soir : le porche est l'un
            des trois moments qui gardent Revolve, le display du site étant
            passé à Creators Type. */}
        <span className="nubi-porche-nom font-enseigne">NUBI</span>

        <span className="nubi-porche-baseline">
          <i />
          Bar &amp; Restaurant
          <i />
        </span>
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
