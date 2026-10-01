"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  InspectIcon as Instagram,
  MapPin,
  Sparkles,
} from "lucide-react";
import { NIGHT_GALLERY, NUBI_IMAGES } from "@/lib/nubi/images";
import { COLORS, CONTACT, FULL_MENU_URL } from "@/lib/nubi/brand";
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
  Cta,
  Display,
  Eyebrow,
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

/* Une seule palette d'univers pour les deux usages : les numéros des
   cartes et les chapiteaux. Le violet médium ne porte pas de
   texte : il reste réservé aux halos et aux contours. */
const clubAccents = [COLORS.violetClair, COLORS.ivoire, COLORS.ivoireEteint];

/* Sur les pastilles claires, la valeur profonde du néon et du violet
   porte seule : leurs versions claires disparaîtraient sur ivoire. */
const clubEncre = [COLORS.neonProfond, COLORS.violet, COLORS.nuitProfond];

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

const pills = [
  { number: "01", labelKey: "pillFood", color: clubEncre[0] },
  { number: "02", labelKey: "pillMusic", color: clubEncre[1] },
  { number: "03", labelKey: "pillPeople", color: clubEncre[2] },
] as const;

const galleryCells = [
  "col-span-2 aspect-[0.8] md:col-span-5",
  "col-span-1 mt-10 aspect-square md:col-span-3 md:mt-20",
  "col-span-1 aspect-[0.8] md:col-span-4",
  "col-span-2 mt-4 aspect-[1.5] md:col-span-4 md:-mt-16",
  "col-span-1 aspect-[0.8] md:col-span-4 md:mt-16",
  "col-span-1 aspect-[0.8] md:col-span-4",
];

function StrangeWord({
  children,
  className = "",
  color = COLORS.violetClair,
  outline = false,
  rotate = 0,
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
  outline?: boolean;
  rotate?: number;
}) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 30 }}
      animate={{
        opacity: 1,
        y: 0,
        rotate,
      }}
      transition={{
        duration: 0.8,
        ease: "easeOut",
      }}
      className={`relative block w-fit select-none ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute left-[7px] top-[5px] text-transparent opacity-70"
        style={{
          WebkitTextStroke: `2px ${color}`,
          filter: `drop-shadow(0 0 18px ${color})`,
        }}
      >
        {children}
      </span>

      <span
        aria-hidden="true"
        className="absolute left-[-6px] top-[-3px] opacity-70"
        style={{
          color: "transparent",
          WebkitTextStroke: `1px ${COLORS.ivoire}59`,
        }}
      >
        {children}
      </span>

      <span
        className={`relative block ${outline ? "text-transparent" : "text-blanc"}`}
        style={{
          WebkitTextStroke: outline ? `2px ${COLORS.ivoire}` : "0px transparent",
        }}
      >
        {children}
      </span>
    </motion.span>
  );
}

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
    <main className="bg-nuit text-blanc">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Les photos de la boîte ne sont pas grises : un bleu très sombre
            traversé de magenta. Le fond de page le reprend. */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,37,96,0.32),transparent_35%)]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(180,30,208,0.16),transparent_30%)]" />

        <div className="absolute inset-0 opacity-[0.03] [background-image:linear-gradient(rgba(245,243,238,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(245,243,238,0.8)_1px,transparent_1px)] [background-size:70px_70px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(8,12,27,0.72)_100%)]" />
      </div>

      <section className="relative overflow-hidden bg-nuit pb-24 pt-14 md:pb-32">
        {/* La file d'attente est pleine de visages : elle ouvre la page en
            planche, elle ne sert plus de fond au titre. */}
        <div className="nubi-shell relative z-10">
          <Plate
            alt={t.club.heroBrand}
            focus="centre"
            height="h-[36vh] max-h-[420px] min-h-[220px] md:h-[46vh]"
            src={NUBI_IMAGES.entreeFileDeNuit}
            surface="nuit"
          />
        </div>

        <motion.div
          animate={{
            rotate: 360,
            scale: [1, 1.04, 1],
          }}
          transition={{
            rotate: {
              duration: 25,
              repeat: Infinity,
              ease: "linear",
            },
            scale: {
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
          className="absolute right-[-80px] top-[18%] hidden h-[280px] w-[280px] rounded-full border border-mauve/40 md:block"
        >
          <div
            className="absolute left-1/2 top-[-8px] h-4 w-4 -translate-x-1/2 rounded-full bg-violet-clair shadow-[0_0_30px_var(--nubi-violet-clair)]"
            aria-hidden="true"
          />

          <div
            className="absolute bottom-[-8px] left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-violet-clair shadow-[0_0_30px_var(--nubi-violet-clair)]"
            aria-hidden="true"
          />

          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ivoire shadow-[0_0_20px_var(--nubi-blanc)]" />
        </motion.div>

        <div className="nubi-shell relative z-10 mt-16 md:mt-24">
          <div className="nubi-column relative mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-10 flex items-center gap-4"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-violet-clair shadow-[0_0_20px_var(--nubi-violet-clair)]" />

              <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-mauve-clair/75">
                {t.club.heroEyebrow}
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <div className="relative z-30">
                <StrangeWord
                  color={COLORS.violetClair}
                  rotate={-2}
                  className="font-revolve text-[clamp(5.5rem,18vw,17rem)] leading-[0.72] tracking-[-0.04em]"
                >
                  {t.club.heroBrand}
                </StrangeWord>
              </div>

              <div className="relative z-20 ml-[8vw] mt-3 md:ml-[10vw] md:mt-1">
                <StrangeWord
                  color={COLORS.violet}
                  outline
                  rotate={2}
                  className="font-revolve text-[clamp(4rem,11vw,10rem)] leading-[0.75] tracking-[-0.03em]"
                >
                  {t.club.heroAfter}
                </StrangeWord>
              </div>

              <div className="relative z-30 mt-2 md:ml-[4vw]">
                <StrangeWord
                  color={COLORS.ivoireEteint}
                  rotate={-1}
                  className="font-revolve text-[clamp(5rem,14vw,13rem)] leading-[0.7] tracking-[-0.035em]"
                >
                  {t.club.heroDark}
                </StrangeWord>

                <motion.span
                  animate={{
                    scale: [1, 1.4, 1],
                    opacity: [0.7, 1, 0.7],
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                  }}
                  className="absolute right-[-15px] top-1/2 hidden h-5 w-5 -translate-y-1/2 rounded-full bg-violet-clair shadow-[0_0_40px_var(--nubi-violet-clair)] md:block"
                  aria-hidden="true"
                />
              </div>

              <motion.div
                animate={{
                  rotate: [0, 180, 360],
                  x: [0, 10, 0],
                }}
                transition={{
                  duration: 12,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="absolute right-[18%] top-[25%] h-20 w-20 rounded-full border border-violet-clair md:h-28 md:w-28"
                aria-hidden="true"
              />

              <motion.div
                animate={{
                  y: [0, -15, 0],
                  rotate: [0, 20, 0],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute bottom-[4%] right-[25%] hidden h-5 w-5 bg-violet-clair shadow-[0_0_30px_var(--nubi-violet-clair)] md:block"
                aria-hidden="true"
              />

              <div
                className="absolute left-[48%] top-[14%] h-4 w-4 rounded-full bg-violet-clair shadow-[0_0_30px_var(--nubi-violet-clair)]"
                aria-hidden="true"
              />

              <div className="absolute bottom-[3%] right-[4%] hidden rotate-90 text-[9px] uppercase tracking-[0.4em] text-mauve-clair/75 md:block">
                {t.club.heroNoSleep}{" "}
                <span className="font-revolve">{t.club.heroBrand}</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-12 flex max-w-[750px] flex-col gap-7 md:flex-row md:items-end"
            >
              <p className="max-w-[500px] text-sm leading-7 text-mauve-clair/75 md:text-base">
                {t.club.heroLead}
              </p>

              <Cta href="/book" tone="brand">{t.club.heroCta}</Cta>
            </motion.div>
          </div>
        </div>

        <div className="absolute bottom-10 right-6 z-10 hidden md:block">
          <div className="flex items-center gap-4 [writing-mode:vertical-rl]">
            <span className="text-[10px] uppercase tracking-[0.35em] text-mauve-clair/75">
              {t.club.heroSide}
            </span>

            <span className="h-20 w-px bg-gradient-to-b from-transparent via-ivoire/50 to-transparent" />
          </div>
        </div>

        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
        >
          <ArrowDown className="text-mauve-clair/75" />
        </motion.div>
      </section>

      {/* Bandeau défilé à la couleur réelle de l'enseigne. */}
      <section className="relative z-10 overflow-hidden border-y border-nuit/40 bg-neon py-5 text-encre">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            duration: 18,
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
                      item === "NUBI" ? "font-revolve" : ""
                    }`}
                  >
                    {item}
                  </span>

                  <Sparkles size={24} />
                </div>
              ))}
            </div>
          ))}
        </motion.div>
      </section>

      <section className="relative overflow-hidden py-28 md:py-40">

        <div className="nubi-shell relative z-10">
          <div className="grid gap-16 md:grid-cols-[0.7fr_1.3fr] md:items-center">
            <div>
              <div className="mb-6 flex items-center gap-4">
                <span className="h-2 w-2 rounded-full bg-violet-clair shadow-[0_0_25px_var(--nubi-violet-clair)]" />

                <Eyebrow tone="ivoire">{t.club.aboutEyebrow}</Eyebrow>
              </div>

              <Display className="text-[clamp(2.6rem,6.5vw,5.5rem)]">
                {t.club.aboutLine1}
                <br />
                {t.club.aboutLine2}
                <br />
                <span className="text-violet-clair">{t.club.aboutLine3}</span>
              </Display>
            </div>

            <div>
              <p className="max-w-[850px] font-revolve text-3xl leading-[1.05] tracking-[-0.02em] text-blanc md:text-5xl">
                <span className="font-revolve">{t.club.aboutBrand}</span>
                {" "}
                {t.club.aboutLead}{" "}
                <span className="text-violet-clair">{t.club.aboutLeadAccent}</span>
              </p>

              <div className="mt-12 grid gap-4 md:grid-cols-3">
                {pills.map((pill) => (
                  <div
                    key={pill.number}
                    className="relative overflow-hidden border border-transparent bg-ivoire p-6 transition-all duration-500 hover:bg-sable"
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
                      {t.club[pill.labelKey]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="carte"
        className="relative overflow-hidden border-t border-mauve/25 bg-nuit-profond py-28 md:py-40"
      >

        <div className="nubi-shell relative z-10">
          <div className="mb-20 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading
              eyebrow={t.club.menuEyebrow}
              title={t.club.menuTitle}
              accent={t.club.menuAccent}
              tone="brand"
            />

            <div className="max-w-[350px]">
              {sections[0]?.intro ? (
                <p className="text-sm leading-7 text-mauve-clair/75">
                  {sections[0].intro}
                </p>
              ) : null}

              <UnderlineLink href="/carte" tone="brand" className="mt-7">
                {t.ui.viewCarte}
              </UnderlineLink>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {isCarteLoading
              ? [0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className={`border border-mauve/25 bg-nuit ${
                      row % 3 === 1 ? "md:-translate-y-10" : ""
                    }`}
                  >
                    <div className="aspect-[0.9] animate-pulse bg-nuit-profond" />

                    <div className="space-y-3 p-6">
                      <span className="block h-3 w-2/3 animate-pulse bg-ivoire/10" />

                      <span className="block h-3 w-full animate-pulse bg-ivoire/10" />
                    </div>
                  </div>
                ))
              : items.map((item, index) => (
                  <motion.article
                    key={`${item.sectionSlug}-${item.slug}`}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (index % 3) * 0.1 }}
                    whileHover={{
                      y: -12,
                      rotate: index % 3 === 1 ? -1 : 1,
                    }}
                    className={`group relative overflow-hidden border border-mauve/25 bg-nuit transition-all duration-500 hover:border-neon ${
                      index % 3 === 1 ? "md:-translate-y-10" : ""
                    }`}
                  >
                    <Link href={itemHref(item)} className="block">
                      <div className="aspect-[0.9] overflow-hidden">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="nubi-photo nubi-crop-centre transition duration-700 group-hover:scale-110"
                        />
                      </div>

                      {/* Le numéro est la seule tache de couleur du cartouche :
                          il se lit sous la planche, pas dessus. */}
                      <div className="p-6">
                        <span
                          className="text-[10px] font-medium uppercase tracking-[0.25em]"
                          style={{
                            color: clubAccents[index % clubAccents.length],
                          }}
                        >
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
            <UnderlineLink href={FULL_MENU_URL} newTab tone="brand">
              {t.ui.fullMenu}
            </UnderlineLink>
          </div>
        </div>
      </section>

      {/* La soirée est filmée de faces : le titre prend sa bande d'encre
          sous la planche, jamais par-dessus. */}
      <section className="bg-nuit py-28 md:py-36">
        <div className="nubi-shell">
          <Plate
            alt={t.club.feelLine1}
            focus="centre"
            height="h-[46vh] max-h-[580px] min-h-[260px] md:h-[64vh]"
            src={NUBI_IMAGES.soireeNeon6}
            surface="nuit"
          />

          <div className="mt-14 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <Display
              surface="nuit"
              className="text-[clamp(2.6rem,6.5vw,5.5rem)]"
            >
              {t.club.feelLine1}
              <br />
              {t.club.feelLine2}
              <span className="text-violet-clair">{t.club.feelLine3}</span>
            </Display>

            <span className="text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75">
              <span className="font-revolve">{t.club.feelBrand}</span>{" "}
              {t.club.feelCotonou}
            </span>
          </div>
        </div>
      </section>

      <section
        id="gallery"
        className="relative overflow-hidden border-t border-mauve/25 py-28 md:py-40"
      >

        <div className="nubi-shell relative z-10">
          <div className="mb-20 flex items-end justify-between">
            <SectionHeading
              eyebrow={t.club.galleryEyebrow}
              title={t.club.galleryTitle}
              accent={t.club.galleryAccent}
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
                    className={`animate-pulse border border-mauve/25 bg-nuit-profond ${cellClasses}`}
                  />
                ))
              : galleryCells.map((cellClasses, index) => (
                  <div
                    key={photo(index)}
                    className={`group relative overflow-hidden border border-mauve/25 transition-colors duration-500 hover:border-neon ${cellClasses}`}
                  >
                    <img
                      src={photo(index)}
                      alt=""
                      className="nubi-photo nubi-crop-haut transition duration-700 group-hover:scale-105"
                    />

                    {/* Duotone : du violet dans les ombres, un soupçon de
                        néon dans les lumières. Il s'efface au survol et la
                        photo reprend sa couleur. */}
                    <div className="pointer-events-none absolute inset-0 bg-violet-profond/55 mix-blend-multiply transition-opacity duration-700 group-hover:opacity-0" />

                    <div className="pointer-events-none absolute inset-0 bg-neon/15 mix-blend-screen transition-opacity duration-700 group-hover:opacity-0" />
                  </div>
                ))}
          </div>
        </div>
      </section>

      <section
        id="book"
        className="relative overflow-hidden border-t border-mauve/25 bg-violet-profond py-28 md:py-40"
      >

        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{
            duration: 8,
            repeat: Infinity,
          }}
          className="absolute right-[-100px] top-[-100px] h-[350px] w-[350px] rounded-full border-[50px] border-violet-clair/40"
          aria-hidden="true"
        />

        <div className="nubi-shell relative z-10">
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
                <span className="font-revolve">{t.club.bookBrand}</span>.
              </p>

              <Link
                href="/book"
                className="group inline-flex items-center gap-4 border border-violet-clair bg-violet-clair px-8 py-5 text-[10px] font-medium uppercase tracking-[0.25em] text-encre transition-all duration-500 hover:border-violet hover:bg-violet hover:text-blanc"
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

      <section
        id="location"
        className="relative overflow-hidden border-t border-mauve/25 py-28 md:py-40"
      >

        <div className="nubi-shell relative z-10">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <Eyebrow rule tone="ivoire" className="mb-6">
                {t.club.findEyebrow}
              </Eyebrow>

              <Display className="text-[clamp(2.6rem,6.5vw,5.5rem)]">
                {t.club.findLine1}
                <br />
                {t.club.findLine2}
                <br />
                <span className="text-violet-clair">{t.club.findLine3}</span>
              </Display>
            </div>

            <div className="relative overflow-hidden border border-mauve/25 bg-nuit-profond p-8 transition-all duration-500 hover:border-neon md:p-12">
              <div className="mb-10 flex h-20 w-20 items-center justify-center rounded-full bg-violet-clair text-noir shadow-[0_0_40px_rgba(185,140,232,0.3)]">
                <MapPin size={30} />
              </div>

              <h3 className="font-revolve text-3xl leading-none tracking-[-0.02em] text-blanc">
                {t.club.findCity}
              </h3>

              <p className="mt-3 max-w-[400px] text-sm leading-7 text-mauve-clair/75">
                {t.club.findLeadBefore}{" "}
                <span className="font-revolve">{t.club.findBrand}</span>
                {" "}
                {t.club.findLeadAu} {CONTACT.address.district},{" "}
                {CONTACT.address.street}, {t.club.findLeadAfter}
              </p>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-10 inline-flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.25em] text-violet-clair transition-colors duration-500 hover:text-violet-clair"
              >
                {t.club.findDirections}
                <ArrowUpRight size={18} />
              </a>

              <div
                className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full border-[35px] border-violet-clair/10"
                aria-hidden="true"
              />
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
