"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { Fragment, useEffect, useState } from "react";
import { NUBI_IMAGES, TABLE_GALLERY } from "@/lib/nubi/images";
import { itemHref, menuSections, type MenuSection } from "@/lib/nubi/menu";
import {
  fetchGallery,
  fetchMenu,
  type ApiGalleryAlbum,
} from "@/lib/nubi/api";

/* Repli local : les mêmes données que le seed, le temps de la réponse
   de l'API (et si elle ne répond pas). Aucune ligne inventée ici. */
const FALLBACK_SECTIONS: MenuSection[] = menuSections.filter(
  (section) => section.slug === "la-table"
);

const FALLBACK_GALLERY: string[] = [...TABLE_GALLERY];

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

/* La galerie est une suite de trios : une grande cellule + deux hautes. */
const GALLERY_CHUNK = 3;

function chunk(rows: string[], size: number) {
  const groups: string[][] = [];

  for (let start = 0; start < rows.length; start += size) {
    const group = rows.slice(start, start + size);

    groups.push(group.length === size ? group : []);
  }

  return groups.filter((group) => group.length > 0);
}

export default function GastronomicPage() {
  const { t } = useI18n();

  const [sections, setSections] = useState<MenuSection[] | null>(null);
  const [gallery, setGallery] = useState<string[] | null>(null);
  const [isCarteLoading, setIsCarteLoading] = useState(true);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetchMenu("RESTAURANT")
      .then((payload) => {
        if (!cancelled && payload.length > 0) {
          setSections(payload);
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

    fetchGallery("RESTAURANT")
      .then((albums) => {
        const urls = albumUrls(albums, 6);

        if (!cancelled && urls.length >= GALLERY_CHUNK) {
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

  const carteSections = sections ?? FALLBACK_SECTIONS;
  const carteItems = carteSections.flatMap((section) => section.items);
  const galleryRows = chunk(gallery ?? FALLBACK_GALLERY, GALLERY_CHUNK);

  const dishes = [
    {
      number: "01",
      title: t.restaurant.principle1Title,
      text: t.restaurant.principle1Text,
      image: NUBI_IMAGES.plats.poissonBraise,
    },
    {
      number: "02",
      title: t.restaurant.principle2Title,
      text: t.restaurant.principle2Text,
      image: NUBI_IMAGES.plats.pouletGrille,
    },
    {
      number: "03",
      title: t.restaurant.principle3Title,
      text: t.restaurant.principle3Text,
      image: NUBI_IMAGES.plats.brochettes,
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#1C1B1A] text-[#F5F3EE]">
      {/* =========================================================
          NAVIGATION
      ========================================================= */}

      
      {/* =========================================================
          HERO
      ========================================================= */}

      <section className="relative min-h-screen overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={NUBI_IMAGES.evenementGrandeTable}
            alt=""
            className="h-full w-full object-cover"
          />

          {/* Dark atmosphere */}
          <div className="absolute inset-0 bg-black/55" />

          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/30 to-black/10" />

          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B1A] via-transparent to-black/30" />

          {/* Red atmospheric glow */}
          <div className="absolute -left-40 top-1/3 h-[500px] w-[500px] rounded-full bg-[#5E1820]/20 blur-[140px]" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-screen max-w-[1500px] flex-col justify-end px-5 pb-16 pt-32 md:px-10 md:pb-20">
          <div className="max-w-6xl">
            <div className="mb-8 flex items-center gap-4">
              <span className="h-px w-14 bg-[#9D3C45]" />

              <span className="text-[9px] uppercase tracking-[0.3em] text-white/60">
                {t.restaurant.heroEyebrow}
              </span>
            </div>

            <h1 className="font-revolve text-[76px] leading-[0.82] tracking-[-0.035em] text-white sm:text-[100px] md:text-[150px] lg:text-[190px]">
              {t.restaurant.heroTitle}
              <br />
              <span className="text-[#A9444E]">{t.restaurant.heroAccent}</span>
            </h1>

            <div className="mt-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <p className="max-w-md text-[14px] leading-7 text-white/60">
                {t.restaurant.heroLead}
              </p>

              <Link
                href="/book"
                className="flex h-14 w-fit items-center justify-center bg-[#F5F3EE] px-8 text-[9px] uppercase tracking-[0.22em] text-[#1C1B1A] transition hover:bg-[#A9444E] hover:text-white"
              >
                {t.ui.reserveTable}
              </Link>
            </div>
          </div>

          <div className="mt-16 flex items-end justify-between border-t border-white/10 pt-5">
            <span className="text-[8px] uppercase tracking-[0.25em] text-white/35">
              {t.restaurant.heroAddress}
            </span>

            <span className="hidden text-[8px] uppercase tracking-[0.25em] text-white/35 md:block">
              {t.restaurant.heroScroll}
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================
          MANIFESTO
      ========================================================= */}

      <section className="relative px-5 py-32 md:px-10 md:py-44">
        <div className="absolute right-0 top-0 h-[500px] w-[500px] rounded-full bg-[#53151D]/10 blur-[150px]" />

        <div className="relative mx-auto max-w-[1200px]">
          <div className="grid grid-cols-1 gap-20 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="mb-7 text-[9px] uppercase tracking-[0.3em] text-[#C15A65]">
                {t.restaurant.manifestoEyebrow}
              </p>

              <h2 className="font-revolve text-[55px] leading-[0.9] tracking-[-0.025em] md:text-[88px]">
                {t.restaurant.manifestoTitle}
                <br />
                <span className="text-[#A9444E]">
                  {t.restaurant.manifestoAccent}
                </span>
              </h2>
            </div>

            <div className="flex items-end lg:col-span-5">
              <div>
                <p className="text-[15px] leading-8 text-white/55">
                  {t.restaurant.manifestoLeadOne}
                </p>

                <p className="mt-6 text-[15px] leading-8 text-white/55">
                  {t.restaurant.manifestoLeadTwo}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          THREE PRINCIPLES
      ========================================================= */}

      <section className="border-y border-white/10 bg-[#141312]">
        <div className="grid grid-cols-1 md:grid-cols-3">
          {dishes.map((item, index) => (
            <div
              key={item.number}
              className={`group relative min-h-[620px] overflow-hidden border-white/10 ${
                index !== dishes.length - 1 ? "md:border-r" : ""
              }`}
            >
              <img
                src={item.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-35 grayscale transition duration-1000 group-hover:scale-105 group-hover:opacity-55 group-hover:grayscale-0"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B1A] via-[#1C1B1A]/40 to-transparent" />

              <div className="relative flex min-h-[620px] flex-col justify-between p-7 md:p-9">
                <span className="text-[9px] tracking-[0.25em] text-[#C15A65]">
                  [{item.number}]
                </span>

                <div>
                  <h3 className="font-revolve text-[48px] leading-none">
                    {item.title}
                  </h3>

                  <p className="mt-5 max-w-sm text-sm leading-7 text-white/55">
                    {item.text}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================
          FEATURE DISH
      ========================================================= */}

      <section className="px-5 py-32 md:px-10 md:py-44">
        <div className="mx-auto max-w-[1300px]">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20">
            <div className="relative order-2 aspect-[4/5] overflow-hidden lg:order-1 lg:col-span-6">
              <img
                src={NUBI_IMAGES.plats.calamars}
                alt=""
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

              <span className="absolute bottom-6 left-6 text-[8px] uppercase tracking-[0.25em] text-white/60">
                {t.restaurant.dishTag}
              </span>
            </div>

            <div className="flex flex-col justify-center lg:order-2 lg:col-span-6">
              <p className="mb-6 text-[9px] uppercase tracking-[0.3em] text-[#C15A65]">
                {t.restaurant.dishEyebrow}
              </p>

              <h2 className="font-revolve text-[58px] leading-[0.9] md:text-[90px]">
                {t.restaurant.dishTitleOne}
                <br />
                {t.restaurant.dishTitleTwo}
                <br />
                <span className="text-[#A9444E]">{t.restaurant.dishAccent}</span>
              </h2>

              <p className="mt-9 max-w-md text-[15px] leading-8 text-white/55">
                {t.restaurant.dishLead}
              </p>

              <Link
                href="/carte"
                className="mt-9 flex w-fit items-center gap-5 border-b border-white/20 pb-3 text-[9px] uppercase tracking-[0.22em] text-white transition hover:border-[#A9444E] hover:text-[#A9444E]"
              >
                {t.restaurant.dishCarteLink}
                <span>↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          MENU
      ========================================================= */}

      <section className="relative overflow-hidden bg-[#F5F3EE] px-5 py-32 text-[#1C1B1A] md:px-10 md:py-40">
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-[#A9444E]/10 blur-[120px]" />

        <div className="relative mx-auto max-w-[1100px]">
          <div className="text-center">
            <p className="text-[9px] uppercase tracking-[0.3em] text-[#7F3038]">
              {t.restaurant.carteEyebrow}
            </p>

            <h2 className="mt-6 font-revolve text-[58px] leading-none md:text-[90px]">
              {t.restaurant.carteTitle}
            </h2>

            {carteSections[0]?.intro ? (
              <p className="mx-auto mt-7 max-w-lg text-sm leading-7 text-black/50">
                {carteSections[0].intro}
              </p>
            ) : null}
          </div>

          <div className="mt-20 divide-y divide-black/15 border-y border-black/15">
            {isCarteLoading
              ? [0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className="grid grid-cols-1 gap-8 py-10 md:grid-cols-[80px_1fr_auto] md:items-center"
                  >
                    <span className="h-3 w-6 animate-pulse bg-black/10" />

                    <div>
                      <span className="block h-9 w-2/3 max-w-[280px] animate-pulse bg-black/10" />

                      <span className="mt-3 block h-4 w-3/4 max-w-[420px] animate-pulse bg-black/10" />
                    </div>

                    <span className="hidden h-4 w-4 animate-pulse bg-black/10 md:block" />
                  </div>
                ))
              : carteItems.map((item, index) => (
                  <Link
                    href={itemHref(item)}
                    key={`${item.sectionSlug}-${item.slug}`}
                    className="group grid grid-cols-1 gap-8 py-10 transition md:grid-cols-[80px_1fr_auto] md:items-center"
                  >
                    <span className="text-[9px] tracking-[0.2em] text-[#7F3038]">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div>
                      <h3 className="font-revolve text-[34px] md:text-[42px]">
                        {item.name}
                      </h3>

                      <p className="mt-3 max-w-lg text-sm leading-6 text-black/50">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-10 md:block md:text-right">
                      <span className="ml-5 text-xl transition group-hover:translate-x-2">
                        →
                      </span>
                    </div>
                  </Link>
                ))}
          </div>

          <div className="mt-14 flex justify-center">
            <Link
              href="/carte"
              className="inline-flex h-14 items-center justify-center bg-[#1C1B1A] px-10 text-[9px] uppercase tracking-[0.22em] text-[#F5F3EE] transition hover:bg-[#A9444E] hover:text-white"
            >
              {t.restaurant.carteFullLink}
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================
          THE PLACE
      ========================================================= */}

      <section className="relative min-h-[800px] overflow-hidden">
        <img
          src={NUBI_IMAGES.salleLumiereBleue}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[800px] max-w-[1500px] items-end px-5 pb-16 md:px-10 md:pb-20">
          <div className="max-w-3xl">
            <p className="mb-6 text-[9px] uppercase tracking-[0.3em] text-[#C15A65]">
              {t.restaurant.placeEyebrow}
            </p>

            <h2 className="font-revolve text-[58px] leading-[0.88] md:text-[100px]">
              {t.restaurant.placeTitle}
              <br />
              <span className="text-[#A9444E]">{t.restaurant.placeAccent}</span>
            </h2>

            <p className="mt-8 max-w-xl text-[15px] leading-8 text-white/55">
              {t.restaurant.placeLead}
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          GALLERY
      ========================================================= */}

      <section className="px-5 py-32 md:px-10 md:py-40">
        <div className="mx-auto max-w-[1300px]">
          <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="mb-5 text-[9px] uppercase tracking-[0.3em] text-[#C15A65]">
                {t.restaurant.galleryEyebrow}
              </p>

              <h2 className="font-revolve text-[55px] leading-none md:text-[82px]">
                {t.restaurant.galleryTitle}
                <br />
                <span className="text-[#A9444E]">
                  {t.restaurant.galleryAccent}
                </span>
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-white/45">
              {t.restaurant.galleryLead}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {isGalleryLoading
              ? [0].map((row) => (
                  <Fragment key={row}>
                    <div className="h-[560px] animate-pulse bg-white/10 md:col-span-7" />

                    <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
                      <div className="h-[270px] animate-pulse bg-white/10" />

                      <div className="h-[270px] animate-pulse bg-white/10" />
                    </div>
                  </Fragment>
                ))
              : galleryRows.map((row, rowIndex) => (
                  <Fragment key={rowIndex}>
                    <div className="h-[560px] overflow-hidden md:col-span-7">
                      <img
                        src={row[0]}
                        alt=""
                        className="h-full w-full object-cover transition duration-1000 hover:scale-105"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
                      {row.slice(1).map((image) => (
                        <div key={image} className="h-[270px] overflow-hidden">
                          <img
                            src={image}
                            alt=""
                            className="h-full w-full object-cover transition duration-1000 hover:scale-105"
                          />
                        </div>
                      ))}
                    </div>
                  </Fragment>
                ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          RESERVATION
      ========================================================= */}

      <section className="relative overflow-hidden border-t border-white/10 bg-[#141312] px-5 py-32 md:px-10 md:py-44">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#681923]/20 blur-[150px]" />

        <div className="relative mx-auto max-w-[1000px] text-center">
          <p className="text-[9px] uppercase tracking-[0.3em] text-[#C15A65]">
            {t.restaurant.reserveEyebrow}
          </p>

          <h2 className="mt-7 font-revolve text-[62px] leading-[0.88] md:text-[105px]">
            {t.restaurant.reserveTitle}
            <br />
            <span className="text-[#A9444E]">{t.restaurant.reserveAccent}</span>
          </h2>

          <p className="mx-auto mt-9 max-w-md text-sm leading-7 text-white/45">
            {t.restaurant.reserveLead}
          </p>

          <Link
            href="/book"
            className="mt-10 inline-flex h-14 items-center justify-center bg-[#F5F3EE] px-10 text-[9px] uppercase tracking-[0.22em] text-[#1C1B1A] transition hover:bg-[#A9444E] hover:text-white"
          >
            {t.ui.reserveTable}
          </Link>
        </div>
      </section>

      {/* =========================================================
          FOOTER MINIMAL
      ========================================================= */}

    </main>
  );
}