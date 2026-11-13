"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";

/* Les espaces de l'accueil : une grande photographie, et son écriture
   posée dessus comme sur `/club` — le sous-titre, le nom, la phrase et la
   porte. Sous le cadre, les trois espaces sont nommés en onglets : on voit
   d'emblée ce que la maison propose, et l'onglet actif porte la barre qui
   mesure le temps avant le suivant. Le défilement s'arrête au survol, au
   focus clavier, et quand le système demande moins de mouvement. */

export type Espace = {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  href: string;
};

const DUREE = 6500;

export function EspacesDefilants({ espaces }: { espaces: Espace[] }) {
  const [actif, setActif] = useState(0);
  const [enPause, setEnPause] = useState(false);
  const reduit = useReducedMotion();
  const total = espaces.length;

  const suivant = useCallback(
    () => setActif((index) => (index + 1) % total),
    [total],
  );

  const defile = !enPause && !reduit && total > 1;

  useEffect(() => {
    if (!defile) return;
    const minuteur = window.setTimeout(suivant, DUREE);
    return () => window.clearTimeout(minuteur);
  }, [defile, suivant, actif]);

  if (total === 0) return null;

  const espace = espaces[actif];

  return (
    <div
      role="region"
      aria-roledescription="carrousel"
      aria-label="Les espaces du NUBI"
      onMouseEnter={() => setEnPause(true)}
      onMouseLeave={() => setEnPause(false)}
      onFocus={() => setEnPause(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setEnPause(false);
      }}
    >
      {/* LE CADRE — la photo plein cadre, l'écriture en blanc sur sa nappe */}
      <div className="relative h-[520px] overflow-hidden bg-noir-profond md:h-[620px]">
        <AnimatePresence initial={false}>
          <motion.img
            key={espace.href}
            src={espace.image}
            alt=""
            initial={{ opacity: 0, scale: reduit ? 1 : 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-noir/55 via-transparent to-transparent" />

        {/* 2026-11-04 — les onglets nommés sous le cadre sont retirés ; deux
            flèches en verre gardent la main sur le défilement. */}
        {total > 1 && (
          <div className="absolute right-4 top-4 z-10 flex gap-2 md:right-6 md:top-6">
            <button
              type="button"
              aria-label="Espace précédent"
              onClick={() => setActif((index) => (index - 1 + total) % total)}
              className="flex h-10 w-10 items-center justify-center border border-white/25 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
              style={{ borderRadius: 2 }}
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Espace suivant"
              onClick={suivant}
              className="flex h-10 w-10 items-center justify-center border border-white/25 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
              style={{ borderRadius: 2 }}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 p-6 md:p-12">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={espace.href}
              initial={{ opacity: 0, y: reduit ? 0 : 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduit ? 0 : -12 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between"
              aria-live="polite"
            >
              <div className="max-w-2xl">
                <span className="text-[10px] uppercase tracking-[0.25em] text-blanc/70">
                  {espace.subtitle}
                </span>

                <h3 className="mt-4 font-revolve text-[min(clamp(2.4rem,5.6vw,5rem),var(--nubi-plainte))] leading-[0.88] tracking-[-0.02em] text-blanc">
                  {espace.title}
                </h3>

                {espace.description && (
                  <p className="mt-5 max-w-lg text-base leading-7 text-blanc/80">
                    {espace.description}
                  </p>
                )}
              </div>

              <Link
                href={espace.href}
                className="group inline-flex w-fit shrink-0 items-center gap-3 bg-or px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-blanc shadow-sm transition-colors duration-300 hover:bg-blanc hover:text-noir"
              >
                Découvrir
                <ArrowUpRight
                  size={15}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

    </div>
  );
}
