"use client";

import { useMemo, useState } from "react";

import type { MenuItem } from "@/lib/nubi/menu";
import { FULL_MENU_URL } from "@/lib/nubi/brand";
import { CarteCards } from "./carte-cards";
import { Cta } from "./nubi-ui";

/* =========================================================
   LA SÉLECTION PROGRESSIVE — les plats et les cocktails d'une section

   Plutôt que d'envoyer le visiteur ailleurs, la section s'allonge sur
   place : quatre cartes d'abord, puis quatre de plus à chaque appui, comme
   « Voir plus d'événements » sur `/blog`. Au-dessus, des filtres par
   famille — la façon dont se lisent la plupart des cartes de restaurant en
   ligne : on choisit « Braisés » ou « Spritz », la grille se resserre. En
   bas, toujours la même porte : la carte complète.
========================================================= */

const PAS = 4;

export function SelectionProgressive({
  items,
  nom,
  avecFiltres = true,
  deuxSurMobile = false,
}: {
  items: MenuItem[];
  /* Le pluriel de ce que la section montre : « plats », « cocktails ». */
  nom: string;
  /* `false` : pas de filtres par famille (2026-11-13, « retire les filtres »). */
  avecFiltres?: boolean;
  /* Sur mobile, deux cartes seulement tant qu'on n'a pas demandé la suite. */
  deuxSurMobile?: boolean;
}) {
  const [famille, setFamille] = useState<string | null>(null);
  const [visibles, setVisibles] = useState(PAS);

  const familles = useMemo(() => {
    const vues = new Map<string, string>();
    for (const item of items) {
      const cle = item.categoryLabel || item.category;
      if (cle && !vues.has(cle)) vues.set(cle, cle);
    }
    return [...vues.entries()];
  }, [items]);

  const filtres = famille
    ? items.filter((item) => (item.categoryLabel || item.category) === famille)
    : items;
  const montres = filtres.slice(0, visibles);

  function choisit(cle: string | null) {
    setFamille(cle);
    setVisibles(PAS);
  }

  return (
    <div>
      {avecFiltres && familles.length > 1 && (
        <div className="mb-10 flex flex-wrap gap-3" role="group" aria-label={`Filtrer les ${nom}`}>
          {[[null, "Tout"] as const, ...familles].map(([cle, libelle]) => {
            const actif = famille === cle;

            return (
              <button
                key={cle ?? "tout"}
                type="button"
                aria-pressed={actif}
                onClick={() => choisit(cle)}
                className={`border px-4 py-2 text-[13px] uppercase tracking-[0.2em] transition-colors duration-300 ${
                  actif
                    ? "border-or bg-or text-blanc"
                    : "border-black/10 text-encre/70 hover:border-black/25 hover:text-encre"
                }`}
              >
                {libelle}
              </button>
            );
          })}
        </div>
      )}

      <div
        className={
          deuxSurMobile && visibles <= PAS
            ? "max-sm:[&_article:nth-child(n+3)]:hidden"
            : undefined
        }
      >
        <CarteCards items={montres} />
      </div>

      <div className="mt-12 flex flex-row flex-nowrap items-stretch justify-center gap-3 sm:gap-4">
        <Cta href={FULL_MENU_URL} variant="pleine" className="whitespace-nowrap">
          Voir toute la carte
        </Cta>
      </div>
    </div>
  );
}
