"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { LIVRE, type PageDuLivre } from "@/lib/nubi/menu-livre";

/* =========================================================
   LE MENU COMME UN LIVRE — 2026-11-11

   La couverture est fermée au chargement. Un clic l'ouvre : elle pivote
   autour de sa charnière gauche, découvre la double page, puis s'efface.
   Les pages se tournent avec les flèches, le clavier (← →) et Échap ferme
   le livre. Sur téléphone, une page à la fois ; sur grand écran, une double
   page avec la pliure au centre.

   Aucun plat n'est affiché : la page ne montre que la charpente du livre
   (chapitres et rubriques). Les références sont dans `menu-archive.ts`.
========================================================= */

const BRUN = "#8f5530";
const BRUN_FONCE = "#3b2117";
const PAPIER = "#f6efe8";

function Logo({ className = "", couleur = PAPIER }: { className?: string; couleur?: string }) {
  return (
    <span
      role="img"
      aria-label="NUBI"
      className={`block aspect-[336/146] ${className}`}
      style={{
        backgroundColor: couleur,
        WebkitMask: "url(/logo.svg) center / contain no-repeat",
        mask: "url(/logo.svg) center / contain no-repeat",
      }}
    />
  );
}

/* Le point de rupture du livre : une double page à partir de `md`. */
const REQUETE = "(min-width: 768px)";
const souscrire = (notifier: () => void) => {
  const media = window.matchMedia(REQUETE);
  media.addEventListener("change", notifier);
  return () => media.removeEventListener("change", notifier);
};
const lire = () => window.matchMedia(REQUETE).matches;
const lireAuServeur = () => true;

function useDoublePage() {
  return useSyncExternalStore(souscrire, lire, lireAuServeur);
}

function Page({ page, cote }: { page: PageDuLivre; cote: "gauche" | "droite" }) {
  return (
    <article
      className={`relative flex min-h-[540px] flex-col bg-[#f6efe8] md:min-h-[620px] ${
        cote === "gauche"
          ? "px-7 py-9 md:py-12 md:pl-12 md:pr-16"
          : "px-7 py-9 md:py-12 md:pl-16 md:pr-12"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-[0.28em]" style={{ color: `${BRUN}b3` }}>
          {page.chapitre}
        </span>
        <Logo className="h-4 opacity-70" couleur={BRUN} />
      </div>

      <div className="mt-9 md:min-h-[280px]">
        <span className="text-[10px] uppercase tracking-[0.3em]" style={{ color: `${BRUN}b3` }}>
          Chapitre {page.numero}
        </span>

        <h3
          className="mt-3 font-revolve text-[clamp(2rem,4vw,3.3rem)] uppercase leading-[0.95]"
          style={{ color: BRUN_FONCE }}
        >
          {page.titre}
        </h3>

        <p className="mt-5 max-w-[36ch] text-[15px] leading-7 text-encre/65">{page.intro}</p>
      </div>

      <ol className="mt-9">
        {page.rubriques.map((rubrique) => (
          <li
            key={rubrique.numero}
            className="flex items-baseline gap-4 border-t py-3.5 last:border-b"
            style={{ borderColor: `${BRUN}33` }}
          >
            <span
              className="shrink-0 text-[10px] tabular-nums tracking-[0.2em]"
              style={{ color: `${BRUN}99` }}
            >
              {rubrique.numero}
            </span>

            <span
              className="min-w-0 flex-1 font-revolve text-lg uppercase leading-tight sm:text-xl"
              style={{ color: BRUN_FONCE }}
            >
              {rubrique.titre}
            </span>

            {rubrique.sous ? (
              <span className="hidden max-w-[14ch] text-right text-[11px] italic leading-4 text-encre/45 sm:block">
                {rubrique.sous}
              </span>
            ) : null}
          </li>
        ))}
      </ol>

      {page.note ? (
        <p className="mt-6 text-[11px] italic leading-5 text-encre/45">{page.note}</p>
      ) : null}

      {page.lien ? (
        <Link
          href={page.lien.href}
          className="group mt-8 inline-flex w-fit items-center gap-3 border-b pb-1 text-[10px] font-medium uppercase tracking-[0.24em] transition-colors hover:text-encre"
          style={{ color: BRUN, borderColor: `${BRUN}66` }}
        >
          {page.lien.label}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      ) : null}

      <div className="mt-auto flex items-center justify-between pt-10">
        <span className="text-[9px] uppercase tracking-[0.28em]" style={{ color: `${BRUN}80` }}>
          NUBI · Cotonou
        </span>
        <span className="font-revolve text-sm" style={{ color: `${BRUN}99` }}>
          {page.numero}
        </span>
      </div>
    </article>
  );
}

export function LivreDuMenu() {
  const pages = LIVRE.pages;
  const total = pages.length;
  const doublePage = useDoublePage();
  const reduit = useReducedMotion();

  const [ouvert, setOuvert] = useState(false);
  const [index, setIndex] = useState(0);
  const [sens, setSens] = useState(1);

  const pas = doublePage ? 2 : 1;
  const debut = doublePage ? index - (index % 2) : Math.min(index, total - 1);
  const visibles = doublePage
    ? [pages[debut], pages[debut + 1]].filter(Boolean)
    : [pages[Math.min(index, total - 1)]];
  const tours = doublePage ? Math.ceil(total / 2) : total;
  const tour = doublePage ? Math.floor(debut / 2) : debut;

  const suivant = useCallback(() => {
    if (tour >= tours - 1) return;
    setSens(1);
    setIndex((valeur) => Math.min(total - 1, (doublePage ? valeur - (valeur % 2) : valeur) + pas));
  }, [doublePage, pas, total, tour, tours]);

  const precedent = useCallback(() => {
    if (tour <= 0) return;
    setSens(-1);
    setIndex((valeur) => Math.max(0, (doublePage ? valeur - (valeur % 2) : valeur) - pas));
  }, [doublePage, pas, tour]);

  useEffect(() => {
    if (!ouvert) return;

    const surTouche = (evenement: KeyboardEvent) => {
      if (evenement.key === "ArrowRight") {
        evenement.preventDefault();
        suivant();
      }
      if (evenement.key === "ArrowLeft") {
        evenement.preventDefault();
        precedent();
      }
      if (evenement.key === "Escape") {
        setOuvert(false);
      }
    };

    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [ouvert, precedent, suivant]);

  const transitionCouverture = reduit
    ? "none"
    : ouvert
      ? "transform 1100ms cubic-bezier(0.22,0.7,0.2,1), opacity 300ms 900ms"
      : "transform 1100ms cubic-bezier(0.22,0.7,0.2,1), opacity 300ms 0ms";

  return (
    <section aria-label="Le menu en livre" className="w-full">
      <div className="mx-auto w-full max-w-[1180px] px-4 md:px-6">
        <div className="[perspective:2400px]">
          <div className="relative [transform-style:preserve-3d]">
            <AnimatePresence mode="wait" initial={false} custom={sens}>
              <motion.div
                key={`${debut}-${doublePage}`}
                custom={sens}
                variants={{
                  entree: (direction: number) => ({
                    rotateY: reduit ? 0 : direction > 0 ? -10 : 10,
                    opacity: 0,
                  }),
                  centre: { rotateY: 0, opacity: 1 },
                  sortie: (direction: number) => ({
                    rotateY: reduit ? 0 : direction > 0 ? 10 : -10,
                    opacity: 0,
                  }),
                }}
                initial="entree"
                animate="centre"
                exit="sortie"
                transition={{ duration: reduit ? 0 : 0.5, ease: [0.22, 0.7, 0.2, 1] }}
                style={{ transformStyle: "preserve-3d", transformOrigin: "left center" }}
                className="grid grid-cols-1 border border-[#3b2117]/15 bg-[#f6efe8] shadow-[0_35px_80px_-38px_rgba(59,33,23,0.55)] md:grid-cols-2"
              >
                {visibles.map((page, rang) => (
                  <Page key={page.numero} page={page} cote={rang === 0 ? "gauche" : "droite"} />
                ))}

                {/* La pliure : deux filets et une ombre douce, au centre. */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-10 -translate-x-1/2 md:block"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(59,33,23,0) 0%, rgba(59,33,23,0.10) 45%, rgba(59,33,23,0.22) 50%, rgba(59,33,23,0.10) 55%, rgba(59,33,23,0) 100%)",
                  }}
                />
              </motion.div>
            </AnimatePresence>

            {/* LA COUVERTURE — elle pivote autour de sa charnière gauche. */}
            <div
              className={`absolute inset-0 z-20 [transform-style:preserve-3d] ${
                ouvert ? "pointer-events-none opacity-0" : "opacity-100"
              }`}
              style={{
                transformOrigin: "left center",
                transform: ouvert ? "rotateY(-168deg)" : "rotateY(0deg)",
                transition: transitionCouverture,
              }}
            >
              <button
                type="button"
                onClick={() => setOuvert(true)}
                aria-label="Ouvrir le menu"
                aria-expanded={ouvert}
                tabIndex={ouvert ? -1 : 0}
                className="absolute inset-0 h-full w-full cursor-pointer overflow-hidden text-left shadow-[0_35px_80px_-30px_rgba(59,33,23,0.7)] [backface-visibility:hidden]"
              >
                <span className="absolute inset-0 block bg-[linear-gradient(145deg,#4a2b1c_0%,#351d12_45%,#24120b_100%)]" />
                <span
                  aria-hidden="true"
                  className="absolute inset-2.5 block border md:inset-4"
                  style={{ borderColor: "#c9a46a66" }}
                />

                <span className="relative flex h-full flex-col items-center justify-center px-8 py-16 text-center">
                  <Logo className="h-14 md:h-20" />

                  <span className="mt-4 text-[10px] uppercase tracking-[0.42em] text-[#e9d8bd]/80">
                    {LIVRE.couverture.surtitre}
                  </span>

                  <span className="my-8 h-px w-16" style={{ backgroundColor: "#c9a46a66" }} />

                  <span className="font-revolve text-[clamp(2.6rem,6vw,4.6rem)] uppercase leading-none text-[#f6efe8]">
                    {LIVRE.couverture.titre}
                  </span>

                  <span className="mt-5 text-[10px] uppercase tracking-[0.35em] text-[#e9d8bd]/70">
                    {LIVRE.couverture.lieu}
                  </span>

                  <span
                    className="mt-12 inline-flex items-center gap-3 border px-5 py-3 text-[10px] uppercase tracking-[0.26em] text-[#f6efe8]"
                    style={{ borderColor: "#e9d8bd66" }}
                  >
                    <BookOpen className="h-4 w-4" />
                    {LIVRE.couverture.invitation}
                  </span>
                </span>
              </button>

              {/* Le dos de la couverture, visible pendant le mouvement. */}
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center [backface-visibility:hidden]"
                style={{ backgroundColor: "#efe4d5", transform: "rotateY(180deg)" }}
              >
                <span className="text-[10px] uppercase tracking-[0.32em]" style={{ color: `${BRUN}80` }}>
                  NUBI — La carte
                </span>
              </div>
            </div>
          </div>
        </div>

        {ouvert ? (
          <div className="mt-7 flex flex-col items-center gap-5">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={precedent}
                disabled={tour <= 0}
                aria-label="Page précédente"
                className="grid h-11 w-11 place-items-center border border-[#3b2117]/20 text-[#3b2117] transition-colors hover:border-[#8f5530] hover:text-[#8f5530] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <span className="min-w-[180px] text-center text-[10px] uppercase tracking-[0.26em] text-encre/55">
                {doublePage
                  ? `Pages ${debut + 1}–${Math.min(debut + 2, total)} / ${total}`
                  : `Page ${debut + 1} / ${total}`}
              </span>

              <button
                type="button"
                onClick={suivant}
                disabled={tour >= tours - 1}
                aria-label="Page suivante"
                className="grid h-11 w-11 place-items-center border border-[#3b2117]/20 text-[#3b2117] transition-colors hover:border-[#8f5530] hover:text-[#8f5530] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOuvert(false)}
              className="text-[10px] uppercase tracking-[0.26em] text-encre/45 underline-offset-4 transition-colors hover:text-[#8f5530] hover:underline"
            >
              Fermer le livre
            </button>
          </div>
        ) : (
          <p className="mt-6 text-center text-[10px] uppercase tracking-[0.26em] text-encre/45">
            Cliquez sur la couverture pour ouvrir le menu
          </p>
        )}
      </div>
    </section>
  );
}
