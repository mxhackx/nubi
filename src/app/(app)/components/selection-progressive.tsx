"use client";

import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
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
}: {
  items: MenuItem[];
  /* Le pluriel de ce que la section montre : « plats », « cocktails ». */
  nom: string;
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
  const restants = filtres.length - montres.length;

  function choisit(cle: string | null) {
    setFamille(cle);
    setVisibles(PAS);
  }

  return (
    <div>
      {familles.length > 1 && (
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

      <CarteCards items={montres} />

      <div className="mt-12 flex flex-row flex-nowrap items-stretch justify-center gap-3 sm:gap-4">
        {restants > 0 && (
          <button
            type="button"
            onClick={() => setVisibles((n) => n + PAS)}
            className="nubi-bouton nubi-bouton-fruste group flex items-center justify-center gap-2 whitespace-nowrap px-4 py-3.5 text-[13px] uppercase tracking-[0.15em] sm:gap-4 sm:px-7 sm:tracking-[0.2em]"
          >
            <span>
              Voir plus<span className="hidden sm:inline">&nbsp;de {nom}</span>
            </span>
            <span className="opacity-70">({restants})</span>
            <ArrowRight
              size={15}
              strokeWidth={1.4}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </button>
        )}

        <Cta href={FULL_MENU_URL} variant="pleine" newTab className="whitespace-nowrap max-sm:!px-4 max-sm:!tracking-[0.15em]">
          <span className="sm:hidden">Toute la carte</span>
          <span className="hidden sm:inline">Voir toute la carte</span>
        </Cta>
      </div>
    </div>
  );
}
