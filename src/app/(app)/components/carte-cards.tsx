"use client";

import { motion } from "motion/react";

import type { MenuItem } from "@/lib/nubi/menu";

/* =========================================================
   LES CARTES DE LA CARTE — un seul dessin pour deux pages.

   ORDRE DU 2026-10-30 — « aligne les plats et cocktails de la carte sur
   la page "Les terrasses" et la page "La carte" ». Le gabarit était écrit
   deux fois : quatre cartes sur `/carte`, trois sur `/terrasse`, avec deux
   pas de décalage différents (`lg` d'un côté, `md` de l'autre). Il vit
   désormais ici, une fois. Les deux pages rendent la même grille, le même
   cadre bordé, la même pastille, le même titre posé sur la photographie
   et le même pied de carte.

   ORDRE DU 2026-10-30 (suite) — « certains sont un peu plus haut d'autres
   un peu plus bas. Je veux qu'ils soient tous sur la même ligne tout
   simplement ». Le décalage en quinconce est retiré : les quatre cartes
   d'une bande partagent la même ligne de départ. Seul le survol les
   décolle encore, et il les redépose au même endroit.

   La palette reste une donnée de page : `/carte` garde le noir, le bleu de
   piste et l'argent ; la terrasse garde son or et sa mer. C'est la seule
   différence autorisée, parce qu'elle dit le lieu, pas le gabarit.
========================================================= */

export type PastilleDeCarte = { bg: string; fg: string };

const PALETTE_DE_LA_MAISON: readonly PastilleDeCarte[] = [
  { bg: "#6b3f27", fg: "#ffffff" },
  { bg: "#4e302b", fg: "#ffffff" },
  { bg: "#d9c2ad", fg: "#2b1a12" },
];

export function CarteCards({
  items,
  palette = PALETTE_DE_LA_MAISON,
}: {
  items: MenuItem[];
  palette?: readonly PastilleDeCarte[];
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item, index) => {
        const pastille = palette[index % palette.length];

        return (
          <motion.article
            key={`${item.sectionSlug}-${item.slug}`}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: (index % 4) * 0.08 }}
            whileHover={{
              y: -12,
              rotate: index % 2 === 1 ? -1 : 1,
            }}
            className="group relative overflow-hidden border border-encre/10 transition-all duration-500 hover:border-encre hover:shadow-[0_22px_46px_-28px_rgba(10,10,11,0.45)]"
          >
            {/* La carte n'est plus une porte : ordre du 2026-10-30, « retire
                les liens sur les plats ». Le plat se lit, il ne s'ouvre pas. */}
            <div className="relative aspect-[0.9] overflow-hidden">
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
              />

              {/* La nappe ne couvre que le bas du cadre : elle tient le titre
                  et laisse le plat à sa valeur vraie sur les deux tiers
                  hauts. L'écriture reste blanche — elle est posée sur la
                  photographie, pas sur la page. */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-noir/55 via-transparent to-transparent p-5 pt-14">
                <h3 className="font-revolve text-3xl leading-none tracking-[-0.02em] text-blanc md:text-4xl">
                  {item.name}
                </h3>
              </div>

              <div
                className="absolute left-5 top-5 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em]"
                style={{
                  backgroundColor: pastille.bg,
                  color: pastille.fg,
                }}
              >
                0{index + 1}
              </div>
            </div>

            <div className="p-6">
              <p className="min-h-[75px] text-sm leading-7 text-encre/60">
                {item.description}
              </p>

              <div className="mt-6 border-t border-encre/10 pt-5">
                <span className="text-sm text-encre">
                  {item.categoryLabel}
                </span>
              </div>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
