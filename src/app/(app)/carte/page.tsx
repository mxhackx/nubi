"use client";

import Link from "next/link";

import { Cta, PageHero, ReserveBanner, SectionHeading, UnderlineLink } from "../components/nubi-ui";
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
   piste — le même que sur l'accueil, dans le header et le pied de page.

   Reliquat du 2026-10-18 : la bande « Trois façons de vivre NUBI » a été
   retirée de cette page sur instruction (« retire les 3 univers de toutes les
   pages a part la page d'acceuil »). La donnée reste là, non affichée, parce
   qu'aucun contenu ne se supprime sans le mot de l'utilisateur : l'accueil et
   le pied de page la servent encore. */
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
        alt="La carte du bar lue au comptoir, néon violet sur les verres alignés"
        eyebrow="NUBI · La carte"
        title="Ce que nous"
        accent="servons."
        lead="Dix-sept cocktails signatures, une cuisine de produits et de partage. La carte complète est remise sur place."
        cta="Le lieu en images"
        ctaHref="/galerie"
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
          une lumière du jour, jamais un blanc pur) et cette bande garde CE
          même blanc : l'argent (#cdd8e2) est retiré du site, il ne reste
          plus que deux surfaces — le blanc de la marque et le noir des
          heroes. La séparation d'une portée à l'autre se fait donc par le
          filet, `border-t border-ivoire/10`, et par le blanc qu'il dessine,
          plus par une teinte de fond. `nubi-jour` retourne l'ivoire en encre,
          donc les écritures atténuées suivent tout seuls ; les cartes photos
          restent des cartes photos. */}
      <section className="border-t border-ivoire/10 px-6 py-28 md:px-10 md:py-40">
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

      {/* La carte se vérifie sur place : la sortie de page donne l'adresse,
          pas la réservation, déjà dans le header et dans le pied. */}
      <ReserveBanner
        eyebrow="NUBI · Cotonou"
        title="Le menu"
        accent="se goûte ici."
        lead="Adresse, horaires et service : tout est réuni pour venir le vérifier en personne."
        cta="Nous trouver"
        ctaHref="/contact"
      />
    </main>
  );
}
