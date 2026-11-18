"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Play,
  X,
} from "lucide-react";
import { NIGHT_GALLERY, NUBI_IMAGES } from "@/lib/nubi/images";
import { NUBI_VIDEO_CLUB } from "@/lib/nubi/media";
import { prixDuCocktail } from "@/lib/nubi/menu-prix";
import { COLORS, CONTACT } from "@/lib/nubi/brand";
import {
  menuSections,
  type MenuItem,
  type MenuSection,
} from "@/lib/nubi/menu";
import {
  fetchGallery,
  fetchMenu,
  type ApiGalleryAlbum,
} from "@/lib/nubi/api";
import { RendezVousDuLieu } from "@/app/(app)/components/lieu-extraits";
import { useAEvenements } from "@/lib/nubi/use-evenements";
import { Cta, Glow, UnderlineLink } from "@/app/(app)/components/nubi-ui";
import { Display, Eyebrow, SectionHeading } from "@/app/(app)/components/club-ui";
import { Instagram } from "@/app/(app)/components/marques";

import { Photo } from "@/components/photo";
const MENU_LIMIT = 6;

const FALLBACK_SECTIONS: MenuSection[] = menuSections.filter(
  (section) => section.slug === "cocktails"
);

const FALLBACK_GALLERY: string[] = [...NIGHT_GALLERY];

function menuImage(src: string, index: number) {
  return src || NIGHT_GALLERY[index % NIGHT_GALLERY.length];
}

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

const MEMES_PERSONNES = [
  ["soiree-robe-noire-bar", "soiree-bar-neon-2", "soiree-bar-neon-3", "soiree-bar-neon-4", "soiree-robe-noire-coupe-cocktail", "soiree-bar-neon-6"],
  ["bar-cocktails-neon", "bar-ambiance-rosees", "bar-lecture-menu-neon", "bar-neon-comptoir"],
];

function sansRepetition(urls: string[], total: number) {
  const groupeDe = (url: string) =>
    MEMES_PERSONNES.findIndex((groupe) => groupe.some((nom) => url.includes(nom)));
  const vus = new Set<number>();
  const gardees: string[] = [];
  for (const url of [...urls, ...NIGHT_GALLERY]) {
    if (gardees.includes(url)) continue;
    const groupe = groupeDe(url);
    if (groupe >= 0) {
      if (vus.has(groupe)) continue;
      vus.add(groupe);
    }
    gardees.push(url);
    if (gardees.length === total) break;
  }
  return gardees;
}

const galleryCells = [
  "col-span-2 aspect-[0.8] md:col-span-5 md:col-start-1 md:row-span-4 md:row-start-1 md:aspect-auto",
  "col-span-1 mt-10 aspect-square md:col-span-3 md:col-start-6 md:row-span-3 md:row-start-1 md:mt-0 md:aspect-auto",
  "col-span-1 aspect-[0.8] md:col-span-4 md:col-start-9 md:row-span-5 md:row-start-1 md:aspect-auto",
  "col-span-2 mt-4 aspect-[1.5] md:col-span-3 md:col-start-6 md:row-span-5 md:row-start-4 md:mt-0 md:aspect-auto",
  "col-span-1 aspect-[0.8] md:col-span-5 md:col-start-1 md:row-span-4 md:row-start-5 md:aspect-auto",
  "col-span-1 aspect-[0.8] md:col-span-4 md:col-start-9 md:row-span-3 md:row-start-6 md:aspect-auto",
];

const galleryCadre =
  "grid grid-cols-2 gap-3 md:h-[clamp(600px,72vw,1020px)] md:grid-cols-12 md:grid-rows-[repeat(8,minmax(0,1fr))] md:gap-5";

function StrangeWord({
  children,
  className = "",
  color = COLORS.or,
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
        className={`relative block ${outline ? "text-transparent" : "text-ivoire"}`}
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
  const aEvenements = useAEvenements("BOITE");
  const [carteSections, setCarteSections] = useState<MenuSection[] | null>(
    null
  );
  const [gallery, setGallery] = useState<string[] | null>(null);
  const [isCarteLoading, setIsCarteLoading] = useState(true);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);

  const [pisteEnLecture, setPisteEnLecture] = useState(false);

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
        const urls = sansRepetition(albumUrls(albums, 60), galleryCells.length);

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

    .filter((item) => prixDuCocktail(item.name) !== null)
    .slice(0, MENU_LIMIT);
  const images = gallery ?? FALLBACK_GALLERY;

  const photo = (index: number) =>
    images[index] || FALLBACK_GALLERY[index % FALLBACK_GALLERY.length];

  return (
    <main className="nubi-club bg-noir text-ivoire">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(24,56,45,0.28),transparent_35%)]" />

        <div className="absolute inset-0 opacity-[0.03] [background-image:linear-gradient(rgba(245,243,238,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(245,243,238,0.8)_1px,transparent_1px)] [background-size:70px_70px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(20,19,18,0.7)_100%)]" />
      </div>

      <section
        data-nubi-chrome="fronton"
        className="relative flex min-h-svh items-center overflow-hidden bg-noir pt-[88px]"
      >

        <div className="absolute inset-0">

          <video
            src="/videos/club-piste.mp4"
            poster={NUBI_IMAGES.nuitPisteFoule}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="h-full w-full object-cover object-[50%_60%]"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-noir/35 via-transparent to-transparent" />
        </div>

        <div className="nubi-shell relative z-10 w-full pt-4 pb-16 md:pt-28 md:pb-0">
          <div className="max-w-[1200px]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 flex md:mb-10 items-center gap-4"
            >
              <span className="h-2 w-2 bg-or" />

              <span className="text-[12px] font-medium uppercase tracking-[0.14em] text-ivoire/70">
                Cotonou · Bénin · Tous les jours
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="nubi-titre-club relative"
            >
              <div className="relative z-30">
                <StrangeWord
                  color={COLORS.or}
                  rotate={-2}
                  className="font-revolve text-[clamp(5.5rem,18vw,17rem)] leading-[0.72] tracking-[-0.04em]"
                >
                  NUBI
                </StrangeWord>
              </div>

              <div className="relative z-20 ml-[8vw] mt-3 md:ml-[10vw] md:mt-1">
                <StrangeWord
                  color={COLORS.lumiere}
                  outline
                  rotate={2}
                  className="font-revolve text-[clamp(4rem,11vw,10rem)] leading-[0.75] tracking-[-0.03em]"
                >

                  AFTER
                </StrangeWord>
              </div>

              <div className="relative z-30 mt-2 md:ml-[4vw]">
                <StrangeWord
                  color={COLORS.ivoireEteint}
                  rotate={-1}
                  className="font-revolve text-[clamp(5rem,14vw,13rem)] leading-[0.7] tracking-[-0.035em]"
                >
                  DARK
                </StrangeWord>
              </div>

            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 flex max-w-[750px] md:mt-12 flex-col gap-7 md:flex-row md:items-end"
            >
              <p className="max-w-[500px] text-sm leading-7 text-ivoire/60 md:text-base">
                Un lieu où la cuisine, les cocktails, la musique et les nuits
                de Cotonou se rencontrent.
              </p>

              <Cta href="/book" variant="pleine">
                Entrer dans la nuit
              </Cta>
            </motion.div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
          <ArrowDown className="text-ivoire/60" />
        </div>
      </section>

      <section
        id="carte"
        className="relative overflow-hidden border-y border-ivoire/15 bg-noir-profond pb-16 pt-28 md:pb-24 md:pt-44"
      >
        <Glow color={COLORS.lumiere} opacity="10" size={450} className="left-[-15%] top-[20%]" />

        <div className="nubi-shell relative z-10">
          <div className="mb-16 flex flex-col justify-between gap-8 md:mb-20 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="La carte"
              title="LA"
              accent="CARTE."
              tone="or"
            />

            <div className="max-w-[350px]">
              {sections[0]?.intro ? (
                <p className="text-sm leading-7 text-ivoire/50">
                  {sections[0].intro}
                </p>
              ) : null}

              <UnderlineLink href="/carte" className="mt-7">
                Voir la carte
              </UnderlineLink>
            </div>
          </div>

          <div className="grid gap-6 max-md:[&>article:nth-child(n+4)]:hidden md:grid-cols-3">
            {isCarteLoading
              ? [0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className={`border border-ivoire/10 bg-noir ${
                      row % 3 === 1 ? "md:-translate-y-10" : ""
                    }`}
                  >
                    <div className="aspect-[0.9] animate-pulse bg-noir-profond" />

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
                    className={`group relative overflow-hidden border border-ivoire/10 bg-noir transition-all duration-500 hover:border-or ${
                      index % 3 === 1 ? "md:-translate-y-10" : ""
                    }`}
                  >

                    <div className="relative aspect-[0.9] overflow-hidden">
                      <Photo
                        src={menuImage(item.image, index)}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        fill
                        sizes="(min-width: 1024px) 50vw, 100vw"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-noir/55 via-transparent to-transparent" />

                      <div className="absolute bottom-5 left-5 right-5">
                        <h3 className="font-revolve text-4xl leading-none tracking-[-0.02em] text-ivoire md:text-5xl">
                          {item.name}
                        </h3>
                      </div>
                    </div>

                    <div className="p-6">
                      <p className="min-h-[75px] text-sm leading-7 text-ivoire/50">
                        {item.description}
                      </p>

                      <div className="mt-6 flex items-baseline justify-between gap-4 border-t border-ivoire/10 pt-5">
                        <span className="text-sm text-ivoire">
                          {item.categoryLabel}
                        </span>

                        {prixDuCocktail(item.name) ? (
                          <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-ivoire">
                            {prixDuCocktail(item.name)}
                            <span className="ml-1 text-[12px] font-normal tracking-wide text-ivoire/70">FCFA</span>
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </motion.article>
                ))}
          </div>
        </div>
      </section>

      <section className="relative min-h-[80vh] overflow-hidden">

        <Photo
          src={NUBI_IMAGES.nuitCouplesFaceFacade}
          alt="Des couples face à la façade illuminée du NUBI"
          className={` absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${pisteEnLecture ? "opacity-0" : "opacity-100"} `}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
        />

        {pisteEnLecture && NUBI_VIDEO_CLUB ? (
          <video
            src={NUBI_VIDEO_CLUB}
            poster={NUBI_IMAGES.nuitCouplesFaceFacade}
            className="absolute inset-0 h-full w-full bg-noir object-cover"
            autoPlay
            playsInline
            loop
            controls
          />
        ) : null}

        <div
          className={`
            absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t
            from-noir/25 to-transparent
            transition-opacity duration-500
            ${pisteEnLecture ? "opacity-0" : "opacity-100"}
          `}
        />

        {pisteEnLecture ? (
          <button
            type="button"
            onClick={() => setPisteEnLecture(false)}
            aria-label="Fermer la lecture"
            className="
              absolute right-6 top-6 z-20
              flex h-12 w-12 items-center justify-center
              rounded-full border border-ivoire/25 bg-noir/60
              text-ivoire
              transition-colors duration-300 hover:border-or hover:text-or
              md:right-10 md:top-10
            "
          >
            <X size={20} />
          </button>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.button
              type="button"
              onClick={() => setPisteEnLecture(true)}
              aria-label="Lire la vidéo de la piste"
              whileHover={{
                scale: 1.08,
                rotate: 8,
              }}
              className="group flex h-36 w-36 cursor-pointer items-center justify-center rounded-full bg-or shadow-[0_0_80px_rgba(139,23,212,0.5)] md:h-48 md:w-48"
            >
              <Play fill="currentColor" className="ml-2 text-noir" size={45} />
            </motion.button>
          </div>
        )}

        <div
          className={`
            absolute bottom-8 left-0 right-0 md:bottom-10
            transition-opacity duration-500
            ${pisteEnLecture ? "pointer-events-none opacity-0" : "opacity-100"}
          `}
        >
          <div className="nubi-shell">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <Display className="text-[min(clamp(2.1rem,4.6vw,4.1rem),var(--nubi-plainte))]">
                RESSENTEZ
                <br />
                LA<span className="text-lumiere"> NUIT.</span>
              </Display>

              <span className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
                NUBI / Cotonou
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        id="gallery"
        className="relative overflow-hidden border-t border-ivoire/20 py-28 md:py-44"
      >
        <Glow color={COLORS.lumiere} opacity="12" size={400} className="right-[-10%] top-[10%]" />

        <div className="nubi-shell relative z-10">
          <div className="mb-20 flex items-end justify-between">
            <SectionHeading
              eyebrow="L'expérience"
              title="LES NUITS"
              accent="NUBI."
              tone="lumiere"
            />

            <a
              href={CONTACT.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram NUBI"
              className="text-ivoire/60 transition-colors duration-500 hover:text-or"
            >
              <Instagram size={35} />
            </a>
          </div>

          <div className={galleryCadre}>
            {isGalleryLoading
              ? galleryCells.map((cellClasses, index) => (
                  <div
                    key={`skeleton-${index}`}
                    className={`animate-pulse border border-ivoire/10 bg-noir-profond ${cellClasses}`}
                  />
                ))
              : galleryCells.map((cellClasses, index) => (
                  <div
                    key={photo(index)}
                    className={`relative overflow-hidden border border-ivoire/10 transition-colors duration-500 hover:border-or ${cellClasses}`}
                  >
                    <Photo
                      src={photo(index)}
                      alt={`La boîte du NUBI en soirée, image ${index + 1} sur ${galleryCells.length}`}
                      className="h-full w-full object-cover transition duration-700 hover:scale-105"
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                    />
                  </div>
                ))}
          </div>
        </div>
      </section>

      <section
        id="book"
        className="relative overflow-hidden border-t border-ivoire/20 bg-vert py-28 md:py-44"
      >
        <div className="nubi-shell relative z-10">
          <div className="grid gap-14 md:grid-cols-[1fr_0.7fr] md:items-end">
            <div>
              <Eyebrow tone="lumiere" className="mb-6">
                Réservez votre nuit
              </Eyebrow>

              <Display className="text-[min(clamp(2.1rem,4.6vw,4.1rem),var(--nubi-plainte))]">
                ON
                <br />
                Y VA<span className="text-or">.</span>
              </Display>
            </div>

            <div>
              <p className="mb-8 max-w-[450px] text-sm leading-7 text-ivoire/70">
                {aEvenements
                  ? "Une table, un groupe, une soirée. Les nuits s'annoncent à l'agenda : choisissez la vôtre et venez vivre NUBI."
                  : "Une table, un groupe, une soirée : réservez la vôtre et venez vivre NUBI."}
              </p>

              <Link
                href={aEvenements ? "/blog" : "/book"}
                className="nubi-bouton group inline-flex items-center gap-4 px-8 py-5 text-[12px] font-medium uppercase tracking-[0.14em]"
              >
                <CalendarDays size={20} />
                {aEvenements ? "Voir l'agenda des soirées" : "Réserver une table"}

                <ArrowRight
                  size={20}
                  className="transition-transform duration-500 group-hover:translate-x-2"
                />
              </Link>
            </div>
          </div>

          <RendezVousDuLieu space="BOITE" limit={1} enCarte />
        </div>
      </section>

      <section
        id="location"
        className="relative overflow-hidden border-t border-ivoire/20 py-28 md:py-44"
      >
        <Glow color={COLORS.argent} opacity="12" size={400} className="bottom-[-20%] right-[-10%]" />

        <div className="nubi-shell relative z-10">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">

            <div className="relative aspect-[4/3] overflow-hidden border border-ivoire/10 md:aspect-auto md:h-[440px]">
              <Photo
                src={NUBI_IMAGES.nuitFacadeDanseurs}
                alt="Des invités dansent devant la façade illuminée du NUBI"
                className="absolute inset-0 h-full w-full object-cover object-[50%_70%]"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-noir/30 via-transparent to-transparent"
              />

              <Eyebrow tone="ivoire" className="absolute bottom-6 left-6 md:bottom-8 md:left-8">
                Trouver NUBI
              </Eyebrow>
            </div>

            <div className="relative overflow-hidden border border-ivoire/10 bg-noir-profond p-8 transition-all duration-500 hover:border-or md:p-12">
              <div className="mb-10 flex h-20 w-20 items-center justify-center bg-or text-white">
                <MapPin size={30} />
              </div>

              <h3 className="font-revolve text-3xl leading-none tracking-[-0.02em] text-ivoire">
                Cotonou
              </h3>

              <p className="mt-3 max-w-[400px] text-sm leading-7 text-ivoire/50">
                Retrouvez NUBI à{" "}
                {CONTACT.address.district}, {CONTACT.address.street}, pour vos
                soirées, dîners et événements.
              </p>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-10 inline-flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.14em] text-or transition-colors duration-500 hover:text-lumiere"
              >
                Voir l&apos;itinéraire
                <ArrowUpRight size={18} />
              </a>

            </div>
          </div>
        </div>
      </section>

    </main>
  );
}
