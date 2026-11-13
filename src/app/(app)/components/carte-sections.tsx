"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { GroupeDuMenu } from "@/lib/nubi/menu-archive";
import { LigneMenu } from "./menu-ligne";

/* =========================================================
   LA CARTE EN SECTIONS — 2026-11-13

   « Retire le menu style livre, retire le défilement : une grosse image de
   la section de plats à gauche, puis la liste des plats avec prix et images
   à droite ; une autre section avec l'image à droite et la liste à gauche,
   sans oublier les titres et les filtres rapides. »

   Chaque section prend une photo, un titre, et la liste de ses plats (une
   vignette ronde, le nom, la description, le prix). Les sections alternent :
   la photo à gauche, puis à droite. Les pastilles du haut filtrent les
   sections ; la photo reste fixée à l'écran pendant qu'on lit la liste.
========================================================= */

export type SectionDeCarte = GroupeDuMenu & {
  id: string;
  famille: "food" | "drinks";
  photo: string;
  alt: string;
};

const BRUN = "#8f5530";

/* « Grillades · Terre » se lit « Grillades » : la carte papier distingue Terre et
   Mer, la page n'en montre qu'une. */
const titreAffiche = (titre: string) => titre.replace(/\s·\s(Terre|Mer)$/, "");

/* Une section n'en montre que quatre : le reste se lit dans le menu complet. */
const PAR_SECTION = 4;

export function CarteSections({ sections }: { sections: SectionDeCarte[] }) {
  const [filtre, setFiltre] = useState<string | null>(null);

  const visibles = filtre ? sections.filter((s) => s.id === filtre) : sections;

  const pilule = (actif: boolean) =>
    `rounded-full border px-4 py-2 text-[13px] font-medium transition-colors duration-300 ${
      actif
        ? "border-[#6b3f27] bg-[#6b3f27] text-white"
        : "border-[#8f5530]/45 text-[#6b3f27] hover:border-[#6b3f27] hover:bg-[#6b3f27]/5"
    }`;

  return (
    <div className="mx-auto w-full max-w-[1400px] px-6 pb-24 pt-16 md:px-12 md:pb-32 md:pt-24">
      {/* L'EN-TÊTE : le titre, puis les filtres rapides */}
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div className="max-w-md">
          <h2 className="font-revolve uppercase leading-[0.95] text-encre">La carte</h2>
          <p className="mt-4 text-encre/60">
            Les plats et les cocktails du NUBI, section par section, avec leurs prix en FCFA.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2.5" role="group" aria-label="Filtrer la carte">
        <button type="button" aria-pressed={filtre === null} onClick={() => setFiltre(null)} className={pilule(filtre === null)}>
          Tout
        </button>
        {sections.map((section) => (
          <button
            key={section.id}
            type="button"
            aria-pressed={filtre === section.id}
            onClick={() => setFiltre(filtre === section.id ? null : section.id)}
            className={pilule(filtre === section.id)}
          >
            {titreAffiche(section.titre)}
          </button>
        ))}
      </div>

      {/* LES SECTIONS, la photo à gauche puis à droite */}
      <div className="mt-20 flex flex-col gap-28 md:gap-40">
        {visibles.map((section, index) => {
          const inverse = index % 2 === 1;
          return (
            <section
              id={section.id}
              key={section.id}
              aria-label={titreAffiche(section.titre)}
              className="grid scroll-mt-28 items-start gap-10 lg:grid-cols-2 lg:gap-16"
            >
              {/* LA GRANDE PHOTO */}
              <div className={`lg:sticky lg:top-28 ${inverse ? "lg:order-last" : ""}`}>
                <div className="relative aspect-[4/3] overflow-hidden bg-noir-profond lg:aspect-square">
                  <img src={section.photo} alt={section.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                </div>
              </div>

              {/* LE TITRE ET LA LISTE */}
              <div>
                <h3 className="font-revolve uppercase leading-[1.05] text-encre">{titreAffiche(section.titre)}</h3>
                {section.sous ? <p className="mt-2 text-[13px] italic text-encre/55">{section.sous}</p> : null}

                <ul className="mt-6 border-t border-encre/15">
                  {section.items.slice(0, PAR_SECTION).map((plat, i) => (
                    <LigneMenu key={`${plat.nom}-${i}`} plat={plat} />
                  ))}
                </ul>

                {section.items.length > PAR_SECTION ? (
                  <p className="mt-3 text-[11px] uppercase tracking-[0.22em] text-encre/45">
                    {PAR_SECTION} sur {section.items.length} {titreAffiche(section.titre).toLowerCase()}
                  </p>
                ) : null}

                <div className="mt-8 flex justify-center">
                  <Link
                    href="/menu"
                    className="group inline-flex items-center justify-center gap-3 bg-[#6b3f27] px-8 py-4 text-[12px] font-medium uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#8f5530]"
                  >
                    Voir tout le menu
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-28 flex flex-col items-center gap-8 text-center">
        <p className="max-w-md text-encre/70">
          Les vins, les spiritueux, les softs et le reste de la carte se lisent dans le menu complet.
        </p>
        <Link
          href="/menu"
          className="group inline-flex items-center justify-center gap-3 bg-[#6b3f27] px-10 py-4 text-[12px] font-medium uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#8f5530]"
        >
          Voir tout le menu
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
        <div className="flex flex-wrap items-center justify-center gap-6">
          <Link
            href="/book"
            className="group inline-flex items-center gap-3 text-[13px] font-medium uppercase tracking-[0.2em] text-[#6b3f27]"
          >
            Réserver une table
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
