"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "@/lib/nubi/brand";
import { Monogramme } from "./nubi-ui";

/* --- Les trois gestes de seuil ---

   Ils vivent par-dessus le site, jamais dedans : un store d'encre qui
   se lève à la première venue sur l'accueil, une lumière qui balaie
   l'écran quand on change de page, un fil qui se tend au fur et à
   mesure du défilement. Aucun ne reçoit un clic, aucun ne transforme
   un ancêtre de `fixed` — le contenu d'une page en cours, l'étape d'un
   `/book` comprise, ne perd ni état ni position.

   Tout le mouvement est écrit dans `globals.css` : sans une ligne de
   script jouée, le store monte quand même et le fil reste éteint. */

/* Le décalage d'écriture des trois lignes d'espaces : le pas de 90 ms déjà
   posé par `nubi-retard-*`, rien d'inventé. La première ligne n'a rien à
   attendre, elle part à zéro. */
const pas = ["", "nubi-retard-1", "nubi-retard-2"] as const;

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
      {/* Le store se lit comme la page qu'il découvre : par la gouttière de
          gauche. `nubi-shell` pose l'enseigne exactement au plug du header et
          du mot d'accueil — rien n'est centré. */}
      <div className="nubi-ouverture-signes nubi-shell">
        <div className="nubi-ouverture-enseigne">
          {/* Le sceau se grave avant le nom : l'anneau se tire depuis le
              haut, le « N » monte derrière lui, puis le signe s'efface
              pendant que NUBI prend feu. C'est l'ordre de la charte — la
              marque réduite annonce le nom, elle ne le double pas. */}
          <Monogramme className="nubi-ouverture-sceau" />

          <span className="nubi-ouverture-nom font-revolve text-[clamp(3rem,8vw,6.8rem)] leading-[0.86]">
            NUBI
          </span>

          <span className="nubi-ouverture-trace" />

          {/* Le second filet n'est pas un cadre : c'est le compte à rebours.
              Il se tend sous le trait et s'arrête à pleine largeur quand le
              store commence à monter. */}
          <span className="nubi-ouverture-fil" />
        </div>

        {/* Les trois espaces ne sont plus une ligne collée au nom : trois
            lignes numérotées, prises à la même source que la réservation et
            le pied de page, donc dans l'ordre de visite — le dehors, la
            salle, la piste. Elles s'écrivent l'une après l'autre (le pas de
            90 ms du site) et partent les premières, la toile étant coupée
            par le bas : le nom reste le dernier mot lu. */}
        <div className="nubi-ouverture-espaces">
          {NAV.experiences.map((espace, ordre) => (
            <span
              key={espace.href}
              className={`nubi-ouverture-espace text-[10px] font-medium uppercase tracking-[0.32em] ${
                pas[ordre] ?? ""
              }`}
            >
              <span className="nubi-ouverture-chiffre">{espace.number}</span>
              {espace.name}
            </span>
          ))}
        </div>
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
