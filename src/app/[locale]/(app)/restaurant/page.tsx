"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { Fragment, useEffect, useState } from "react";
import { FULL_MENU_URL } from "@/lib/nubi/brand";
import { NUBI_IMAGES, TABLE_GALLERY } from "@/lib/nubi/images";
import { itemHref, menuSections, type MenuSection } from "@/lib/nubi/menu";
import {
  fetchGallery,
  fetchMenu,
  type ApiGalleryAlbum,
} from "@/lib/nubi/api";
import {
  CtaPair,
  Display,
  Eyebrow,
  PageHero,
  Plate,
  ReserveBanner,
  UnderlineLink,
} from "@/components/nubi-ui";

/* Repli local : les mêmes données que le seed, le temps de la réponse
   de l'API (et si elle ne répond pas). Aucune ligne inventée ici. */
const FALLBACK_SECTIONS: MenuSection[] = menuSections.filter(
  (section) => section.slug === "la-table"
);

const FALLBACK_GALLERY: string[] = [...TABLE_GALLERY];

/* Le restaurant n'expose que quatre références : la suite de la carte se lit
   sur le site du bar. */
const CARTE_LIMIT = 4;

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
  const carteItems = carteSections
    .flatMap((section) => section.items)
    .slice(0, CARTE_LIMIT);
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
    <main className="min-h-screen overflow-hidden bg-blanc text-encre">
      {/* La page du restaurant gastro se lit sur le jour : blanc et marbre,
          le rouge des tables en signal, le violet de la maison en réponse,
          et deux bandes d'encre seulement — le manifeste et la salle. */}

      {/* =========================================================
          HERO — la grande table, posée sur le jour
      ========================================================== */}

      <PageHero
        accent={t.restaurant.heroAccent}
        cta={t.ui.reserveTable}
        ctaHref="/book"
        eyebrow={t.restaurant.heroEyebrow}
        focus="centre"
        image={NUBI_IMAGES.evenementGrandeTable}
        imageAlt={t.restaurant.heroTitle}
        lead={t.restaurant.heroLead}
        secondary={t.ui.viewCarte}
        secondaryHref="/carte"
        title={t.restaurant.heroTitle}
        scrim="clair"
        tone="rouge"
        ctaTone="brand"
        footer={
          <>
            <span>{t.restaurant.heroAddress}</span>
            <span>{t.restaurant.heroScroll}</span>
          </>
        }
      />

      {/* =========================================================
          MANIFESTE — la seule entrée sombre, pour planter le décor
      ========================================================== */}

      <section className="nubi-voile py-32 md:py-44">
        <div className="nubi-shell nubi-vue">
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Eyebrow tone="brand" surface="clair" rule>
                {t.restaurant.manifestoEyebrow}
              </Eyebrow>

              <Display
                surface="clair"
                className="mt-7 text-[clamp(2.4rem,6vw,5.4rem)]"
              >
                {t.restaurant.manifestoTitle}
                <br />
                <span className="text-rouge-clair">
                  {t.restaurant.manifestoAccent}
                </span>
              </Display>
            </div>

            <div className="flex items-end lg:col-span-5">
              <div>
                <p className="text-sm leading-8 text-encre/70">
                  {t.restaurant.manifestoLeadOne}
                </p>

                <p className="mt-6 text-sm leading-8 text-encre/70">
                  {t.restaurant.manifestoLeadTwo}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          TROIS PRINCIPES — trois planches, la légende dessous
      ========================================================== */}

      <section className="bg-blanc py-28 text-encre md:py-36">
        <div className="nubi-shell nubi-vue">
          <div className="nubi-cascade grid gap-14 md:grid-cols-3 md:gap-8">
            {dishes.map((item) => (
              <div key={item.number}>
                <Plate
                  alt={item.title}
                  focus="bas"
                  height="aspect-[4/5]"
                  src={item.image}
                  surface="clair"
                />

                <div className="mt-7 flex items-center gap-3">
                  <span className="text-[10px] tracking-[0.25em] text-rouge-vin">
                    [{item.number}]
                  </span>

                  <span className="h-px w-8 bg-rouge-vin" />
                </div>

                <h3 className="mt-5 font-revolve text-[clamp(1.9rem,2.8vw,2.6rem)] leading-[0.92] tracking-[-0.02em] text-encre">
                  {item.title}
                </h3>

                <p className="mt-5 text-sm leading-7 text-encre/70">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          PLAT SIGNATURE — la glace posée sur le marbre
      ========================================================== */}

      <section className="bg-perle py-28 text-encre md:py-36">
        <div className="nubi-shell nubi-vue">
          <div className="nubi-glass-jour rounded-cadre px-7 py-12 md:px-10 md:py-14">
            <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-6">
                <Plate
                  alt={t.restaurant.dishTitleOne}
                  caption={
                    <>
                      <span>{t.restaurant.dishTag}</span>
                      <span>Cotonou</span>
                    </>
                  }
                  focus="centre"
                  height="aspect-[4/5]"
                  src={NUBI_IMAGES.plats.calamars}
                  surface="perle"
                />
              </div>

              <div className="lg:col-span-5 lg:col-start-8">
                <Eyebrow tone="rouge" surface="perle" rule>
                  {t.restaurant.dishEyebrow}
                </Eyebrow>

                <Display surface="perle" className="mt-7 text-[clamp(2.4rem,6vw,5.4rem)]">
                  {t.restaurant.dishTitleOne}
                  <br />
                  {t.restaurant.dishTitleTwo}
                  <br />
                  <span className="text-violet-profond">
                    {t.restaurant.dishAccent}
                  </span>
                </Display>

                <p className="mt-9 max-w-md text-sm leading-8 text-encre/70">
                  {t.restaurant.dishLead}
                </p>

                <UnderlineLink
                  href="/carte"
                  surface="perle"
                  tone="rouge"
                  className="mt-10"
                >
                  {t.ui.viewCarte}
                </UnderlineLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          LA CARTE — la page de jour, lue sans efforts
      ========================================================== */}

      <section className="bg-blanc py-32 text-encre md:py-40">
        <div className="nubi-shell nubi-vue nubi-column">
          <div className="text-center">
            <Eyebrow surface="clair" tone="brand" className="justify-center">
              {t.restaurant.carteEyebrow}
            </Eyebrow>

            <Display
              surface="clair"
              className="mt-7 text-[clamp(2.6rem,7vw,6rem)]"
            >
              {t.restaurant.carteTitle}
            </Display>

            {carteSections[0]?.intro ? (
              <p className="mx-auto mt-7 max-w-lg text-sm leading-8 text-encre/70">
                {carteSections[0].intro}
              </p>
            ) : null}
          </div>

          <div className="mt-20 divide-y divide-encre/12 border-y border-encre/12">
            {isCarteLoading
              ? [0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className="grid grid-cols-1 gap-8 py-10 md:grid-cols-[80px_1fr_auto] md:items-center"
                  >
                    <span className="h-3 w-6 animate-pulse bg-encre/10" />

                    <div>
                      <span className="block h-9 w-2/3 max-w-[280px] animate-pulse bg-encre/10" />

                      <span className="mt-3 block h-4 w-3/4 max-w-[420px] animate-pulse bg-encre/10" />
                    </div>

                    <span className="hidden h-4 w-4 animate-pulse bg-encre/10 md:block" />
                  </div>
                ))
              : carteItems.map((item, index) => (
                  <Link
                    href={itemHref(item)}
                    key={`${item.sectionSlug}-${item.slug}`}
                    className="group grid grid-cols-1 gap-8 py-10 transition md:grid-cols-[80px_1fr_auto] md:items-center"
                  >
                    <span className="text-[10px] tracking-[0.2em] tabular-nums text-rouge-vin">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div>
                      <h3 className="font-revolve text-[clamp(1.8rem,3vw,2.4rem)] leading-none transition-colors duration-500 group-hover:text-rouge-vin">
                        {item.name}
                      </h3>

                      <p className="mt-3 max-w-lg text-sm leading-7 text-encre/70">
                        {item.description}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className="ml-5 text-xl text-encre/70 transition-transform duration-500 group-hover:translate-x-2"
                    >
                      →
                    </span>
                  </Link>
                ))}
          </div>

          <div className="mt-12 flex justify-center">
            <UnderlineLink
              href={FULL_MENU_URL}
              surface="clair"
              tone="rouge"
            >
              {t.ui.fullMenu}
            </UnderlineLink>
          </div>

          <div className="mt-14 flex justify-center">
            <CtaPair align="center" surface="clair" />
          </div>
        </div>
      </section>

      {/* =========================================================
          LA SALLE — la seconde bande d'encre, le cadre de la soirée
      ========================================================== */}

      <section className="nubi-voile py-28 text-blanc md:py-36">
        <div className="nubi-shell nubi-vue">
          <Plate
            alt={t.restaurant.placeTitle}
            focus="centre"
            height="h-[46vh] max-h-[560px] min-h-[260px] md:h-[64vh]"
            src={NUBI_IMAGES.salleLumiereBleue}
          />

          <div className="mt-14 grid gap-10 md:grid-cols-12 md:items-end md:gap-12">
            <div className="md:col-span-7">
              <Eyebrow tone="rouge" rule>
                {t.restaurant.placeEyebrow}
              </Eyebrow>

              <Display className="mt-7 text-[clamp(2.6rem,6.5vw,5.8rem)]">
                {t.restaurant.placeTitle}
                <br />
                <span className="text-violet-clair">
                  {t.restaurant.placeAccent}
                </span>
              </Display>
            </div>

            <p className="text-sm leading-8 text-mauve-clair/75 md:col-span-4 md:col-start-9">
              {t.restaurant.placeLead}
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          GALERIE — des planches, jamais de titre sur une photo
      ========================================================== */}

      <section className="bg-blanc py-28 text-encre md:py-36">
        <div className="nubi-shell nubi-vue">
          <div className="mb-16 grid gap-10 md:grid-cols-12 md:items-end md:gap-12">
            <div className="md:col-span-7">
              <Eyebrow surface="clair" tone="rouge" rule>
                {t.restaurant.galleryEyebrow}
              </Eyebrow>

              <Display
                surface="clair"
                className="mt-7 text-[clamp(2.4rem,5.6vw,5rem)]"
              >
                {t.restaurant.galleryTitle}
                <br />
                <span className="text-violet">
                  {t.restaurant.galleryAccent}
                </span>
              </Display>
            </div>

            <p className="text-sm leading-8 text-encre/70 md:col-span-4 md:col-start-9">
              {t.restaurant.galleryLead}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-12 md:gap-8">
            {isGalleryLoading ? (
              <Fragment>
                <div className="h-[520px] animate-pulse bg-encre/10 md:col-span-7" />

                <div className="grid gap-6 md:col-span-5 md:grid-cols-1 md:gap-8">
                  <div className="h-[248px] animate-pulse bg-encre/10" />
                  <div className="h-[248px] animate-pulse bg-encre/10" />
                </div>
              </Fragment>
            ) : (
              galleryRows.map((row, rowIndex) => (
                <Fragment key={rowIndex}>
                  <div className="md:col-span-7">
                    <Plate
                      alt={t.restaurant.galleryTitle}
                      height="h-[380px] md:h-[520px]"
                      imgClassName="transition-transform duration-1000 ease-out hover:scale-[1.04]"
                      src={row[0]}
                      surface="clair"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6 md:col-span-5 md:grid-cols-1 md:gap-8">
                    {row.slice(1).map((image) => (
                      <Plate
                        alt={t.restaurant.galleryTitle}
                        height="h-[184px] md:h-[248px]"
                        imgClassName="transition-transform duration-1000 ease-out hover:scale-[1.04]"
                        key={image}
                        src={image}
                        surface="clair"
                      />
                    ))}
                  </div>
                </Fragment>
              ))
            )}
          </div>
        </div>
      </section>

      <ReserveBanner
        accent={t.restaurant.reserveAccent}
        eyebrow={t.restaurant.reserveEyebrow}
        lead={t.restaurant.reserveLead}
        title={t.restaurant.reserveTitle}
        tone="brand"
      />
    </main>
  );
}
