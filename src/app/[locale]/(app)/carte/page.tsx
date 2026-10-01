"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";

import {
  Eyebrow,
  PageHero,
  ReserveBanner,
  SectionHeading,
  UnderlineLink,
} from "@/components/nubi-ui";
import { FULL_MENU_URL } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { itemHref, type MenuItem, type MenuSection } from "@/lib/nubi/menu";
import { useCarte } from "./use-carte";

/* Quatre références par section sur le site : la suite se lit sur le
   site du bar. */
const CARD_LIMIT = 4;

/* Les prix ne sont pas publiés en ligne : la carte complète est
   remise sur place, et l'admin les renseigne dans Menu/MenuItem.
   Chaque visuel mène à la fiche du produit. */

/* Les puces vivent sur la nuit bleue de la barre de filtres : la braise
   #EA622C du comptoir y porte plus loin qu'une couleur pâle. */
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
          ? "border-perle bg-perle text-noir"
          : "border-mauve/40 text-mauve-clair/75 hover:border-perle hover:text-perle"
      }`}
    >
      {children}
    </button>
  );
}

function CardList({ items }: { items: MenuItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-px border-y border-mauve/25 bg-mauve/20 md:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <Link
          href={itemHref(item)}
          key={item.slug}
          className="group flex flex-col bg-noir"
        >
          {/* Le nom quitte la photo : la planche reste seule dans son cadre,
              la légende prend sa bande d'encre dessous. */}
          <div className="nubi-cadre aspect-[3/4] overflow-hidden">
            <img
              alt={item.name}
              className="nubi-photo transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
              loading="lazy"
              src={item.image}
            />
          </div>

          <div className="flex flex-1 flex-col p-5">
            <h3 className="font-revolve text-xl leading-tight transition-colors duration-500 group-hover:text-feu">
              {item.name}
            </h3>

            <p className="mt-2 line-clamp-3 text-[11px] leading-5 text-mauve-clair/75">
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
  const { t } = useI18n();

  const [space, setSpace] = useState("tout");
  const [family, setFamily] = useState("tout");
  const [query, setQuery] = useState("");

  /* Les données de la carte (noms, descriptions, espaces, catégories)
     viennent de /api/menu et restent en français : seuls les libellés
     écrits pour la page passent par la dictionnaire. */
  const univers = [
    {
      number: "01",
      name: t.carte.universTableName,
      text: t.carte.universTableText,
      href: "/restaurant",
      image: NUBI_IMAGES.evenementGrandeTable,
    },
    {
      number: "02",
      name: t.carte.universTerrasseName,
      text: t.carte.universTerrasseText,
      href: "/terrasse",
      image: NUBI_IMAGES.terrasseCabanesAlignees,
    },
    {
      number: "03",
      name: t.carte.universNuitName,
      text: t.carte.universNuitText,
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
      eyebrow: t.carte.cocktailsEyebrow,
      title: t.carte.cocktailsTitle,
      accent: t.carte.cocktailsAccent,
      lead: t.carte.cocktailsLead,
    },
    "la-table": {
      eyebrow: t.carte.laTableEyebrow,
      title: t.carte.laTableTitle,
      accent: t.carte.laTableAccent,
      lead: t.carte.laTableLead,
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
        eyebrow={t.carte.heroEyebrow}
        title={t.carte.heroTitle}
        accent={t.carte.heroAccent}
        lead={t.carte.heroLead}
        cta={t.ui.reserveTable}
        ctaHref="/book"
        secondary={t.carte.heroSecondary}
        secondaryHref="#univers"
        footer={
          <>
            <span>{t.carte.footerCity}</span>
            <span className="hidden md:block">{t.carte.footerService}</span>
          </>
        }
      />

      {/* =========================================================
          FILTRES
      ========================================================= */}

      <div className="sticky top-[88px] z-40 border-y border-mauve/25 bg-nuit/95 backdrop-blur-xl">
        <div className="nubi-shell flex flex-col gap-6 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[9px] uppercase tracking-[0.25em] text-mauve-clair/75">
              {t.carte.filterUnivers}
            </span>

            <Chip active={space === "tout"} onClick={() => pickSpace("tout")}>
              {t.carte.filterAll}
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

          <label className="flex w-full items-center gap-3 border border-mauve/40 px-4 py-3 transition-colors duration-500 focus-within:border-perle lg:w-[300px]">
            <Search size={13} className="shrink-0 text-mauve-clair/75" />

            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.carte.searchPlaceholder}
              aria-label={t.carte.searchAria}
              className="w-full bg-transparent text-[12px] text-ivoire outline-none placeholder:text-mauve-clair/75"
            />
          </label>
        </div>

        {families.length > 1 && (
          <div className="border-t border-mauve/25">
            <div className="nubi-shell flex flex-wrap items-center gap-2 py-4">
              <span className="mr-2 text-[9px] uppercase tracking-[0.25em] text-mauve-clair/75">
                {t.carte.filterFamily}
              </span>

              <Chip
                active={family === "tout"}
                onClick={() => setFamily("tout")}
              >
                {t.carte.filterAllFamilies}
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
          <p className="text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75">
            {(total > 1 ? t.carte.resultMany : t.carte.resultOne).replace(
              "{n}",
              String(total)
            )}
          </p>

          {total === 0 && (
            <button
              type="button"
              onClick={() => {
                setSpace("tout");
                setFamily("tout");
                setQuery("");
              }}
              className="text-[10px] uppercase tracking-[0.25em] text-feu"
            >
              {t.carte.resetFilters}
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
                ? "border-t border-mauve/25 py-24 md:py-32"
                : "py-24 md:py-32"
            }
          >
            <div className="nubi-shell relative">
              <div className="mb-16 flex flex-col justify-between gap-10 md:flex-row md:items-end">
                <SectionHeading
                  eyebrow={heading.eyebrow}
                  title={heading.title}
                  accent={heading.accent}
                  lead={heading.lead}
                />

                <p className="max-w-xs text-sm leading-7 text-mauve-clair/75">
                  {section.subtitle} · {section.items.length}{" "}
                  {t.carte.referencesUnit}
                </p>
              </div>

              {/* La carte affichée est une sélection : au-delà, c'est sur le
                  site du bar que les références continuent. Un filtre ou une
                  recherche est une demande précise, elle ne tronque rien. */}
              <CardList
                items={
                  filtered ? section.items : section.items.slice(0, CARD_LIMIT)
                }
              />

              {!filtered && section.items.length > CARD_LIMIT && (
                <div className="mt-10 flex justify-end">
                  <UnderlineLink
                    href={FULL_MENU_URL}
                    newTab
                  >
                    {t.ui.fullMenu}
                  </UnderlineLink>
                </div>
              )}
            </div>
          </section>
        );
      })}

      {total === 0 && (
        <section className="py-24 md:py-32">
          <div className="nubi-shell">
            <p className="border border-mauve/35 px-6 py-8 text-sm leading-7 text-mauve-clair/75">
              {t.carte.emptyText}
            </p>
          </div>
        </section>
      )}

      {/* =========================================================
          LES TROIS UNIVERS

          Fond blanc : la page respire après les visuels sombres, et le
          texte y est à l'encre profonde.
      ========================================================= */}

      <section
        id="univers"
        className="bg-ivoire py-28 text-noir md:py-36"
      >
        <div className="nubi-shell">
          <Eyebrow tone="brand" rule className="mb-8">
            {t.carte.universEyebrow}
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
                    className="nubi-photo nubi-crop-centre transition duration-1000 group-hover:scale-[1.04]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-6 p-7 md:p-8">
                  <div>
                    <span className="text-[10px] tracking-[0.25em] text-nuit">
                      [{item.number}]
                    </span>

                    <h3 className="mt-4 font-revolve text-4xl leading-none text-noir md:text-5xl">
                      {item.name}
                    </h3>

                    <p className="mt-4 max-w-xs text-sm leading-7 text-encre/70">
                      {item.text}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.25em] text-encre/70 transition-colors duration-500 group-hover:text-nuit">
                    {t.carte.discover}
                    <ArrowRight size={13} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ReserveBanner
        eyebrow={t.carte.bannerEyebrow}
        title={t.carte.bannerTitle}
        accent={t.carte.bannerAccent}
        lead={t.carte.bannerLead}
        secondary={{ label: t.carte.bannerSecondary, href: "/contact" }}
      />
    </main>
  );
}
