"use client";

import Link from "next/link";

import { Cta, Eyebrow, PageHero, ReserveBanner, SectionHeading, UnderlineLink } from "../components/nubi-ui";
import { FULL_MENU_URL } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { itemHref, type MenuItem, type MenuSection } from "@/lib/nubi/menu";
import { findSectionIn, useCarte } from "./use-carte";

/* Les prix ne sont pas publiés en ligne : la carte complète est
   remise sur place, et l'admin les renseigne dans Menu/MenuItem.
   Chaque visuel mène à la fiche du produit. */

/* Une bande ne montre que cette partie de la section ; la suite des
   références se lit sur le site du bar. */
const SELECTION_LIMIT = 4;

/* L'ordre de visite du lieu : les terrasses d'abord, puis la salle, puis la
   piste — le même que sur l'accueil, dans le header et le pied de page. */
const univers = [
  {
    number: "01",
    name: "Les terrasses",
    text: "Cocktails, lumière du jour et brunch les week-ends.",
    href: "/terrasse",
    image: NUBI_IMAGES.terrasseCabanesAlignees,
  },
  {
    number: "02",
    name: "Le restaurant gastronomique",
    text: "Une cuisine de produits, servie jusqu'à une heure du matin.",
    href: "/restaurant",
    image: NUBI_IMAGES.evenementGrandeTable,
  },
  {
    number: "03",
    name: "La boîte de nuit",
    text: "Le bar prend le relais jusqu'à trois heures du matin.",
    href: "/club",
    image: NUBI_IMAGES.salleNeonEscaliers,
  },
];

function CardList({ items }: { items: MenuItem[] }) {
  return (
    <div className="nubi-grille-plats grid grid-cols-2 gap-px border-y border-ivoire/10 bg-ivoire/10 md:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <Link
          key={item.slug}
          href={itemHref(item)}
          className="group relative overflow-hidden bg-noir"
        >
          <div className="aspect-[3/4] overflow-hidden">
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-1000 group-hover:scale-[1.06]"
            />
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/25 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
            <h3 className="font-revolve text-xl leading-tight text-ivoire md:text-2xl">
              {item.name}
            </h3>

            <p className="mt-2 text-[11px] leading-5 text-ivoire/60">
              {item.description}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

/* Ce qui dépasse la sélection vit sur le site du bar. Le lien se parcourt
   dans l'onglet actuel : le visiteur revient en arrière pour retrouver la
   bande qu'il lisait, au lieu de voir la carte s'ouvrir à côté. */
function FullMenuLink({ section }: { section: MenuSection | undefined }) {
  if (!section || section.items.length <= SELECTION_LIMIT) return null;

  return (
    <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
      <p className="hidden text-[10px] uppercase tracking-[0.25em] text-ivoire/60 sm:block">
        {section.items.length} références sur la carte du bar
      </p>

      <UnderlineLink href={FULL_MENU_URL}>Voir toute la carte</UnderlineLink>
    </div>
  );
}

export default function CartePage() {
  const sections = useCarte();
  const cocktails = findSectionIn(sections, "cocktails");
  const table = findSectionIn(sections, "la-table");

  return (
    <main className="nubi-jour bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.lectureMenuNeon}
        eyebrow="NUBI · La carte"
        title="Ce que nous"
        accent="servons."
        lead="Dix-sept cocktails signatures, une cuisine de produits et de partage. La carte complète est remise sur place."
        cta="Réserver une table"
        ctaHref="/book"
        footer={
          <>
            <span>Togbin · Route des Pêches · Cotonou</span>
            <span className="hidden md:block">Service jusqu'à 03:00</span>
          </>
        }
      />

      {/* =========================================================
          COCKTAILS
      ========================================================= */}

      <section className="relative px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell relative">
          <div className="mb-16 flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Bar"
              title="Cocktails"
              accent="signatures."
              lead="Des recettes pensées comme des ambiances : fruitées, épicées, parfois crémeuses, toujours servies bien froides."
            />

            {cocktails && (
              <Cta href={`/carte/${cocktails.slug}`} variant="outline">
                Toute la section
              </Cta>
            )}
          </div>

          {cocktails && <CardList items={cocktails.items.slice(0, SELECTION_LIMIT)} />}

          <FullMenuLink section={cocktails} />
        </div>
      </section>

      {/* =========================================================
          PLATS
      ========================================================= */}

      {/* La page se lit sur le blanc de la marque (`--nubi-blanc`, #eef3f7 —
          une lumière du jour, jamais un blanc pur) et cette bande prend
          l'argent (`--nubi-argent`, #cdd8e2) : le reflet froid du lieu. Les
          blancs de NUBI sont voilés et froids, jamais crème — le nacré, trop
          jaune, est écarté. Deux blancs côte à côte, pas une page de
          clinique. `nubi-jour` retourne l'ivoire en encre, donc les filets
          `border-ivoire/10` et les écritures atténuées suivent tout seuls ;
          les cartes photos restent des cartes photos. */}
      <section className="border-t border-ivoire/10 bg-argent px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell">
          <div className="mb-16 flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Cuisine"
              title="À partager,"
              accent="sans compter."
              lead="Braisés, grillés et fritures : une cuisine généreuse qui se commande au milieu de la table."
            />

            <div className="flex flex-wrap gap-4">
              {table && (
                <Cta href={`/carte/${table.slug}`} variant="outline">
                  Toute la section
                </Cta>
              )}

              <Cta href="/restaurant" variant="ghost">
                L'univers restaurant
              </Cta>
            </div>
          </div>

          {table && <CardList items={table.items.slice(0, SELECTION_LIMIT)} />}

          <FullMenuLink section={table} />
        </div>
      </section>

      {/* =========================================================
          LES TROIS UNIVERS
      ========================================================= */}

      <section className="border-t border-ivoire/10 px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell">
          <Eyebrow className="mb-8">Trois façons de vivre NUBI</Eyebrow>

          <div className="grid grid-cols-1 gap-px bg-ivoire/10 md:grid-cols-3">
            {univers.map((item) => (
              <Link
                key={item.number}
                href={item.href}
                className="group relative min-h-[420px] overflow-hidden bg-noir"
              >
                {/* Sur une page d'encre, ces trois cadres étaient des photos
                    à demi éteintes : elles se confondaient avec le fond. Sur
                    le blanc, une photo à 35 % lit « image cassée ». Elles
                    reprennent donc leur lumière (0,8 au repos, pleine sous la
                    main) et c'est le voile du bas, opaque, qui tient
                    l'écriture : blanc sur noir = 18,2 pour le titre, 4,8 pour
                    l'atténué. */}
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-80 grayscale-[0.2] transition duration-1000 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/55 to-noir/10" />

                <div className="relative flex h-full flex-col justify-between p-7 md:p-9">
                  <span className="text-[10px] tracking-[0.25em] text-metal">
                    [{item.number}]
                  </span>

                  <div>
                    {/* Le nom complet des univers est long : l'echelle suit le
                        viseur au lieu de deux crans fixes, sinon « Le
                        restaurant gastronomique » deborderait la colonne a la
                        largeur md. */}
                    <h3 className="font-revolve text-[clamp(1.5rem,2.1vw,2.1rem)] leading-[0.98] tracking-[-0.02em] text-ivoire">
                      {item.name}
                    </h3>

                    <p className="mt-4 max-w-xs text-sm leading-7 text-ivoire/60">
                      {item.text}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ReserveBanner
        eyebrow="NUBI · Cotonou"
        title="Table"
        accent="réservée."
        lead="Choisissez votre univers, nous nous occupons du reste."
      />
    </main>
  );
}
