"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  InspectIcon as Instagram,
  MapPin,
} from "lucide-react";
import { NIGHT_GALLERY, NUBI_IMAGES } from "@/lib/nubi/images";
import { CONTACT, FULL_MENU_URL } from "@/lib/nubi/brand";
import {
  itemHref,
  menuSections,
  type MenuItem,
  type MenuSection,
} from "@/lib/nubi/menu";
import {
  fetchGallery,
  fetchMenu,
  type ApiGalleryAlbum,
} from "@/lib/nubi/api";
import {
  Contour,
  Cta,
  Display,
  Eyebrow,
  Grain,
  Halo,
  Plate,
  ReserveBanner,
  SectionHeading,
  UnderlineLink,
} from "@/components/nubi-ui";

/* Quatre références du comptoir sur le site, la suite sur le site du bar. */
const MENU_LIMIT = 4;

/* Repli local : les mêmes données que le seed, le temps de la réponse de
   l'API (et si elle ne répond pas). Le prix n'est pas en base : aucune
   ligne de prix n'est affichée. */
const FALLBACK_SECTIONS: MenuSection[] = menuSections.filter(
  (section) => section.slug === "cocktails"
);

const FALLBACK_GALLERY: string[] = [...NIGHT_GALLERY];

function albumUrls(albums: ApiGalleryAlbum[], limit: number) {
  return [...albums]
    .sort((left, right) => left.position - right.position)
    .flatMap((album) =>
      [...album.images]
        .sort((left, right) => left.position - right.position)
        .map((image) => image.media?.url ?? "")
    )
    .filter(Boolean)
    .slice(0, limit);
}

const pillars = [
  { number: "01", labelKey: "pillFood" },
  { number: "02", labelKey: "pillMusic" },
  { number: "03", labelKey: "pillPeople" },
] as const;

const galleryCells = [
  "col-span-2 aspect-[0.8] md:col-span-5",
  "col-span-1 mt-10 aspect-square md:col-span-3 md:mt-20",
  "col-span-1 aspect-[0.8] md:col-span-4",
  "col-span-2 mt-4 aspect-[1.5] md:col-span-4 md:-mt-16",
  "col-span-1 aspect-[0.8] md:col-span-4 md:mt-16",
  "col-span-1 aspect-[0.8] md:col-span-4",
];

/* Le cartel d'une planche de comptoir : la même dalle de verre que sur
   l'accueil, posée sur la nuit violette du lieu. */
const panelEdge =
  "nubi-glass nubi-levite rounded-cadre transition-colors duration-500 hover:border-violet-clair/45";

export default function NubiNightPage() {
  const { t } = useI18n();

  const [carteSections, setCarteSections] = useState<MenuSection[] | null>(
    null
  );
  const [gallery, setGallery] = useState<string[] | null>(null);
  const [isCarteLoading, setIsCarteLoading] = useState(true);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetchMenu("BOITE")
      .then((sections) => {
        if (!cancelled && sections.length > 0) {
          setCarteSections(sections);
        }
      })
      .catch(() => {
        /* FALLBACK_SECTIONS prend le relais. */
      })
      .finally(() => {
        if (!cancelled) {
          setIsCarteLoading(false);
        }
      });

    fetchGallery("BOITE")
      .then((albums) => {
        const urls = albumUrls(albums, galleryCells.length);

        if (!cancelled && urls.length > 0) {
          setGallery(urls);
        }
      })
      .catch(() => {
        /* FALLBACK_GALLERY prend le relais. */
      })
      .finally(() => {
        if (!cancelled) {
          setIsGalleryLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const sections = carteSections ?? FALLBACK_SECTIONS;
  const items: MenuItem[] = sections
    .flatMap((section) => section.items)
    .slice(0, MENU_LIMIT);
  const images = gallery ?? FALLBACK_GALLERY;

  const photo = (index: number) => images[index] ?? FALLBACK_GALLERY[index];

  return (
    <main className="relative bg-noir-profond text-blanc">
      <Grain />

      {/* =========================================================
          HERO — la porte d'entrée en planche pleine largeur, puis
          le titre sur son bandeau d'encre
      ========================================================== */}

      {/* La nappe du lieu : encre qui monte vers le violet, exactement le
          fond qui porte les panneaux de verre de l'accueil. */}
      <section className="nubi-voile relative overflow-hidden pb-24 pt-24 md:pb-32 md:pt-28">
        <Halo />

        <Plate
          alt={t.club.heroBrand}
          focus="centre"
          height="h-[38vh] max-h-[460px] min-h-[220px] md:h-[52vh]"
          imgClassName="nubi-ampleur"
          radius="rounded-none"
          src={NUBI_IMAGES.entreeFileDeNuit}
          surface="profond"
        />

        <div className="nubi-shell nubi-vue relative z-10">
          <Contour className="nubi-filet mb-14 mt-16 md:mb-20 md:mt-24" />

          {/* La meme vitrine que le hero de l'accueil, posee sur la nuit. */}
          <div className="nubi-rise nubi-retard-6 nubi-glass grid gap-12 rounded-cadre px-6 py-10 md:grid-cols-12 md:items-end md:gap-14 md:px-10 md:py-12">
            <div className="md:col-span-7">
              <Eyebrow surface="profond" tone="brand" rule>
                {t.club.heroEyebrow}
              </Eyebrow>

              <h1 className="nubi-velum nubi-retard-2 mt-8 font-revolve text-[clamp(3.4rem,11vw,9rem)] leading-[0.78] tracking-[-0.035em] text-blanc">
                {t.club.heroBrand}
                <br />
                <span className="text-violet-clair">{t.club.heroAfter}</span>
                <br />
                {t.club.heroDark}
              </h1>
            </div>

            <div className="md:col-span-5">
              <p className="max-w-[460px] text-sm leading-7 text-mauve-clair/75 md:text-base">
                {t.club.heroLead}
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Cta href="/book" tone="brand">
                  {t.club.heroCta}
                </Cta>

                <Cta href="/carte" variant="outline" tone="brand">
                  {t.ui.viewCarte}
                </Cta>
              </div>

              <p className="mt-10 border-t border-mauve/25 pt-6 text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75">
                {t.club.heroNoSleep}{" "}
                <span className="font-revolve text-violet-clair">
                  {t.club.heroBrand}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Le bandeau défilé prend la couleur de l'enseigne, mais sur une
          bande d'encre : c'est un signature, pas une fête foraine. */}
      <section className="relative overflow-hidden border-y border-violet/35 bg-violet-profond py-5 text-blanc">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "linear",
          }}
          className="flex w-max items-center"
        >
          {[...Array(2)].map((_, index) => (
            <div key={index} className="flex items-center">
              {t.club.marqueeWords.map((item, i) => (
                <div key={`${index}-${i}`} className="flex items-center">
                  <span
                    className={`mx-8 text-2xl tracking-[-0.02em] md:text-4xl ${
                      item === "NUBI" ? "font-revolve text-violet-clair" : ""
                    }`}
                  >
                    {item}
                  </span>

                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-violet-clair/70"
                  />
                </div>
              ))}
            </div>
          ))}
        </motion.div>
      </section>

      {/* =========================================================
          À PROPOS — trois piliers sur panneaux de glace
      ========================================================== */}

      <section className="relative overflow-hidden py-28 md:py-40">
        <div className="nubi-shell nubi-vue relative z-10">
          <div className="grid gap-16 md:grid-cols-[0.7fr_1.3fr] md:items-center">
            <div>
              <Eyebrow surface="profond" tone="brand" rule>
                {t.club.aboutEyebrow}
              </Eyebrow>

              <Display surface="profond" className="mt-7 text-[clamp(2.6rem,6.5vw,5.5rem)]">
                {t.club.aboutLine1}
                <br />
                {t.club.aboutLine2}
                <br />
                <span className="text-violet-clair">{t.club.aboutLine3}</span>
              </Display>
            </div>

            <div>
              <p className="max-w-[850px] font-revolve text-3xl leading-[1.05] tracking-[-0.02em] text-blanc md:text-5xl">
                <span className="font-revolve">{t.club.aboutBrand}</span>{" "}
                {t.club.aboutLead}{" "}
                <span className="text-violet-clair">
                  {t.club.aboutLeadAccent}
                </span>
              </p>

              <div className="nubi-cascade mt-12 grid gap-4 md:grid-cols-3">
                {pillars.map((pillar) => (
                  <div
                    key={pillar.number}
                    className={`flex items-baseline justify-between gap-6 px-6 py-7 ${panelEdge}`}
                  >
                    <span className="text-[10px] tracking-[0.25em] text-violet-clair">
                      [{pillar.number}]
                    </span>

                    <span className="font-revolve text-xl leading-none tracking-[-0.02em] text-blanc">
                      {t.club[pillar.labelKey]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          LA CARTE DU COMPTOIR
      ========================================================== */}

      <section
        id="carte"
        className="relative overflow-hidden border-t border-mauve/25 py-28 md:py-40"
      >
        <div className="nubi-shell nubi-vue relative z-10">
          <div className="mb-20 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading
              eyebrow={t.club.menuEyebrow}
              title={t.club.menuTitle}
              accent={t.club.menuAccent}
              surface="profond"
              tone="brand"
            />

            <div className="max-w-[350px]">
              {sections[0]?.intro ? (
                <p className="text-sm leading-7 text-mauve-clair/75">
                  {sections[0].intro}
                </p>
              ) : null}

              <UnderlineLink
                href="/carte"
                surface="profond"
                tone="brand"
                className="mt-7"
              >
                {t.ui.viewCarte}
              </UnderlineLink>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {isCarteLoading
              ? [0, 1, 2].map((row) => (
                  <div key={row} className={`overflow-hidden ${panelEdge}`}>
                    <div className="aspect-[0.9] animate-pulse bg-mauve/20" />

                    <div className="space-y-3 p-6">
                      <span className="block h-3 w-2/3 animate-pulse bg-mauve/25" />

                      <span className="block h-3 w-full animate-pulse bg-mauve/25" />
                    </div>
                  </div>
                ))
              : items.map((item, index) => (
                  <motion.article
                    key={`${item.sectionSlug}-${item.slug}`}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: (index % 4) * 0.06 }}
                    className={`group overflow-hidden ${panelEdge}`}
                  >
                    <Link href={itemHref(item)} className="block">
                      <div className="aspect-[0.9] overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="nubi-photo nubi-crop-centre transition duration-700 group-hover:scale-105"
                        />
                      </div>

                      {/* Le numéro est la seule tache de couleur du cartouche :
                          il se lit sous la planche, pas dessus. */}
                      <div className="p-6">
                        <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-violet-clair">
                          0{index + 1}
                        </span>

                        <h3 className="mt-4 font-revolve text-[clamp(1.7rem,2.4vw,2.2rem)] leading-none tracking-[-0.02em] transition-colors duration-500 group-hover:text-violet-clair">
                          {item.name}
                        </h3>

                        <p className="mt-5 min-h-[75px] text-sm leading-7 text-mauve-clair/75">
                          {item.description}
                        </p>

                        <div className="mt-6 flex items-center justify-between border-t border-mauve/25 pt-5">
                          <span className="text-sm text-blanc">
                            {item.categoryLabel}
                          </span>

                          <ArrowUpRight
                            size={20}
                            className="text-mauve-clair/75 transition group-hover:rotate-45 group-hover:text-violet-clair"
                          />
                        </div>
                      </div>
                    </Link>
                  </motion.article>
                ))}
          </div>

          <div className="mt-16 flex justify-center">
            <UnderlineLink href={FULL_MENU_URL} surface="profond" tone="brand">
              {t.ui.fullMenu}
            </UnderlineLink>
          </div>
        </div>
      </section>

      {/* =========================================================
          LA SOIRÉE — filmée de face, titre sous la planche
      ========================================================== */}

      <section className="border-t border-mauve/25 py-28 md:py-36">
        <div className="nubi-shell nubi-vue">
          <Plate
            alt={t.club.feelLine1}
            focus="centre"
            height="h-[46vh] max-h-[580px] min-h-[260px] md:h-[64vh]"
            src={NUBI_IMAGES.soireeNeon6}
            surface="profond"
          />

          <div className="mt-14 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <Display
              surface="profond"
              className="text-[clamp(2.6rem,6.5vw,5.5rem)]"
            >
              {t.club.feelLine1}
              <br />
              {t.club.feelLine2}
              <span className="text-violet-clair">{t.club.feelLine3}</span>
            </Display>

            <span className="text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75">
              <span className="font-revolve text-violet-clair">
                {t.club.feelBrand}
              </span>{" "}
              {t.club.feelCotonou}
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================
          GALERIE — la mosaïque, duotone violet
      ========================================================== */}

      <section
        id="gallery"
        className="relative overflow-hidden border-t border-mauve/25 py-28 md:py-40"
      >
        <div className="nubi-shell nubi-vue relative z-10">
          <div className="mb-20 flex items-end justify-between">
            <SectionHeading
              eyebrow={t.club.galleryEyebrow}
              title={t.club.galleryTitle}
              accent={t.club.galleryAccent}
              surface="profond"
              tone="brand"
            />

            <a
              href={CONTACT.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label={t.club.galleryInstagramAria}
              className="text-mauve-clair/75 transition-colors duration-500 hover:text-violet-clair"
            >
              <Instagram size={35} />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-5">
            {isGalleryLoading
              ? galleryCells.map((cellClasses, index) => (
                  <div
                    key={`skeleton-${index}`}
                    className={`animate-pulse rounded-carte border border-mauve/25 bg-mauve/20 ${cellClasses}`}
                  />
                ))
              : galleryCells.map((cellClasses, index) => (
                  <div
                    key={photo(index)}
                    className={`group relative overflow-hidden rounded-carte border border-mauve/25 transition-colors duration-500 hover:border-violet-clair/55 ${cellClasses}`}
                  >
                    <img
                      src={photo(index)}
                      alt=""
                      className="nubi-photo nubi-crop-haut transition duration-700 group-hover:scale-105"
                    />

                    {/* Duotone : du violet dans les ombres. Il s'efface au
                        survol et la photo reprend sa couleur. */}
                    <div className="pointer-events-none absolute inset-0 bg-violet-profond/55 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-0" />

                    <div className="pointer-events-none absolute inset-0 bg-violet/15 mix-blend-screen transition-opacity duration-700 group-hover:opacity-0" />
                  </div>
                ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          RÉSERVER — le violet profond, seule nappe pleine de la page
      ========================================================== */}

      <section
        id="book"
        className="relative overflow-hidden border-t border-violet/35 bg-violet-profond py-28 md:py-40"
      >
        <div className="nubi-shell nubi-vue relative z-10">
          <div className="grid gap-14 md:grid-cols-[1fr_0.7fr] md:items-end">
            <div>
              <Eyebrow tone="brand" className="mb-6">
                {t.club.bookEyebrow}
              </Eyebrow>

              <Display className="text-[clamp(2.6rem,6.5vw,5.5rem)]">
                {t.club.bookLine1}
                <br />
                {t.club.bookLine2}
                <span className="text-violet-clair">{t.club.bookLine3}</span>
              </Display>
            </div>

            <div>
              <p className="mb-8 max-w-[450px] text-sm leading-7 text-mauve-clair/75">
                {t.club.bookLead}{" "}
                <span className="font-revolve text-violet-clair">
                  {t.club.bookBrand}
                </span>
                .
              </p>

              <Link
                href="/book"
                className="group inline-flex items-center gap-4 rounded-full border border-violet-clair bg-violet-clair px-8 py-4 text-[10px] font-medium uppercase tracking-[0.25em] text-encre transition-all duration-500 hover:border-blanc hover:bg-blanc"
              >
                <CalendarDays size={20} />
                {t.ui.reserveTable}

                <ArrowRight
                  size={20}
                  className="transition-transform duration-500 group-hover:translate-x-2"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          S'Y RENDRE
      ========================================================== */}

      <section
        id="location"
        className="relative overflow-hidden border-t border-mauve/25 py-28 md:py-40"
      >
        <div className="nubi-shell nubi-vue relative z-10">
          <div className="nubi-cascade grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <Eyebrow surface="profond" rule tone="brand" className="mb-6">
                {t.club.findEyebrow}
              </Eyebrow>

              <Display
                surface="profond"
                className="text-[clamp(2.6rem,6.5vw,5.5rem)]"
              >
                {t.club.findLine1}
                <br />
                {t.club.findLine2}
                <br />
                <span className="text-violet-clair">{t.club.findLine3}</span>
              </Display>
            </div>

            <div className={`p-8 md:p-12 ${panelEdge}`}>
              <div className="mb-10 flex h-16 w-16 items-center justify-center rounded-champ bg-violet text-blanc">
                <MapPin size={28} strokeWidth={1.5} />
              </div>

              <h3 className="font-revolve text-3xl leading-none tracking-[-0.02em] text-blanc">
                {t.club.findCity}
              </h3>

              <p className="mt-3 max-w-[400px] text-sm leading-7 text-mauve-clair/75">
                {t.club.findLeadBefore}{" "}
                <span className="font-revolve text-violet-clair">
                  {t.club.findBrand}
                </span>{" "}
                {t.club.findLeadAu} {CONTACT.address.district},{" "}
                {CONTACT.address.street}, {t.club.findLeadAfter}
              </p>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-10 inline-flex items-center gap-3 border-b border-violet-clair/40 pb-2 text-[10px] font-medium uppercase tracking-[0.25em] text-violet-clair transition-colors duration-500 hover:border-violet-clair"
              >
                {t.club.findDirections}
                <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <ReserveBanner
        eyebrow={t.club.bannerEyebrow}
        title={t.club.bannerTitle}
        accent={t.club.bannerAccent}
        lead={t.club.bannerLead}
        tone="brand"
        ctaTone="brand"
      />
    </main>
  );
}
