"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { MenuItem } from "@/lib/nubi/menu";
import { FULL_MENU_URL } from "@/lib/nubi/brand";
import { Cta } from "./nubi-ui";

/* =========================================================
   LA CARTE EN LISTE — 2026-11-10, « pour la carte, fais un truc de ce
   style » (deux captures d'une carte en ligne : un grand titre numéroté sur
   un filet, une grande photo d'un côté, la liste des plats de l'autre, une
   vignette devant chaque nom).

   Ce que le NUBI garde de la maison, pas de la capture :
   · des angles droits, le marron et le café, aucune plaque noire ;
   · PAS DE PRIX — la carte complète est remise en salle (loi de `/carte`).
     La famille du plat (« Braisés », « Spritz ») tient la place du prix ;
   · pas de panier : la porte d'un plat est « Voir », vers sa fiche ;
   · la grande photo n'est pas figée : elle prend celle du plat survolé (ou
     touché), c'est ce qui donne un sens à la grande image.
   La photo passe à droite d'une bande à l'autre (`inverse`).
========================================================= */

const PAS = 6;

export function CarteListe({
  items,
  nom,
  inverse = false,
}: {
  items: MenuItem[];
  /* Le pluriel de ce que la section montre : « plats », « cocktails ». */
  nom: string;
  inverse?: boolean;
}) {
  const [famille, setFamille] = useState<string | null>(null);
  const [visibles, setVisibles] = useState(PAS);
  const [actif, setActif] = useState(0);

  const familles = useMemo(() => {
    const vues = new Set<string>();
    for (const item of items) {
      const cle = item.categoryLabel || item.category;
      if (cle) vues.add(cle);
    }
    return [...vues];
  }, [items]);

  const filtres = famille
    ? items.filter((item) => (item.categoryLabel || item.category) === famille)
    : items;
  const montres = filtres.slice(0, visibles);
  const restants = filtres.length - montres.length;
  const grande = montres[Math.min(actif, montres.length - 1)];

  function choisit(cle: string | null) {
    setFamille(cle);
    setVisibles(PAS);
    setActif(0);
  }

  return (
    <div>
      {familles.length > 1 && (
        <div className="mb-10 flex flex-wrap gap-3" role="group" aria-label={`Filtrer les ${nom}`}>
          {[null, ...familles].map((cle) => {
            const on = famille === cle;
            return (
              <button
                key={cle ?? "tout"}
                type="button"
                aria-pressed={on}
                onClick={() => choisit(cle)}
                className={`border px-4 py-2 text-[13px] uppercase tracking-[0.2em] transition-colors duration-300 ${
                  on
                    ? "border-or bg-or text-blanc"
                    : "border-black/10 text-encre/70 hover:border-black/25 hover:text-encre"
                }`}
              >
                {cle ?? "Tout"}
              </button>
            );
          })}
        </div>
      )}

      <div
        className={`grid items-start gap-10 lg:gap-16 ${
          inverse ? "lg:grid-cols-[7fr_5fr]" : "lg:grid-cols-[5fr_7fr]"
        }`}
      >
        {/* LA GRANDE PHOTO */}
        <div className={`lg:sticky lg:top-28 ${inverse ? "lg:order-last" : ""}`}>
          <div className="relative aspect-[4/3] overflow-hidden bg-noir-profond lg:aspect-[4/5]">
            {montres.map((item, index) => (
              <img
                key={item.slug}
                src={item.image}
                alt={index === actif ? item.name : ""}
                loading="lazy"
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                  index === actif ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
            {grande && (
              <span className="absolute bottom-5 left-5 bg-white px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-encre">
                {grande.categoryLabel || grande.category}
              </span>
            )}
          </div>
        </div>

        {/* LA LISTE */}
        <div>
          <ol className="border-t border-encre/15">
            {montres.map((item, index) => (
              <li
                key={item.slug}
                onMouseEnter={() => setActif(index)}
                onFocus={() => setActif(index)}
                onTouchStart={() => setActif(index)}
                className={`grid grid-cols-[72px_1fr] items-start gap-4 border-b border-encre/15 py-6 transition-colors sm:grid-cols-[96px_1fr_auto] sm:gap-6 ${
                  index === actif ? "bg-[#f6efe8]/60" : ""
                }`}
              >
                <Link
                  href={`/carte/${item.sectionSlug}/${item.slug}`}
                  className="relative block aspect-square overflow-hidden bg-noir-profond"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <img src={item.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                </Link>

                <div className="min-w-0">
                  <Link
                    href={`/carte/${item.sectionSlug}/${item.slug}`}
                    className="block text-xl font-medium leading-tight text-encre transition-colors hover:text-or"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-2 line-clamp-2 text-encre/60">{item.description}</p>
                  <Link
                    href={`/carte/${item.sectionSlug}/${item.slug}`}
                    className="nubi-bouton nubi-bouton-fruste mt-4 inline-flex items-center gap-2 px-5 py-2 text-[11px] font-medium uppercase tracking-[0.2em]"
                  >
                    Voir
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <span className="col-start-2 text-[11px] uppercase tracking-[0.22em] text-encre/45 sm:col-start-3 sm:row-start-1 sm:text-right">
                  {item.categoryLabel || item.category}
                </span>
              </li>
            ))}
          </ol>

          <p className="mt-5 text-[11px] uppercase tracking-[0.22em] text-encre/45">
            Tous les prix sont dans le menu complet
          </p>

          <div className="mt-8 flex flex-wrap items-stretch gap-3 sm:gap-4">
            {restants > 0 && (
              <button
                type="button"
                onClick={() => setVisibles((n) => n + PAS)}
                className="nubi-bouton nubi-bouton-fruste group flex items-center justify-center gap-3 whitespace-nowrap px-6 py-3.5 text-[13px] uppercase tracking-[0.2em]"
              >
                Voir plus de {nom}
                <span className="opacity-70">({restants})</span>
                <ArrowRight size={15} strokeWidth={1.4} className="transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            )}
            <Cta href={FULL_MENU_URL} variant="pleine" className="whitespace-nowrap">
              Voir le menu complet
            </Cta>
          </div>
        </div>
      </div>
    </div>
  );
}
