"use client";

import { useEffect, useState } from "react";
import { ArrowDown, Martini, Sun, Waves } from "lucide-react";
import { NUBI_IMAGES, TERRACE_GALLERY } from "@/lib/nubi/images";
import { fetchGallery, type ApiGalleryAlbum } from "@/lib/nubi/api";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import {
  Cta,
  Display,
  Eyebrow,
  PageHero,
  Plate,
  ReserveBanner,
  UnderlineLink,
} from "@/components/nubi-ui";

/* Le repli local (mêmes fichiers que le seed de la galerie) garde la
   grille remplie tant que l'API ne répond pas. */
const FALLBACK_GALLERY: string[] = [...TERRACE_GALLERY];

function firstAlbumUrls(albums: ApiGalleryAlbum[]): string[] {
  const [album] = [...albums].sort(
    (left, right) => left.position - right.position
  );

  if (!album) {
    return [];
  }

  return [...album.images]
    .sort((left, right) => left.position - right.position)
    .map((image) => image.media?.url ?? "")
    .filter(Boolean);
}

export default function TerrassePage() {
  const { t } = useI18n();

  const [gallery, setGallery] = useState<string[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchGallery("TERRASSE")
      .then((albums) => {
        const urls = firstAlbumUrls(albums);

        if (!cancelled && urls.length > 0) {
          setGallery(urls);
        }
      })
      .catch(() => {
        /* FALLBACK_GALLERY prend le relais. */
      })
      .finally(() => {
        /* Sans réponse de l'API, le repli local reste à l'écran. */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const images = gallery ?? FALLBACK_GALLERY;

  const photo = (index: number) => images[index] ?? FALLBACK_GALLERY[index];

  const moments = [
    {
      number: "01",
      title: t.terrasse.moment1Title,
      label: t.terrasse.moment1Label,
      text: t.terrasse.moment1Text,
      Icon: Sun,
    },
    {
      number: "02",
      title: t.terrasse.moment2Title,
      label: t.terrasse.moment2Label,
      text: t.terrasse.moment2Text,
      Icon: Waves,
    },
    {
      number: "03",
      title: t.terrasse.moment3Title,
      label: t.terrasse.moment3Label,
      text: t.terrasse.moment3Text,
      Icon: Martini,
    },
  ];

  const palette = [
    {
      name: t.terrasse.palette1Name,
      text: t.terrasse.palette1Text,
      swatch: "bg-sable",
      edge: "border-encre/20",
    },
    {
      name: t.terrasse.palette2Name,
      text: t.terrasse.palette2Text,
      swatch: "bg-rouge",
      edge: "border-transparent",
    },
    {
      name: t.terrasse.palette3Name,
      text: t.terrasse.palette3Text,
      swatch: "bg-brique",
      edge: "border-transparent",
    },
  ];

  return (
    <main className="bg-encre text-blanc">
      {/* La photo du jour est claire : on la voile de sable et le titre
          s'écrit à l'encre, au lieu de noyer la lumière sous du noir. */}
      <PageHero
        image={NUBI_IMAGES.terrasseVueJour}
        eyebrow={t.terrasse.heroEyebrow}
        title={t.terrasse.heroTitle}
        accent={t.terrasse.heroAccent}
        lead={t.terrasse.heroLead}
        cta={t.ui.reserveTable}
        ctaHref="/book"
        secondary={t.ui.viewCarte}
        secondaryHref="/carte"
        tone="brand"
        scrim="clair"
        footer={
          <>
            <span>{t.terrasse.heroLocation}</span>
            <span className="hidden items-center gap-3 md:flex">
              {t.terrasse.heroDiscover}
              <ArrowDown className="h-3 w-3" />
            </span>
          </>
        }
      />

      {/* =========================================================
          L'ESPRIT — respiration claire
      ========================================================= */}

      <section className="border-t border-encre/12 bg-blanc py-32 text-encre md:py-40">
        <div className="nubi-shell">
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-24">
            <div className="lg:col-span-4">
              <Eyebrow tone="brand" surface="clair" rule>
                {t.terrasse.spiritEyebrow}
              </Eyebrow>

              <div className="mt-8 h-px w-16 bg-ciel-profond/40" />

              <p className="mt-8 max-w-xs text-sm leading-7 text-encre/70">
                {t.terrasse.spiritKicker}
              </p>

              <div className="mt-16 hidden text-[10px] uppercase tracking-[0.3em] lg:block">
                <span className="text-ciel-profond">01</span>
                <span className="mx-3 text-encre/40">/</span>
                <span className="text-encre/70">
                  {t.terrasse.spiritIndexLabel}
                </span>
              </div>
            </div>

            <div className="lg:col-span-8">
              <h2 className="font-revolve text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.86] tracking-[-0.02em] text-encre">
                {t.terrasse.spiritTitleOne}
                <br />
                <span className="text-ciel-profond">
                  {t.terrasse.spiritTitleTwo}
                </span>
                <br />
                <span className="text-encre/55">
                  {t.terrasse.spiritTitleThree}
                </span>
              </h2>

              <div className="mt-12 grid gap-8 border-t border-encre/12 pt-8 md:grid-cols-2">
                <p className="text-sm leading-7 text-encre/70">
                  {t.terrasse.spiritParagraphOne}
                </p>

                <p className="text-sm leading-7 text-encre/70">
                  {t.terrasse.spiritParagraphTwo}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          LES COULEURS DU LIEU — la palette prélevée dans les photos
      ========================================================= */}

      <section className="bg-sable py-28 text-encre md:py-36">
        <div className="nubi-shell">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
            <div className="lg:col-span-5">
              <Eyebrow tone="brand" surface="perle" rule>
                {t.terrasse.paletteEyebrow}
              </Eyebrow>

              <h2 className="mt-7 font-revolve text-[clamp(2.4rem,5.5vw,4.6rem)] leading-[0.88] tracking-[-0.02em] text-encre">
                {t.terrasse.paletteTitle}
                <br />
                <span className="text-ciel-profond">
                  {t.terrasse.paletteAccent}
                </span>
              </h2>
            </div>

            <div className="lg:col-span-7">
              <p className="max-w-md text-sm leading-7 text-encre/70">
                {t.terrasse.paletteLead}
              </p>

              <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-3">
                {palette.map((item) => (
                  <div key={item.name}>
                    <div
                      className={`h-24 w-full border ${item.edge} ${item.swatch}`}
                    />

                    <h3 className="mt-6 font-revolve text-2xl leading-none tracking-[-0.02em]">
                      {item.name}
                    </h3>

                    <p className="mt-4 text-[13px] leading-6 text-encre/70">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          LES MOMENTS — trois planches de jour, la légende dessous
      ========================================================== */}

      <section className="border-t border-mauve/25 bg-nuit pb-28 pt-20 md:pb-36 md:pt-28">
        <div className="nubi-shell">
          <Eyebrow surface="nuit" tone="brand" rule>
            {t.terrasse.momentsEyebrow}
          </Eyebrow>

          <div className="mt-6 grid gap-10 md:grid-cols-12 md:items-end md:gap-12">
            <Display
              surface="nuit"
              className="text-[clamp(2.6rem,6.5vw,5.5rem)] md:col-span-7"
            >
              {t.terrasse.momentsTitle}{" "}
              <span className="text-ciel-clair">{t.terrasse.momentsAccent}</span>
            </Display>

            <p className="text-sm leading-8 text-mauve-clair/75 md:col-span-4 md:col-start-9">
              {t.terrasse.momentsLead}
            </p>
          </div>

          <div className="mt-16 grid gap-14 md:grid-cols-3 md:gap-8">
            {moments.map((moment, index) => (
              <div key={moment.number}>
                <Plate
                  alt={moment.title}
                  focus="centre"
                  height="aspect-[4/5]"
                  src={photo(index)}
                  surface="nuit"
                />

                <div className="mt-7 flex items-center justify-between">
                  <span className="text-[10px] tracking-[0.25em] text-ciel-clair">
                    [{moment.number}]
                  </span>

                  <moment.Icon
                    aria-hidden="true"
                    className="h-5 w-5 text-ciel-clair"
                    strokeWidth={1}
                  />
                </div>

                <p className="mt-6 text-[10px] uppercase tracking-[0.28em] text-mauve-clair">
                  {moment.label}
                </p>

                <h3 className="mt-3 font-revolve text-[clamp(1.9rem,2.8vw,2.6rem)] leading-[0.92] tracking-[-0.02em]">
                  {moment.title}
                </h3>

                <p className="mt-5 text-sm leading-7 text-mauve-clair/75">
                  {moment.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          À CIEL OUVERT — le visuel signature, sa légende sur son bandeau
      ========================================================== */}

      <section className="bg-blanc py-32 text-encre md:py-40">
        <div className="nubi-shell">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <Plate
                alt={t.terrasse.atmosphereAlt}
                caption={
                  <>
                    <span>{t.terrasse.atmosphereLabel}</span>
                    <span>Cotonou</span>
                  </>
                }
                focus="centre"
                height="aspect-[4/5]"
                src={photo(3)}
                surface="clair"
              />
            </div>

            <div className="lg:col-span-5 lg:col-start-8">
              <Eyebrow tone="brand" surface="clair" rule>
                {t.terrasse.atmosphereEyebrow}
              </Eyebrow>

              <Display
                surface="clair"
                className="mt-7 text-[clamp(2.6rem,6.5vw,5.2rem)]"
              >
                {t.terrasse.atmosphereTitle}
              </Display>

              <p className="mt-9 max-w-md text-sm leading-8 text-encre/70">
                {t.terrasse.atmosphereLead}
              </p>

              <Cta href="/carte" variant="noir" className="mt-10">
                {t.ui.viewCarte}
              </Cta>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          RESTER UN PEU — la planche, puis le grès du sol
      ========================================================== */}

      <section className="bg-sable pb-3 pt-28 text-encre md:pb-5 md:pt-36">
        <div className="nubi-shell">
          <div className="grid gap-14 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-7">
              <Plate
                alt={t.terrasse.momentPhotoAlt}
                caption={
                  <>
                    <span>{t.terrasse.momentLabel}</span>
                    <span>{t.terrasse.momentTitle}</span>
                  </>
                }
                focus="centre"
                height="h-[380px] md:h-[560px]"
                src={photo(4)}
                surface="perle"
              />
            </div>

            <div className="md:col-span-4 md:col-start-9 md:pt-2">
              <Eyebrow surface="perle" tone="brand" rule>
                {t.terrasse.experienceLabel}
              </Eyebrow>

              <Display
                surface="perle"
                className="mt-7 text-[clamp(2.2rem,5vw,4rem)]"
              >
                {t.terrasse.experienceTitle}
                <br />
                <span className="text-ciel-profond">
                  {t.terrasse.experienceAccent}
                </span>
              </Display>

              <p className="mt-8 text-sm leading-8 text-encre/70">
                {t.terrasse.experienceLead}
              </p>

              <UnderlineLink
                href="/book"
                surface="perle"
                tone="brand"
                className="mt-9"
              >
                {t.ui.reserveTable}
              </UnderlineLink>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          LA JOURNÉE AUTREMENT — respiration claire
      ========================================================== */}

      <section className="border-t border-encre/12 bg-blanc py-32 text-encre md:py-40">
        <div className="nubi-shell">
          <div className="nubi-read mx-auto text-center">
            <Eyebrow
              surface="clair"
              tone="brand"
              rule
              className="justify-center"
            >
              {t.terrasse.dayEyebrow}
            </Eyebrow>

            <Display
              surface="clair"
              className="mt-8 text-[clamp(2.6rem,6.5vw,5.5rem)]"
            >
              {t.terrasse.dayTitle}
              <br />
              <span className="text-encre/55">{t.terrasse.dayAccent}</span>
            </Display>

            <p className="mx-auto mt-9 max-w-md text-sm leading-8 text-encre/70">
              {t.terrasse.dayLead}
            </p>

            <div className="mt-10 flex justify-center">
              <Cta href="/restaurant" variant="contour">
                {t.terrasse.dayLink}
              </Cta>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          FIN DE JOURNÉE — la terrasse passe la main à la boîte
      ========================================================== */}

      <section className="bg-nuit py-28 md:py-36">
        <div className="nubi-shell">
          <Plate
            alt={t.terrasse.eveningAlt}
            focus="centre"
            height="h-[46vh] max-h-[560px] min-h-[260px] md:h-[64vh]"
            src={NUBI_IMAGES.soireeTerrasseBar}
            surface="nuit"
          />

          <div className="nubi-read mx-auto mt-16 text-center">
            <Eyebrow surface="nuit" tone="brand" rule className="justify-center">
              {t.terrasse.eveningEyebrow}
            </Eyebrow>

            <Display
              surface="nuit"
              className="mt-6 text-[clamp(2.6rem,6.5vw,5.5rem)]"
            >
              {t.terrasse.eveningTitle}
            </Display>

            <p className="mx-auto mt-7 max-w-md text-sm leading-8 text-mauve-clair/75">
              {t.terrasse.eveningLead}
            </p>

            <div className="mt-9 flex justify-center">
              <UnderlineLink href="/club" surface="nuit" tone="neon">
                {t.terrasse.eveningLink}
              </UnderlineLink>
            </div>
          </div>
        </div>
      </section>

      <ReserveBanner
        eyebrow={t.terrasse.heroEyebrow}
        title={t.terrasse.bannerTitle}
        accent={t.terrasse.bannerAccent}
        lead={t.terrasse.bannerLead}
        tone="brand"
        ctaTone="brand"
      />
    </main>
  );
}
