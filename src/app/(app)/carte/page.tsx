"use client";

import Link from "next/link";

import {
  Cta,
  Display,
  Eyebrow,
  PageHero,
  SectionHeading,
  UnderlineLink,
} from "../components/nubi-ui";
import { CarteCards } from "../components/carte-cards";
import { FULL_MENU_URL } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { type MenuSection } from "@/lib/nubi/menu";
import { findSectionIn, useCarte } from "./use-carte";

/* =========================================================
   LA CARTE

   ORDRE DU 2026-10-30 — « pour la carte tu fais le design de la carte
   sur la page boîte […] et je parlais dans la terrasse : pour la carte
   tu fais le design de la carte sur la page boîte ».

   La page garde donc la grammaire de `/club` — les cartes bordées,
   décalées en quinconce, avec leur chiffre en pastille et leur titre
   posé sur la photographie, et une ouverture à trois repères — mais
   elle reste sur le BLANC de la marque : le fond ne passe pas à la
   nuit. Seules les bandes changent de dessin.

   ORDRE DU 2026-10-30 — « ce truc-là crée une section à part, ce sera
   la première section de la page la carte : La table ». Le manifeste
   « À PARTAGER, SANS COMPTER. » et ses trois repères ne vivent plus
   dans la bande des plats : il ouvre la page seul, détaché par un
   filet, et la cuisine commence ensuite. Aucun fond ni halo gris ne
   subsiste : les cartes et les pastilles sont des filets posés sur le
   blanc.

   Les surtitres et les accents de titre sont en noir pur : la portée
   `nubi-accent-noir` retire le violet des étiquettes et des mots
   levés, sans toucher aux surfaces ni au fronton, qui garde sa
   photographie de nuit et son écriture claire.

   TROIS LOIS TENUES
   · la photographie d'un plat n'est jamais noyée : la nappe ne tient
     que le bloc d'écriture ;
   · les prix ne sont pas publiés en ligne, la carte complète est
     remise en salle ;
   · chaque porte nomme sa destination — la sélection de plats, la
     sélection de cocktails, la carte entière.
========================================================= */

/* Une bande ne montre que cette partie de la section ; la suite des
   références se lit sur le site du bar. */
const SELECTION_LIMIT = 4;

/* Les trois repères de la première bande, comme les trois pastilles
   de `/club` : un mot, un numéro, une couleur. Le violet cède la
   place au noir, au bleu de piste et à l'argent. */
const pills = [
  { number: "01", label: "CUISINE", color: "#0a0a0b" },
  { number: "02", label: "COCKTAILS", color: "#1b4a5c" },
  { number: "03", label: "PARTAGE", color: "#4a5661" },
];

/* Ce qui dépasse la sélection vit sur le site du bar. Le lien se parcourt
   dans l'onglet actuel : le visiteur revient en arrière pour retrouver la
   bande qu'il lisait, au lieu de voir la carte s'ouvrir à côté. */
function FullMenuLink({ section }: { section: MenuSection | undefined }) {
  if (!section || section.items.length <= SELECTION_LIMIT) return null;

  return (
    <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
      <p className="hidden text-[10px] uppercase tracking-[0.25em] text-encre/60 sm:block">
        {section.items.length} références sur la carte du bar
      </p>

      <UnderlineLink href={FULL_MENU_URL}>Voir toute la carte</UnderlineLink>
    </div>
  );
}

/* Les trois pastilles du manifeste, dessinées comme celles de
   « BIEN PLUS QU'UNE NUIT. » : un grand numéro en filigrane, le mot
   au premier plan. Sur le blanc, la pastille est un simple filet. */
function Reperes() {
  return (
    <div className="mt-12 grid gap-4 md:grid-cols-3">
      {pills.map((pill) => (
        <div
          key={pill.number}
          className="relative overflow-hidden border border-encre/10 p-6 transition-all duration-500 hover:border-encre"
        >
          <span
            className="absolute -right-3 -top-6 text-8xl opacity-10"
            style={{ color: pill.color }}
            aria-hidden="true"
          >
            {pill.number}
          </span>

          <span
            className="relative z-10 text-xl font-medium"
            style={{ color: pill.color }}
          >
            {pill.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function CartePage() {
  const sections = useCarte();
  const cocktails = findSectionIn(sections, "cocktails");
  const table = findSectionIn(sections, "la-table");

  return (
    <main className="nubi-jour bg-blanc text-encre">
      {/* Le fronton garde sa photographie de table et son écriture claire :
          il est déjà nuit, il entre dans la page sans couture. Il vit hors
          de la portée `nubi-accent-noir`, qui ne concerne que le corps. */}
      <PageHero
        image={NUBI_IMAGES.tablePartageNuit}
        alt="Deux cocktails et deux fourchettes qui se croisent au-dessus de la table ronde de marbre du NUBI, dans le noir de la salle"
        eyebrow="La carte"
        title="Ce que nous"
        accent="servons."
        cta="Le lieu en images"
        ctaHref="/galerie"
        texte="haut"
      />

      <div className="nubi-accent-noir relative z-10">
        {/* =========================================================
            OUVERTURE — LA TABLE
            Le manifeste ouvre la page, séparé de la liste : le titre à
            gauche, le propos et les trois repères à droite. Aucune
            surface grise — le blanc de la marque tient la bande, et un
            filet la détache de la suite.
        ========================================================= */}

        <section className="relative overflow-hidden border-b border-encre/10 py-28 md:py-40">
          <div className="nubi-shell relative z-10">
            <div className="grid gap-16 md:grid-cols-[0.7fr_1.3fr] md:items-center">
              <div>
                <div className="mb-6 flex items-center gap-4">
                  <span className="h-2 w-2 rounded-full bg-encre" />

                  <Eyebrow tone="or">La table</Eyebrow>
                </div>

                <Display className="text-[clamp(2.1rem,4.6vw,4.1rem)]">
                  À PARTAGER,
                  <br />
                  <span className="text-metal-violet">SANS COMPTER.</span>
                </Display>
              </div>

              <div>
                <p className="max-w-[850px] font-revolve text-3xl leading-[1.05] tracking-[-0.02em] text-ivoire md:text-5xl">
                  Braisés, grillés et fritures : une cuisine{" "}
                  <span className="text-or">généreuse</span>, qui se
                  commande au milieu de la table.
                </p>

                <Reperes />
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            01 — LA CUISINE
            La sélection de la table, dans les cartes de `/club`.
        ========================================================= */}

        <section className="relative overflow-hidden border-b border-encre/10 py-28 md:py-40">
          <div className="nubi-shell relative z-10">
            <div className="mb-20 flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="01 / La cuisine"
                title="LA"
                accent="CUISINE."
                tone="or"
              />

              <div className="max-w-[350px]">
                <p className="text-sm leading-7 text-encre/60">
                  {table?.intro ??
                    "Braisés au feu de bois, grillades, pizzas et fruits de mer : la table se partage au centre."}
                </p>

                {table && (
                  <Cta
                    href={`/carte/${table.slug}`}
                    variant="outline"
                    className="mt-7 lg:whitespace-nowrap"
                  >
                    Toute la table
                  </Cta>
                )}
              </div>
            </div>

            {table && (
              <CarteCards items={table.items.slice(0, SELECTION_LIMIT)} />
            )}

            <FullMenuLink section={table} />
          </div>
        </section>

        {/* =========================================================
            02 — LE BAR
        ========================================================= */}

        <section className="relative overflow-hidden border-b border-encre/10 py-28 md:py-40">
          <div className="nubi-shell relative z-10">
            <div className="mb-20 flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="02 / Le bar"
                title="COCKTAILS"
                accent="SIGNATURES."
                tone="or"
              />

              <div className="max-w-[350px]">
                <p className="text-sm leading-7 text-encre/60">
                  Des recettes pensées comme des ambiances : fruitées,
                  épicées, parfois crémeuses, toujours servies bien froides.
                </p>

                {cocktails && (
                  <Cta
                    href={`/carte/${cocktails.slug}`}
                    variant="outline"
                    className="mt-7 lg:whitespace-nowrap"
                  >
                    Notre sélection de cocktails
                  </Cta>
                )}
              </div>
            </div>

            {cocktails && (
              <CarteCards items={cocktails.items.slice(0, SELECTION_LIMIT)} />
            )}

            <FullMenuLink section={cocktails} />
          </div>
        </section>

        {/* =========================================================
            03 — TOUTES LES RUBRIQUES
        ========================================================= */}

        <section className="relative overflow-hidden py-28 md:py-40">
          <div className="nubi-shell relative z-10">
            <div className="mb-14 flex flex-col justify-between gap-10 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="03 / La carte en entier"
                title="TOUTES"
                accent="LES RUBRIQUES."
                lead={`Les ${sections.length} familles du lieu, telles qu'elles sont dressées en salle.`}
                tone="or"
              />

              <Cta href={FULL_MENU_URL} variant="outline">
                Voir toute la carte
              </Cta>
            </div>

            <ul className="border-t border-encre/10">
              {sections.map((section) => (
                <li key={section.slug}>
                  <Link
                    href={`/carte/${section.slug}`}
                    className="group flex flex-col gap-3 border-b border-encre/10 py-7 sm:flex-row sm:items-baseline sm:gap-8"
                  >
                    <span className="w-8 shrink-0 text-[10px] uppercase tracking-[0.25em] text-metal">
                      {section.number}
                    </span>

                    <span className="shrink-0">
                      <span className="block font-revolve text-2xl leading-none tracking-[-0.02em] text-ivoire transition-opacity duration-500 group-hover:opacity-60 md:text-3xl">
                        {section.title}
                      </span>

                      <span className="mt-2 block text-[11px] uppercase tracking-[0.18em] text-encre/50">
                        {section.subtitle}
                      </span>
                    </span>

                    <span className="text-[10px] uppercase tracking-[0.25em] text-encre/60 sm:ml-auto sm:shrink-0">
                      {section.items.length} références
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* ORDRE DU 2026-10-30 — « retire tous les final CTA sauf celui de la
          page d'accueil ». La carte se ferme sur son index ; l'adresse et la
          réservation sont déjà dans le chrome et le pied. */}
    </main>
  );
}
