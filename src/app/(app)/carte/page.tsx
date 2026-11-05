"use client";


import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { HeroClair } from "../components/hero-clair";
import { Eyebrow } from "../components/nubi-ui";
import {
  Bande,
  Etiquette,
  Fiche,
  LienDeFiche,
  PiedDeFiche,
} from "../components/page-blocs";
import { SelectionProgressive } from "../components/selection-progressive";
import { FULL_MENU_URL } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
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
/* Les trois repères de la première bande, comme les trois pastilles
   de `/club` : un mot, un numéro, une couleur. Le violet cède la
   place au noir, au bleu de piste et à l'argent. */
/* Trois rubriques (2026-11-05) : la section « La table » de la base est
   partagée par familles — la cuisine, la mer et le partage — et les
   cocktails gardent la leur. */
/* La comparaison ignore la casse, les accents et les espaces : une famille
   retapée dans la console (« a partager », « Fruits de Mer ») reste du côté
   de la mer. Les mots-clés, et non les libellés exacts, décident. */
const sansAccents = (texte: string) =>
  texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const MOTS_DE_LA_MER = ["fruits de mer", "partag", "plateau", "calamar", "poisson", "crevette"];
const estDeLaMer = (famille: string) => {
  const mot = sansAccents(famille);
  return mot !== "" && MOTS_DE_LA_MER.some((cle) => mot.includes(cle));
};

const reperes = [
  { number: "01", title: "La cuisine", label: "Braisés, grillades, pizzas et bowls, cuisinés chaque soir.", href: "#cuisine" },
  { number: "02", title: "La mer & à partager", label: "Fruits de mer, calamars et plateaux pensés pour la tablée.", href: "#partage" },
  { number: "03", title: "Les cocktails", label: "Signatures de la maison, spritz, mojitos et grands classiques.", href: "#bar" },
];

export default function CartePage() {
  const sections = useCarte();
  const cocktails = findSectionIn(sections, "cocktails");
  const table = findSectionIn(sections, "la-table");
  const famille = (item: { categoryLabel?: string; category?: string }) => item.categoryLabel || item.category || "";
  const cuisine = table ? table.items.filter((item) => !estDeLaMer(famille(item))) : [];
  const partage = table ? table.items.filter((item) => estDeLaMer(famille(item))) : [];

  /* Les fiches de « Toutes les rubriques » suivent les trois rubriques de la
     page, pas les deux sections de la base : « La table » y est partagée en
     deux. La cuisine et la mer n'ont pas de page à elles, leur porte mène à
     leur bande ; les cocktails gardent la leur. */
  const rubriques = [
    { number: "01", title: "La cuisine", subtitle: "Braisés, grillades, pizzas & bowls", count: cuisine.length, href: "#cuisine" },
    { number: "02", title: "La mer & à partager", subtitle: "Fruits de mer, calamars & plateaux", count: partage.length, href: "#partage" },
    { number: "03", title: "Cocktails", subtitle: cocktails?.subtitle ?? "Signatures, spritz & mojitos", count: cocktails?.items.length ?? 0, href: "/carte/cocktails" },
  ].filter((rubrique) => rubrique.count > 0);

  return (
    <main className="nubi-jour min-h-screen bg-blanc text-encre">
      <HeroClair
        reperes={["La carte", "Chaque soir dès 18:00"]}
        title="Ce que nous"
        accent="servons."
        lead="Une cuisine généreuse à partager et des cocktails pensés comme des ambiances : braisés, grillades, pizzas, signatures et classiques."
        image={NUBI_IMAGES.tablePartageNuit}
        alt="Deux cocktails et deux fourchettes qui se croisent au-dessus de la table ronde de marbre du NUBI"
        principale={{ label: "Réserver une table", href: "/book" }}
        secondaire={{ label: "Voir les cocktails", href: "#bar" }}
        note="Sur place, du mardi au dimanche"
        fiche={{ label: "À la carte", value: `${sections.reduce((n, s) => n + s.items.length, 0)} références` }}
      />

      <section className="mx-auto w-full max-w-[1400px] px-6 py-20 md:px-12 md:py-28">
        <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="relative min-h-[360px] overflow-hidden border border-black/10 lg:col-span-6">
            <Image fill sizes="(min-width: 1024px) 50vw, 100vw"
              src={NUBI_IMAGES.tablePartageTroisAges}
              alt="Une tablée qui partage les plats au centre de la table, au NUBI"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <Eyebrow>01 / La table</Eyebrow>
            <h2 className="mt-4 font-titre uppercase leading-[0.95] text-encre">
              À partager, <span className="text-or">sans compter.</span>
            </h2>
            <p className="mt-5 max-w-lg text-encre/70">
              Les plats arrivent au centre de la table, les cocktails suivent, et chacun se sert
              au fil de la soirée. Une cuisine généreuse, servie du mardi au dimanche dès 18:00.
            </p>

            <ol className="mt-10 border-t border-black/10">
              {reperes.map((repere) => (
                <li key={repere.number} className="border-b border-black/10">
                  <a href={repere.href} className="group grid grid-cols-[3rem_1fr_auto] items-start gap-4 py-5">
                    <span className="text-[13px] tracking-[0.2em] text-or">{repere.number}</span>
                    <span>
                      <span className="block font-titre uppercase text-encre transition-colors group-hover:text-or">
                        {repere.title}
                      </span>
                      <span className="mt-1 block text-encre/70">{repere.label}</span>
                    </span>
                    <ArrowRight className="mt-1 h-4 w-4 text-encre/40 transition-transform group-hover:translate-x-1 group-hover:text-or" />
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {cuisine.length > 0 && (
        <Bande id="cuisine" eyebrow="02 / La cuisine" title="La" accent="cuisine" meta={`${cuisine.length} plats`}>
          <SelectionProgressive items={cuisine} nom="plats" />
        </Bande>
      )}

      {partage.length > 0 && (
        <Bande id="partage" eyebrow="03 / La mer & à partager" title="À partager," accent="côté mer" meta={`${partage.length} plats`}>
          <SelectionProgressive items={partage} nom="plats à partager" />
        </Bande>
      )}

      {cocktails && (
        <Bande
          id="bar"
          eyebrow="04 / Le bar"
          title="Cocktails"
          accent="signatures"
          meta={`${cocktails.items.length} cocktails`}
        >
          <SelectionProgressive items={cocktails.items} nom="cocktails" />
        </Bande>
      )}

      <Bande
        id="rubriques"
        eyebrow="05 / La carte en entier"
        title="Toutes les rubriques"
        meta={`${rubriques.length} familles`}
        porte={{ href: FULL_MENU_URL, label: "Voir toute la carte", newTab: true }}
      >
        <div className="grid gap-x-7 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {rubriques.map((rubrique) => (
            <Fiche key={rubrique.href} className="p-6">
              <div className="flex items-center justify-between">
                <Etiquette>{rubrique.number}</Etiquette>
                <Etiquette>{rubrique.count} références</Etiquette>
              </div>

              <h3 className="mt-6 font-titre text-2xl leading-tight tracking-[-0.01em] text-encre">
                {rubrique.title}
              </h3>

              <p className="mb-6 mt-3 text-sm leading-7 text-encre/70">{rubrique.subtitle}</p>

              <PiedDeFiche>
                <Etiquette>La carte</Etiquette>
                <LienDeFiche href={rubrique.href}>Voir la rubrique</LienDeFiche>
              </PiedDeFiche>
            </Fiche>
          ))}
        </div>
      </Bande>
    </main>
  );
}
