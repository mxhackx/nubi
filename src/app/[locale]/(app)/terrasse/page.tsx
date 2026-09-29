"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, Martini, Sun, Waves } from "lucide-react";
import { NUBI_IMAGES, TERRACE_GALLERY } from "@/lib/nubi/images";
import { fetchGallery, type ApiGalleryAlbum } from "@/lib/nubi/api";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import {
  Cta,
  Display,
  Eyebrow,
  Glow,
  PageHero,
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
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);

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
        if (!cancelled) {
          setIsGalleryLoading(false);
        }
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

  return (
    <main className="bg-noir text-ivoire">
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
        tone="ciel"
        ctaTone="ciel"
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

      <section className="border-t border-ivoire/10 bg-ivoire py-28 text-noir md:py-40">
        <div className="nubi-shell">
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-24">
            <div className="lg:col-span-4">
              <Eyebrow tone="ciel" surface="clair" rule>
                {t.terrasse.spiritEyebrow}
              </Eyebrow>

              <div className="mt-8 h-px w-16 bg-ciel-profond/40" />

              <p className="mt-8 max-w-xs text-sm leading-7 text-noir/50">
                {t.terrasse.spiritKicker}
              </p>

              <div className="mt-16 hidden text-[10px] uppercase tracking-[0.3em] lg:block">
                <span className="text-ciel-profond">01</span>
                <span className="mx-3 text-noir/30">/</span>
                <span className="text-noir/50">
                  {t.terrasse.spiritIndexLabel}
                </span>
              </div>
            </div>

            <div className="lg:col-span-8">
              <h2 className="font-revolve text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.86] tracking-[-0.02em] text-noir">
                {t.terrasse.spiritTitleOne}
                <br />
                <span className="text-ciel-profond">
                  {t.terrasse.spiritTitleTwo}
                </span>
                <br />
                <span className="text-noir/30">
                  {t.terrasse.spiritTitleThree}
                </span>
              </h2>

              <div className="mt-12 grid gap-8 border-t border-noir/10 pt-8 md:grid-cols-2">
                <p className="text-sm leading-7 text-noir/50">
                  {t.terrasse.spiritParagraphOne}
                </p>

                <p className="text-sm leading-7 text-noir/50">
                  {t.terrasse.spiritParagraphTwo}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          LES MOMENTS — trois panneaux photo haute couture
      ========================================================= */}

      <section className="border-y border-ivoire/10 bg-noir-profond">
        <div className="mx-auto max-w-[1200px] px-6 pb-4 pt-20 md:px-10 md:pb-8 md:pt-28">
          <Eyebrow tone="ciel" rule>
            {t.terrasse.momentsEyebrow}
          </Eyebrow>

          <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Display className="text-[clamp(2.6rem,6.5vw,5.5rem)]">
              {t.terrasse.momentsTitle}{" "}
              <span className="text-ciel">{t.terrasse.momentsAccent}</span>
            </Display>

            <p className="max-w-sm text-sm leading-7 text-ivoire/45">
              {t.terrasse.momentsLead}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3">
          {moments.map((moment, index) => (
            <div
              key={moment.number}
              className={`group relative min-h-[620px] overflow-hidden ${
                index !== moments.length - 1 ? "md:border-r md:border-ivoire/10" : ""
              }`}
            >
              <Image
                src={photo(index)}
                alt=""
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover opacity-35 grayscale transition duration-1000 group-hover:scale-105 group-hover:opacity-60 group-hover:grayscale-0"
              />

              {isGalleryLoading ? (
                <div className="absolute inset-0 animate-pulse bg-noir" />
              ) : null}

              <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/40 to-transparent" />

              <div className="relative flex min-h-[620px] flex-col justify-between p-7 md:p-9">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] tracking-[0.25em] text-ciel">
                    [{moment.number}]
                  </span>

                  <moment.Icon className="h-5 w-5 text-ciel" strokeWidth={1} />
                </div>

                <div>
                  <p className="text-[9px] uppercase tracking-[0.28em] text-ivoire/40">
                    {moment.label}
                  </p>

                  <h3 className="mt-3 font-revolve text-[48px] leading-none tracking-[-0.02em]">
                    {moment.title}
                  </h3>

                  <p className="mt-5 max-w-sm text-sm leading-7 text-ivoire/55">
                    {moment.text}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================
          À CIEL OUVERT — le visuel signature
      ========================================================= */}

      <section className="px-6 py-28 md:px-10 md:py-40">
        <div className="mx-auto max-w-[1300px]">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20">
            <div className="relative order-2 aspect-[4/5] overflow-hidden border border-ivoire/10 lg:order-1 lg:col-span-6">
              <Image
                src={photo(3)}
                alt={t.terrasse.atmosphereAlt}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />

              {isGalleryLoading ? (
                <div className="absolute inset-0 animate-pulse bg-noir-profond" />
              ) : null}

              <div className="absolute inset-0 bg-gradient-to-t from-noir/60 to-transparent" />

              <span className="absolute bottom-6 left-6 text-[9px] uppercase tracking-[0.25em] text-ivoire/60">
                {t.terrasse.atmosphereLabel}
              </span>
            </div>

            <div className="flex flex-col justify-center lg:order-2 lg:col-span-6">
              <Eyebrow tone="ciel">{t.terrasse.atmosphereEyebrow}</Eyebrow>

              <h2 className="mt-7 font-revolve text-[clamp(3rem,7vw,5.6rem)] leading-[0.88] tracking-[-0.025em]">
                {t.terrasse.atmosphereTitle}
              </h2>

              <p className="mt-9 max-w-md text-[15px] leading-8 text-ivoire/55">
                {t.terrasse.atmosphereLead}
              </p>

              <UnderlineLink href="/carte" tone="ciel" className="mt-9">
                {t.ui.viewCarte}
              </UnderlineLink>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          RESTER UN PEU — grand visuel + carte d'expérience
      ========================================================= */}

      <section className="py-3 md:py-5">
        <div className="nubi-shell">
          <div className="mx-auto grid max-w-[1500px] gap-4 md:grid-cols-12">
            <div className="group relative h-[650px] overflow-hidden border border-ivoire/10 md:col-span-7">
              <Image
                src={photo(4)}
                alt={t.terrasse.momentPhotoAlt}
                fill
                sizes="60vw"
                className="object-cover transition duration-1000 group-hover:scale-105"
              />

              {isGalleryLoading ? (
                <div className="absolute inset-0 animate-pulse bg-noir-profond" />
              ) : null}

              <div className="absolute inset-0 bg-gradient-to-t from-ciel-profond/70 via-transparent to-noir/20" />

              <div className="absolute left-7 top-7 md:left-10 md:top-10">
                <span className="text-[9px] uppercase tracking-[0.3em] text-ivoire/60">
                  {t.terrasse.momentLabel}
                </span>
              </div>

              <div className="absolute bottom-8 left-8 md:bottom-10 md:left-10">
                <p className="font-revolve text-4xl leading-[0.86] tracking-[-0.02em] text-ivoire md:text-6xl">
                  {t.terrasse.momentTitle}
                </p>
              </div>
            </div>

            <div className="relative min-h-[650px] overflow-hidden border border-ivoire/10 bg-noir-profond p-8 md:col-span-5 md:p-12">
              <Glow
                color="#1F4658"
                opacity="40"
                size={420}
                className="right-[-40%] top-[-20%]"
              />

              <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <Eyebrow tone="ciel">{t.terrasse.experienceLabel}</Eyebrow>

                  <span className="h-2 w-2 bg-ciel" />
                </div>

                <div>
                  <Display className="text-[clamp(2.2rem,5vw,4.2rem)]">
                    {t.terrasse.experienceTitle}
                    <br />
                    <span className="text-ciel">
                      {t.terrasse.experienceAccent}
                    </span>
                  </Display>

                  <p className="mt-8 max-w-sm text-sm leading-7 text-ivoire/60">
                    {t.terrasse.experienceLead}
                  </p>

                  <UnderlineLink href="/book" tone="ciel" className="mt-9">
                    {t.nav.reserve}
                  </UnderlineLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          LA JOURNÉE AUTREMENT — respiration claire
      ========================================================= */}

      <section className="border-y border-ivoire/10 bg-ivoire py-28 text-noir md:py-40">
        <div className="nubi-shell">
          <div className="relative mx-auto max-w-[1100px] text-center">
            <div className="flex items-center justify-center gap-4">
              <span className="h-px w-14 bg-ciel-profond/50" />

              <Eyebrow tone="ciel" surface="clair">
                {t.terrasse.dayEyebrow}
              </Eyebrow>

              <span className="h-px w-14 bg-ciel-profond/50" />
            </div>

            <h2 className="mt-8 font-revolve text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.86] tracking-[-0.02em] text-noir">
              {t.terrasse.dayTitle}
              <br />
              <span className="text-ciel-profond">{t.terrasse.dayAccent}</span>
            </h2>

            <p className="mx-auto mt-9 max-w-md text-sm leading-7 text-noir/50">
              {t.terrasse.dayLead}
            </p>

            {/* Sur ivoire, le suivez-moi ivoire ne se lirait pas : le
                contour reprend le filet noir de la section claire. */}
            <div className="mt-10 flex justify-center">
              <Cta href="/restaurant" variant="contour">
                {t.terrasse.dayLink}
              </Cta>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          FIN DE JOURNÉE — pleine largeur vers la nuit
      ========================================================= */}

      <section className="relative min-h-[720px] overflow-hidden">
        <Image
          src={NUBI_IMAGES.soireeTerrasseBar}
          alt={t.terrasse.eveningAlt}
          fill
          sizes="100vw"
          className="object-cover"
        />

        <div className="absolute inset-0 bg-noir/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/10 to-ciel-profond/25" />

        <div className="relative z-10 flex min-h-[720px] flex-col items-center justify-end px-6 pb-14 text-center md:pb-20">
          <Eyebrow tone="ciel" rule>
            {t.terrasse.eveningEyebrow}
          </Eyebrow>

          <Display className="mt-6 text-[clamp(2.6rem,6.5vw,5.5rem)]">
            {t.terrasse.eveningTitle}
          </Display>

          <p className="mt-7 max-w-md text-sm leading-7 text-ivoire/60">
            {t.terrasse.eveningLead}
          </p>

          <div className="mt-9">
            <UnderlineLink href="/club" tone="violet">
              {t.terrasse.eveningLink}
              <ArrowRight className="h-3.5 w-3.5" />
            </UnderlineLink>
          </div>
        </div>
      </section>

      <ReserveBanner
        eyebrow={t.terrasse.heroEyebrow}
        title={t.terrasse.bannerTitle}
        accent={t.terrasse.bannerAccent}
        lead={t.terrasse.bannerLead}
        tone="ciel"
        ctaTone="ciel"
      />
    </main>
  );
}
