"use client";

/* =========================================================
   LE DÉROULANT « LES UNIVERS »

   Trois lignes, une par univers. Rien n'est recopié ici : les
   noms, les routes et le badge « Bientôt » viennent de NAV_UNIVERS,
   lui-même déduit de SPACES.

   Il s'ouvre au clic et au survol, et se ferme au clic ailleurs et à
   Échap. Le panneau est collé sous le déclencheur et le pont (pt-2)
   appartient au même groupe : la souris traverse sans rien refermer.

   Le panneau reste monté et se cache par l'attribut `hidden` : la
   cible d'aria-controls existe donc même quand il est fermé, et le
   masquage le sort aussi de l'ordre de tabulation.
========================================================= */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV_UNIVERS } from "@/lib/univers";

/** À la sortie de souris : assez court pour être net, assez long pour
    laisser traverser le panneau d'une ligne à l'autre. */
const FERMETURE_SURVOL = 150;

export default function UniversMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const groupRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const timer = useRef<number | null>(null);
  /* Le panneau s'ouvre au survol et au clic, et les deux se recoupent : la
     souris est déjà sur le déclencheur quand le clic arrive. Sans cette trace,
     un clic refermerait le panneau que le survol vient d'ouvrir, puis le
     survol le rouvrirait — le clignotement classique. `referme` tient le refus
     d'ouvrir tant que la souris n'a pas quitté le groupe : seule une nouvelle
     entrée le rouvre. */
  const referme = useRef(false);

  /* L'univers affiché — ou une de ses fiches — tient le déclencheur
     allumé : la barre doit dire où l'on est, pas seulement où l'on survole. */
  const dansUnUnivers = NAV_UNIVERS.some(
    (univers) => pathname === univers.href || pathname.startsWith(`${univers.href}/`)
  );

  const stop = () => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const close = () => {
    stop();
    setOpen(false);
  };

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  /* Fermer sur tout ce qui quitte le groupe : un clic ailleurs, une touche
     Échap, ou le clic sur une ligne (elle appelle `close` elle-même). Rien
     n'est branché sur le changement de page — le clic qui navigue est déjà
     un clic ailleurs, et un setState d'après-render est une cascade à éviter. */
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!groupRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  /* Le survol n'est pas un geste tactile : un doigt déclenche aussi
     pointerenter, ce qui ouvrirait le panneau avant que le tap ne le
     referme. On ne garde donc que la souris. */
  const onlyMouse = (event: React.PointerEvent) => event.pointerType === "mouse";

  const onGroupEnter = (event: React.PointerEvent) => {
    if (!onlyMouse(event)) return;
    stop();
    if (referme.current) return;
    setOpen(true);
  };

  const onGroupLeave = (event: React.PointerEvent) => {
    if (!onlyMouse(event)) return;
    referme.current = false;
    stop();
    timer.current = window.setTimeout(() => setOpen(false), FERMETURE_SURVOL);
  };

  const onTriggerClick = () => {
    stop();
    if (open) {
      referme.current = true;
      setOpen(false);
      return;
    }
    referme.current = false;
    setOpen(true);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    close();
    triggerRef.current?.focus();
  };

  return (
    <div
      ref={groupRef}
      className="relative"
      onPointerEnter={onGroupEnter}
      onPointerLeave={onGroupLeave}
      onKeyDown={onKeyDown}
    >
      <button
        ref={triggerRef}
        type="button"
        id="univers-trigger"
        className="navlink inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0"
        aria-expanded={open}
        aria-controls="univers-panel"
        data-active={dansUnUnivers ? "true" : undefined}
        onClick={onTriggerClick}
      >
        Les univers
        <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true">
          <path
            d="M2 4l3 3 3-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div
        className="absolute left-0 top-full z-50 w-60 pt-2"
        style={{ pointerEvents: open ? "auto" : "none" }}
      >
        <div
          id="univers-panel"
          role="group"
          aria-labelledby="univers-trigger"
          hidden={!open}
          className="rounded-[var(--radius-card)] border p-1.5 shadow-[var(--shadow-card)]"
          style={{
            backgroundColor: "var(--color-surface)",
            borderColor: "var(--color-line)",
          }}
        >
          <ul className="grid">
            {NAV_UNIVERS.map((univers) => {
              const actif = pathname === univers.href;
              return (
                <li key={univers.slug}>
                  <Link
                    href={univers.href}
                    onClick={close}
                    aria-current={actif ? "page" : undefined}
                    className={`flex items-center justify-between gap-3 rounded-[var(--radius-control)] px-3 py-2 text-sm transition-colors ${
                      actif ? "text-wine-deep" : "text-ink hover:text-wine-deep"
                    }`}
                  >
                    <span>{univers.name}</span>
                    {univers.soon && (
                      <span className="rounded-[4px] border border-[var(--color-wine)] px-1.5 py-0.5 text-[0.625rem] font-medium uppercase tracking-[0.14em] text-wine">
                        Bientôt
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
