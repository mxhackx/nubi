"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/* Les trois gestes du porche */

const TENIR = 1900;
const EFFACER = 700;

export function NubiOuverture() {
  const pathname = usePathname();
  const racine = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pathname !== "/") {
      return;
    }

    const root = racine.current;
    if (!root) {
      return;
    }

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

        <span className="nubi-porche-logo" role="img" aria-label="NUBI" />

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

  return <span key={balaiee} aria-hidden="true" className="nubi-traversee" />;
}

export function NubiJauge() {
  return <span aria-hidden="true" className="nubi-jauge" />;
}
