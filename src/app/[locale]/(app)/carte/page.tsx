"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";

import {
  Eyebrow,
  Glow,
  PageHero,
  ReserveBanner,
  SectionHeading,
} from "../components/nubi-ui";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { itemHref, type MenuItem, type MenuSection } from "@/lib/nubi/menu";
import { useCarte } from "./use-carte";

/* Les prix ne sont pas publiés en ligne : la carte complète est
   remise sur place, et l'admin les renseigne dans Menu/MenuItem.
   Chaque visuel mène à la fiche du produit. */

const univers = [
  {
    number: "01",
    name: "La table",
    text: "Une cuisine de produits, servie jusqu'à une heure du matin.",
    href: "/restaurant",
    image: NUBI_IMAGES.evenementGrandeTable,
  },
  {
    number: "02",
    name: "La terrasse",
    text: "Cocktails, lumière du jour et brunch les week-ends.",
    href: "/terrasse",
    image: NUBI_IMAGES.terrasseCabanesAlignees,
  },
  {
    number: "03",
    name: "La nuit",
    text: "Le bar prend le relais jusqu'à trois heures du matin.",
    href: "/club",
    image: NUBI_IMAGES.salleNeonEscaliers,
  },
];

/* Titres écrits pour la page. Une section que l'administration ajouterait
   retombe sur son propre intitulé, sans casser la mise en page. */
const headings: Record<
  string,
  { eyebrow: string; title: string; accent: string; lead: string }
> = {
  cocktails: {
    eyebrow: "Bar",
    title: "Cocktails",
    accent: "signatures.",
    lead: "Des recettes pensées comme des ambiances : fruitées, épicées, parfois crémeuses, toujours servies bien froides.",
  },
  "la-table": {
    eyebrow: "Cuisine",
    title: "À partager,",
    accent: "sans compter.",
    lead: "Braisés, grillés et fritures : une cuisine généreuse qui se commande au milieu de la table.",
  },
};

function headingFor(section: MenuSection) {
  return (
    headings[section.slug] ?? {
      eyebrow: section.spaceLabel,
      title: section.title,
      accent: "",
      lead: section.intro,
    }
  );
}

/* Les puces vivent sur le vert botanique de la barre de filtres :
   la lumière #F1C75B y porte plus loin que l'or, qui s'y éteint. */
function Chip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`border px-4 py-2.5 text-[9px] font-medium uppercase tracking-[0.25em] transition-colors duration-500 ${
        active
          ? "border-lumiere bg-lumiere text-noir"
          : "border-ivoire/20 text-ivoire/65 hover:border-lumiere hover:text-lumiere"
      }`}
    >
      {children}
    </button>
  );
}

function CardList({ items }: { items: MenuItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-px border-y border-ivoire/10 bg-ivoire/10 md:grid-cols-3 lg:grid-cols-4">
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

            <p className="mt-2 text-[11px] leading-5 text-ivoire/45">
              {item.description}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function CartePage() {
  const sections = useCarte();

  const [space, setSpace] = useState("tout");
  const [family, setFamily] = useState("tout");
  const [query, setQuery] = useState("");

  const spaces = useMemo(() => {
    const bySlug = new Map<string, string>();

    for (const section of sections) {
      bySlug.set(section.spaceSlug, section.spaceLabel);
    }

    return [...bySlug].map(([slug, label]) => ({ slug, label }));
  }, [sections]);

  /* Les familles proposées suivent l'espace choisi : on ne peut pas
     filtrer sur une référence qui vient d'être masquée. */
  const families = useMemo(() => {
    const pool =
      space === "tout"
        ? sections
        : sections.filter((section) => section.spaceSlug === space);

    return [
      ...new Set(pool.flatMap((section) => section.items.map((item) => item.categoryLabel))),
    ].sort((left, right) => left.localeCompare(right, "fr"));
  }, [sections, space]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();

    return sections
      .filter((section) => space === "tout" || section.spaceSlug === space)
      .map((section) => ({
        ...section,
        items: section.items.filter((item) => {
          if (family !== "tout" && item.categoryLabel !== family) {
            return false;
          }

          if (!term) {
            return true;
          }

          return (
            item.name.toLowerCase().includes(term) ||
            item.description.toLowerCase().includes(term)
          );
        }),
      }))
      .filter((section) => section.items.length > 0);
  }, [sections, space, family, query]);

  const total = visible.reduce((count, section) => count + section.items.length, 0);

  const filtered = space !== "tout" || family !== "tout" || query.trim() !== "";

  function pickSpace(slug: string) {
    setSpace(slug);
    setFamily("tout");
  }

  return (
    <main className="bg-noir text-ivoire">
      <PageHero
        image={NUBI_IMAGES.lectureMenuNeon}
        eyebrow="NUBI · La carte"
        title="Ce que nous"
        accent="servons."
        lead="Dix-sept cocktails signatures, une cuisine de produits et de partage. La carte complète est remise sur place."
        cta="Réserver une table"
        ctaHref="/book"
        secondary="Nos trois univers"
        secondaryHref="#univers"
        footer={
          <>
            <span>Cotonou</span>
            <span className="hidden md:block">Service jusqu'à 03:00</span>
          </>
        }
      />

      {/* =========================================================
          FILTRES
      ========================================================= */}

      <div className="sticky top-[88px] z-40 border-y border-ivoire/10 bg-vert/95 backdrop-blur-xl">
        <div className="nubi-shell flex flex-col gap-6 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[9px] uppercase tracking-[0.25em] text-ivoire/50">
              Univers
            </span>

            <Chip active={space === "tout"} onClick={() => pickSpace("tout")}>
              Toute la carte
            </Chip>

            {spaces.map((entry) => (
              <Chip
                key={entry.slug}
                active={space === entry.slug}
                onClick={() => pickSpace(entry.slug)}
              >
                {entry.label}
              </Chip>
            ))}
          </div>

          <label className="flex w-full items-center gap-3 border border-ivoire/20 px-4 py-3 transition-colors duration-500 focus-within:border-lumiere lg:w-[300px]">
            <Search size={13} className="shrink-0 text-ivoire/50" />

            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher une référence"
              aria-label="Rechercher une référence sur la carte"
              className="w-full bg-transparent text-[12px] text-ivoire outline-none placeholder:text-ivoire/40"
            />
          </label>
        </div>

        {families.length > 1 && (
          <div className="border-t border-ivoire/10">
            <div className="nubi-shell flex flex-wrap items-center gap-2 py-4">
              <span className="mr-2 text-[9px] uppercase tracking-[0.25em] text-ivoire/50">
                Famille
              </span>

              <Chip
                active={family === "tout"}
                onClick={() => setFamily("tout")}
              >
                Toutes
              </Chip>

              {families.map((entry) => (
                <Chip
                  key={entry}
                  active={family === entry}
                  onClick={() => setFamily(entry)}
                >
                  {entry}
                </Chip>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* =========================================================
          RÉSULTATS
      ========================================================= */}

      {filtered && (
        <div className="nubi-shell flex items-center justify-between py-8">
          <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/40">
            {total} référence{total > 1 ? "s" : ""}
          </p>

          {total === 0 && (
            <button
              type="button"
              onClick={() => {
                setSpace("tout");
                setFamily("tout");
                setQuery("");
              }}
              className="text-[10px] uppercase tracking-[0.25em] text-or"
            >
              Réinitialiser
            </button>
          )}
        </div>
      )}

      {visible.map((section, index) => {
        const heading = headingFor(section);

        return (
          <section
            key={section.slug}
            className={
              index > 0
                ? "border-t border-ivoire/10 px-6 py-24 md:px-10 md:py-32"
                : "px-6 py-24 md:px-10 md:py-32"
            }
          >
            {index === 0 && (
              <Glow
                color="#18382D"
                opacity="30"
                className="-left-40 top-24"
              />
            )}

            <div className="nubi-shell relative">
              <div className="mb-16 flex flex-col justify-between gap-10 md:flex-row md:items-end">
                <SectionHeading
                  eyebrow={heading.eyebrow}
                  title={heading.title}
                  accent={heading.accent}
                  lead={heading.lead}
                />

                <p className="max-w-xs text-sm leading-7 text-ivoire/45">
                  {section.subtitle} · {section.items.length} références.
                </p>
              </div>

              <CardList items={section.items} />
            </div>
          </section>
        );
      })}

      {total === 0 && (
        <section className="px-6 py-24 md:px-10 md:py-32">
          <div className="nubi-shell">
            <p className="border border-ivoire/15 px-6 py-8 text-sm leading-7 text-ivoire/55">
              Aucune référence ne correspond à cette combinaison. La carte
              complète est remise en salle — et nos équipes se feront un
              plaisir de vous conseiller.
            </p>
          </div>
        </section>
      )}

      {/* =========================================================
          LES TROIS UNIVERS

          Fond ivoire : la page respire après les visuels sombres,
          et le texte passe en noir plutôt qu'en or, illisible sur
          clair.
      ========================================================= */}

      <section
        id="univers"
        className="bg-ivoire px-6 py-28 text-noir md:px-10 md:py-36"
      >
        <div className="nubi-shell">
          <Eyebrow tone="vert" rule className="mb-8">
            Trois façons de vivre NUBI
          </Eyebrow>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {univers.map((item) => (
              <Link
                key={item.number}
                href={item.href}
                className="group flex flex-col border border-noir/12 bg-ivoire transition-colors duration-500 hover:border-noir/30"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-1000 group-hover:scale-[1.04]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-6 p-7 md:p-8">
                  <div>
                    <span className="text-[10px] tracking-[0.25em] text-vert">
                      [{item.number}]
                    </span>

                    <h3 className="mt-4 font-revolve text-4xl leading-none text-noir md:text-5xl">
                      {item.name}
                    </h3>

                    <p className="mt-4 max-w-xs text-sm leading-7 text-noir/60">
                      {item.text}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.25em] text-noir/45 transition-colors duration-500 group-hover:text-vert">
                    Découvrir
                    <ArrowRight size={13} />
                  </span>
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
        secondary={{ label: "Écrire à NUBI", href: "/contact" }}
      />
    </main>
  );
}
