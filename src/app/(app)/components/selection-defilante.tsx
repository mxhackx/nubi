"use client";

import {
  formatPrixDuMenu,
  type GroupeDuMenu,
} from "@/lib/nubi/menu-archive";

/* =========================================================
   LA SÉLECTION QUI DÉFILE — 2026-11-12

   ORDRE DU 2026-11-11 — « une photo de plat puis une section avec les
   textes et informations d'une partie du menu ». Puis, le 2026-11-12 :
   « retire les liens sur les plats de la carte ».

   Chaque section avance seule, comme la galerie de l'accueil, et alterne
   deux tuiles : la photographie d'un plat (ou d'un verre), puis la page
   de carte d'une PARTIE du menu — Tapas, Salades, Grillades, Pizzas,
   Cocktails signatures… La page ne décrit plus la photo qui la précède :
   elle porte sa propre famille, ses plats, leurs prix et les mots de la
   maison, comme la carte imprimée.

   Aucune tuile n'est un lien : ni la photo, ni la page. La carte se lit,
   elle ne s'ouvre pas sur une fiche.

   La suite est écrite deux fois : elle glisse d'exactement 50 %, sans
   coupure. Elle se met en pause au survol et au focus, et le mouvement
   réduit la laisse en défilement manuel.
========================================================= */

const TUILE = "h-[700px] sm:h-[710px] md:h-[720px]";
const PHOTO = "w-[300px] sm:w-[380px] md:w-[460px]";
const PAGE = "w-[340px] sm:w-[440px] md:w-[540px]";

export type PartieDuMenu = GroupeDuMenu & {
  id: string;
  photo: string;
  alt: string;
};

function Photo({ partie }: { partie: PartieDuMenu }) {
  return (
    <div className={`relative block ${PHOTO} ${TUILE} shrink-0 overflow-hidden bg-noir-profond`}>
      <img
        src={partie.photo}
        alt={partie.alt}
        loading="lazy"
        className="h-full w-full object-cover"
      />
    </div>
  );
}

function PageDeCarte({ partie }: { partie: PartieDuMenu }) {
  /* Les parties longues (huit pizzas) resserrent leurs lignes pour que la
     page garde sa hauteur de papier et son pied. */
  const dense = partie.items.length > 6;

  return (
    <article
      className={`flex ${PAGE} ${TUILE} shrink-0 flex-col border-l border-[#3b2117]/10 bg-[#f6efe8] px-6 py-6 sm:px-8 sm:py-7 md:px-9 md:py-8`}
    >
      <div className="flex items-center justify-between gap-4">
        <span className="font-revolve text-sm uppercase tracking-[0.08em] text-[#3b2117]">
          NUBI
        </span>
        <span className="text-[9px] uppercase tracking-[0.28em] text-[#8f5530]/70">
          La carte
        </span>
      </div>

      <header className="mt-5 border-b border-[#3b2117]/15 pb-3 md:mt-7 md:pb-5">
        <h3 className="font-revolve text-[clamp(1.4rem,2vw,1.9rem)] uppercase leading-none text-[#3b2117]">
          {partie.titre}
        </h3>

        {partie.sous ? (
          <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-[#8f5530]">
            {partie.sous}
          </p>
        ) : null}
      </header>

      <ul className="mt-1 divide-y divide-[#3b2117]/10">
        {partie.items.map((item, rang) => {
          const prix = formatPrixDuMenu(item);

          return (
            <li
              key={`${item.nom}-${rang}`}
              className={dense ? "py-1.5" : "py-2 md:py-2.5"}
            >
              <div className="flex items-baseline gap-3">
                <span className="text-[13px] leading-4 text-[#3b2117] md:text-[14px]">
                  {item.nom}
                </span>

                <span aria-hidden="true" className="min-w-3 flex-1 border-b border-dotted border-[#8f5530]/35" />

                {prix ? (
                  <span className="whitespace-nowrap text-right text-[11px] tabular-nums text-[#8f5530] md:text-[12px]">
                    {prix}
                  </span>
                ) : null}
              </div>

              {item.desc ? (
                <p className="mt-0.5 line-clamp-2 max-w-[52ch] text-[10px] leading-[1.45] text-encre/55 md:text-[11px]">
                  {item.desc}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>

      <div className="mt-auto pt-5">
        {partie.note ? (
          <p className="text-[9px] leading-4 text-[#8f5530]/80 md:text-[10px]">
            {partie.note}
          </p>
        ) : null}

        <div className="mt-4 flex items-end justify-between gap-4 border-t border-[#3b2117]/15 pt-3">
          <span className="text-[9px] uppercase tracking-[0.24em] text-[#8f5530]/70">
            Bar &amp; Restaurant
          </span>
          <span className="text-[9px] uppercase tracking-[0.2em] text-[#3b2117]/40">
            Cotonou
          </span>
        </div>
      </div>
    </article>
  );
}

export function SelectionDefilante({
  id,
  parties,
  eyebrow,
  titre,
  accent,
  intro,
  duree,
}: {
  id?: string;
  parties: PartieDuMenu[];
  eyebrow: string;
  titre: string;
  accent: string;
  intro: string;
  duree?: string;
}) {
  if (parties.length === 0) return null;

  const course = duree ?? `${Math.max(64, parties.length * 12)}s`;

  return (
    <section id={id} className="scroll-mt-24 py-20 md:py-28">
      <header className="mx-auto w-full max-w-[1400px] px-6 md:px-12">
        <p className="text-[13px] uppercase tracking-[0.3em] text-or">{eyebrow}</p>

        <div className="mt-4 grid gap-6 md:grid-cols-12 md:items-end">
          <h2 className="font-revolve uppercase leading-[0.95] text-encre md:col-span-7">
            {titre} <span className="block text-or">{accent}</span>
          </h2>

          <p className="max-w-md border-l-2 border-or pl-5 text-[15px] leading-7 text-encre/70 md:col-span-5 md:justify-self-end md:text-base">
            {intro}
          </p>
        </div>
      </header>

      <div className="nubi-defile-zone mt-10 overflow-x-auto md:mt-14 md:overflow-hidden">
        <ul className="nubi-defile flex w-max" style={{ animationDuration: course }}>
          {[...parties, ...parties].map((partie, rang) => {
            const cache = rang >= parties.length;

            return (
              <li
                key={`${partie.id}-${rang}`}
                aria-hidden={cache || undefined}
                className="flex shrink-0"
              >
                <Photo partie={partie} />
                <PageDeCarte partie={partie} />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
