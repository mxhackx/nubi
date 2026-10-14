"use client";

/* L’ouverture du lieu : le lockup NUBI se pose, puis se retire.
   Une fois par session — on ne le rejoue pas à chaque page.
   Le pilotement est en attribut data-phase, pas en state : les keyframes CSS
   démarrent à l’apparition de l’élément, et rien n’est conditionné à une frame
   de rendu (l’intro ne peut donc pas rester bloquée en arrière-plan). */

import { useEffect, useRef } from "react";
import "./IntroSplash.css";

const FLAG = "nubi:intro-shown";
const HOLD = 1900;
const FADE = 700;

export default function IntroSplash() {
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
      alreadyShown = window.sessionStorage.getItem(FLAG) === "1";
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
          if (!reduced) window.sessionStorage.setItem(FLAG, "1");
        } catch {
          /* stockages indisponibles : l’intro se rejouera, sans gravité. */
        }
        root.dataset.phase = "leaving";
      }, HOLD),
      window.setTimeout(() => {
        root.dataset.phase = "idle";
        delete document.documentElement.dataset.intro;
      }, HOLD + FADE),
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
