"use client";

import { useMemo, useState } from "react";
import { MENU_COMPLET, type PlatDuMenu } from "@/lib/nubi/menu-archive";
import { LigneMenu } from "../components/menu-ligne";
import { CREDITS_PHOTOS } from "@/lib/nubi/menu-photos-libres";

/* =========================================================
   LE MENU COMPLET — 2026-11-13
   « Le menu, on va le refaire comme ça » (une liste en deux colonnes : un
   grand titre, des filtres en pastilles, une vignette ronde devant chaque
   plat, le nom et sa description, un pointillé, un point, le prix). Les
   données sont celles de la carte papier (`menu-archive.ts`), les photos
   viennent de `public/images` (`menu-photos.ts`).

   Les couleurs sont celles du jour de la maison : le marron en plein pour
   la pastille active, en filet pour les autres.
========================================================= */

const BRUN = "#8f5530";

type Famille = "food" | "drinks";
type Rubrique = {
  cle: string;
  famille: Famille;
  titre: string;
  sous?: string;
  items: PlatDuMenu[];
  note?: string;
};

/* Les groupes de la carte, à plat — dans l'ordre du menu : le food puis les
   drinks. Deux groupes de même titre (les spiritueux, les vins, qui tiennent
   sur deux feuilles) restent séparés, mais portent la même pastille. */
const RUBRIQUES: Rubrique[] = MENU_COMPLET.flatMap((rubrique) =>
  rubrique.feuilles.flatMap((feuille) =>
    feuille.groupes.map((groupe, index) => ({
      cle: `${feuille.id}-${index}`,
      famille: rubrique.id as Famille,
      titre: groupe.titre,
      sous: groupe.sous ?? feuille.entete,
      items: groupe.items,
      note: groupe.note,
    })),
  ),
);

/* Les pastilles : un titre unique par groupe, dans l'ordre. */
function pastillesDe(famille: Famille | null): string[] {
  const vues: string[] = [];
  for (const r of RUBRIQUES) {
    if (famille && r.famille !== famille) continue;
    if (!vues.includes(r.titre)) vues.push(r.titre);
  }
  return vues;
}

export default function MenuPage() {
  const [famille, setFamille] = useState<Famille | null>(null);
  const [pastille, setPastille] = useState<string | null>(null);

  const pastilles = useMemo(() => pastillesDe(famille), [famille]);

  const visibles = RUBRIQUES.filter(
    (r) => (!famille || r.famille === famille) && (!pastille || r.titre === pastille),
  );

  function choisitFamille(f: Famille | null) {
    setFamille(f);
    setPastille(null);
  }

  const pilule = (actif: boolean) =>
    `rounded-full border px-5 py-2.5 text-[13px] font-medium transition-colors duration-300 ${
      actif
        ? "border-[#6b3f27] bg-[#6b3f27] text-white"
        : "border-[#8f5530]/45 text-[#6b3f27] hover:border-[#6b3f27] hover:bg-[#6b3f27]/5"
    }`;

  return (
    <main className="nubi-jour min-h-screen bg-white text-encre">
      <div className="mx-auto w-full max-w-[1400px] px-6 pb-24 pt-[152px] md:px-12 md:pb-32 md:pt-[184px]">
        {/* L'EN-TÊTE : le titre à gauche, les filtres à droite */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="max-w-md">
            <h1 className="font-revolve uppercase leading-[0.95] text-encre">Notre menu</h1>
            <p className="mt-4 text-encre/60">
              La carte du NUBI en entier : la cuisine, les cocktails, les vins et les spiritueux. Prix en
              FCFA.
            </p>
          </div>

          <div className="flex flex-wrap gap-3" role="group" aria-label="Filtrer le menu">
            <button type="button" aria-pressed={famille === null} onClick={() => choisitFamille(null)} className={pilule(famille === null)}>
              Tout
            </button>
            <button type="button" aria-pressed={famille === "food"} onClick={() => choisitFamille("food")} className={pilule(famille === "food")}>
              Food
            </button>
            <button type="button" aria-pressed={famille === "drinks"} onClick={() => choisitFamille("drinks")} className={pilule(famille === "drinks")}>
              Drinks
            </button>
          </div>
        </div>

        {/* LES CATÉGORIES, une fois Food ou Drinks choisi */}
        {famille ? (
          <div className="mt-6 flex flex-wrap gap-2.5" role="group" aria-label="Catégories">
            {pastilles.map((titre) => (
              <button
                key={titre}
                type="button"
                aria-pressed={pastille === titre}
                onClick={() => setPastille(pastille === titre ? null : titre)}
                className={`${pilule(pastille === titre)} !px-4 !py-2 !text-[12px]`}
              >
                {titre}
              </button>
            ))}
          </div>
        ) : null}

        {/* LES LISTES */}
        <div className="mt-14 flex flex-col gap-14">
          {visibles.map((rubrique) => (
            <section key={rubrique.cle} aria-label={rubrique.titre}>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-encre/15 pb-3">
                <h2 className="font-revolve text-2xl uppercase leading-none" style={{ color: BRUN }}>
                  {rubrique.titre}
                </h2>
                {rubrique.sous ? (
                  <span className="text-[12px] italic text-encre/50">{rubrique.sous}</span>
                ) : null}
              </div>

              <ul className="mt-2 gap-x-16 md:columns-2 xl:gap-x-24">
                {rubrique.items.map((plat, index) => (
                  <LigneMenu key={`${plat.nom}-${index}`} plat={plat} />
                ))}
              </ul>

              {rubrique.note ? (
                <p className="mt-3 text-[12.5px] italic leading-relaxed text-encre/55">{rubrique.note}</p>
              ) : null}
            </section>
          ))}
        </div>

        {/* Les photos libres de droits (Wikimedia Commons) : la licence CC BY
            et CC BY-SA demande de nommer l'auteur. */}
        <details className="mt-20 text-[12px] leading-relaxed text-encre/50">
          <summary className="cursor-pointer uppercase tracking-[0.2em]">Crédits photos</summary>
          <ul className="mt-4 grid gap-x-10 gap-y-1 md:grid-cols-2">
            {CREDITS_PHOTOS.map((credit) => (
              <li key={credit.fichier}>
                <a href={credit.url} target="_blank" rel="noopener noreferrer" className="underline decoration-encre/20 underline-offset-2 hover:text-encre">
                  {credit.titre}
                </a>
                {" — "}
                {credit.auteur || "auteur non renseigné"} · {credit.licence}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </main>
  );
}
