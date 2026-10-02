"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { ArrowRight } from "lucide-react";

import {
  Display,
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

/* La planche seule dans son cadre de glace, la légende dessous : rien
   d'écrit sur une photo. */
function CardList({ items }: { items: MenuItem[] }) {
  return (
    <div className="nubi-cascade grid grid-cols-2 gap-5 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
      {items.map((item) => (
        <Link
          href={itemHref(item)}
          key={item.slug}
          className="nubi-glass-jour nubi-levite group flex flex-col overflow-hidden rounded-cadre transition-colors duration-500 hover:border-violet/45"
        >
          <div className="aspect-[3/4] overflow-hidden">
            <img
              alt={item.name}
              className="nubi-photo nubi-crop-centre h-full w-full transition-transform duration-1000 ease-out group-hover:scale-[1.05]"
              loading="lazy"
              src={item.image}
            />
          </div>

          <div className="flex flex-1 flex-col border-t border-encre/12 p-5 md:p-6">
            <span className="flex items-center gap-3 text-[9px] uppercase tracking-[0.25em] text-encre/70">
              {/* L'onglet de famille : un liseré qui se tend au survol, comme
                  la languette d'un dossier de carte. */}
              <span
                aria-hidden="true"
                className="h-px w-5 shrink-0 bg-violet/60 transition-all duration-500 group-hover:w-9"
              />

              {item.categoryLabel}
            </span>

            <h3 className="mt-3 font-revolve text-xl leading-tight text-encre transition-colors duration-500 group-hover:text-violet">
              {item.name}
            </h3>

            <p className="mt-2 line-clamp-3 text-[11px] leading-5 text-encre/70">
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

  return (
    <main className="bg-blanc text-encre">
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
        scrim="clair"
        tone="brand"
        ctaTone="brand"
        imageAlt={t.carte.heroTitle}
        footer={
          <>
            <span>{t.carte.footerCity}</span>
            <span className="hidden md:block">{t.carte.footerService}</span>
          </>
        }
      />

      {/* =========================================================
          LES SECTIONS DE LA CARTE

          Une section sur deux pose sa glace sur le perle : la page
          avance par respirations, pas par cases.
      ========================================================= */}

      {sections.map((section, index) => {
        const heading = headingFor(section);
        const onPerle = index % 2 === 1;

        return (
          <section
            key={section.slug}
            className={
              onPerle
                ? "border-t border-encre/12 bg-perle py-24 md:py-32"
                : "border-t border-encre/12 py-24 md:py-32"
            }
          >
            <div className="nubi-shell nubi-vue relative">
              <div className="mb-16 flex flex-col justify-between gap-10 md:flex-row md:items-end">
                <SectionHeading
                  eyebrow={heading.eyebrow}
                  title={heading.title}
                  accent={heading.accent}
                  lead={heading.lead}
                  surface={onPerle ? "perle" : "clair"}
                  tone="brand"
                />

                <p className="max-w-xs text-sm leading-7 text-encre/70">
                  {section.subtitle} · {section.items.length}{" "}
                  {t.carte.referencesUnit}
                </p>
              </div>

              {/* La carte affichée est une sélection : au-delà de quatre
                  références, c'est sur le site du bar que la suite se lit. */}
              <CardList items={section.items.slice(0, CARD_LIMIT)} />

              {section.items.length > CARD_LIMIT && (
                <div className="mt-12 flex items-center justify-between gap-8">
                  <p className="hidden text-[10px] uppercase tracking-[0.25em] text-encre/70 sm:block">
                    {t.carte.showingSelection}
                  </p>

                  <UnderlineLink href={FULL_MENU_URL} surface="clair">
                    {t.ui.fullMenu}
                  </UnderlineLink>
                </div>
              )}
            </div>
          </section>
        );
      })}

      {/* =========================================================
          LES TROIS UNIVERS

          Un peu de noir : la bande la plus sombre de la page, pour que
          les visuels des univers gardent leur lumière propre.
      ========================================================= */}

      <section id="univers" className="nubi-voile scroll-mt-32 py-28 md:py-36">
        <div className="nubi-shell nubi-vue">
          <div className="mb-14 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <Eyebrow tone="brand" rule className="mb-7">
                {t.carte.universEyebrow}
              </Eyebrow>

              <Display
                surface="noir"
                className="text-[clamp(2.2rem,5.5vw,4.2rem)]"
              >
                {t.carte.universTitle}
                <br />
                <span className="text-violet-clair">
                  {t.carte.universAccent}
                </span>
              </Display>
            </div>

            <p className="max-w-xs text-sm leading-7 text-mauve-clair/75">
              {t.carte.universLead}
            </p>
          </div>

          <div className="nubi-cascade grid grid-cols-1 gap-6 md:grid-cols-3">
            {univers.map((item) => (
              <Link
                key={item.number}
                href={item.href}
                className="nubi-glass group flex flex-col overflow-hidden rounded-cadre hover:border-violet-clair/50"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="nubi-photo nubi-crop-centre h-full w-full transition duration-1000 group-hover:scale-[1.04]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between gap-7 p-7 md:p-8">
                  <div>
                    <span className="text-[10px] tracking-[0.25em] text-violet-clair">
                      [{item.number}]
                    </span>

                    <h3 className="mt-4 font-revolve text-4xl leading-none text-blanc transition-colors duration-500 group-hover:text-violet-clair md:text-5xl">
                      {item.name}
                    </h3>

                    <p className="mt-4 max-w-xs text-sm leading-7 text-mauve-clair/75">
                      {item.text}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.25em] text-blanc transition-colors duration-500 group-hover:text-violet-clair">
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
