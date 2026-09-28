"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Martini,
  Sun,
  Waves,
} from "lucide-react";
import { NUBI_IMAGES, TERRACE_GALLERY } from "@/lib/nubi/images";
import { fetchGallery, type ApiGalleryAlbum } from "@/lib/nubi/api";
import {
  Display,
  Eyebrow,
  PageHero,
  ReserveBanner,
  SectionHeading,
  UnderlineLink,
} from "@/app/(app)/components/nubi-ui";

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

const moments = [
  {
    number: "01",
    title: "Matin",
    label: "Lumière douce",
    text: "Un café, quelques saveurs fraîches et la terrasse qui s'éveille doucement.",
    Icon: Sun,
  },
  {
    number: "02",
    title: "Après-midi",
    label: "Sous le soleil",
    text: "Déjeuner, discuter, partager une assiette et laisser le temps ralentir.",
    Icon: Waves,
  },
  {
    number: "03",
    title: "Sunset",
    label: "Golden hour",
    text: "La lumière descend, les verres arrivent et la terrasse change de rythme.",
    Icon: Martini,
  },
];

export default function TerrassePage() {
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

  return (
    <main className="bg-noir text-ivoire">
      <PageHero
        image={NUBI_IMAGES.terrasseVueJour}
        eyebrow="NUBI · Cotonou · Terrasse"
        title="Dehors."
        accent="Au soleil."
        lead="Une terrasse ouverte sur la lumière, l'air marin et les longues journées de Cotonou."
        cta="Réserver une table"
        ctaHref="/book"
        secondary="Voir la carte"
        secondaryHref="/carte"
        tone="lumiere"
        footer={
          <>
            <span>Cotonou</span>
            <span className="hidden items-center gap-3 md:flex">
              Découvrir
              <ArrowDown className="h-3 w-3" />
            </span>
          </>
        }
      />

      <section className="border-t border-ivoire/10 bg-ivoire py-28 text-noir md:py-40">
        <div className="nubi-shell">
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-24">
            <div className="lg:col-span-4">
              <Eyebrow tone="vert" surface="clair" rule>
                L&apos;esprit de la terrasse
              </Eyebrow>

              <div className="mt-8 h-px w-16 bg-noir/20" />

              <p className="mt-8 max-w-xs text-sm leading-7 text-noir/50">
                Une autre manière de vivre NUBI.
              </p>

              <div className="mt-16 hidden text-[10px] uppercase tracking-[0.3em] lg:block">
                <span className="text-vert">01</span>
                <span className="mx-3 text-noir/30">/</span>
                <span className="text-noir/50">Terrasse</span>
              </div>
            </div>

            <div className="lg:col-span-8">
              <h2 className="font-revolve text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.86] tracking-[-0.02em] text-noir">
                Le soleil,
                <br />
                <span className="text-vert">le vent,</span>
                <br />
                <span className="text-noir/30">et le temps.</span>
              </h2>

              <div className="mt-12 grid gap-8 border-t border-noir/10 pt-8 md:grid-cols-2">
                <p className="text-sm leading-7 text-noir/50">
                  La terrasse est pensée comme un espace de respiration. Une
                  extension naturelle de NUBI où la lumière et la végétation
                  prennent autant de place que la table.
                </p>

                <p className="text-sm leading-7 text-noir/50">
                  On y vient pour déjeuner, prendre un verre, retrouver
                  quelqu&apos;un ou simplement profiter de cette sensation
                  particulière d&apos;être dehors.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-3 md:py-5">
        <div className="nubi-shell">
          <div className="relative mx-auto max-w-[1500px] overflow-hidden border border-ivoire/10 transition-colors duration-500 hover:border-or">
            <div className="relative h-[65vh] min-h-[520px]">
              <Image
                src={photo(0)}
                alt="Table extérieure"
                fill
                sizes="100vw"
                className="object-cover transition duration-1000 hover:scale-[1.025]"
              />

              {/* Repli visuel le temps de la réponse de la galerie. */}
              {isGalleryLoading ? (
                <div className="absolute inset-0 animate-pulse bg-noir-profond" />
              ) : null}

              <div className="absolute inset-0 bg-gradient-to-t from-noir/80 via-transparent to-noir/20" />

              <div className="absolute left-8 top-8 md:left-12 md:top-12">
                <span className="border border-ivoire/35 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-ivoire/80">
                  02 / Atmosphère
                </span>
              </div>

              <div className="absolute bottom-8 left-8 md:bottom-12 md:left-12">
                <p className="font-revolve text-5xl leading-[0.86] tracking-[-0.02em] text-ivoire md:text-7xl">
                  À ciel ouvert.
                </p>

                <div className="mt-5 flex items-center gap-4">
                  <span className="h-px w-14 bg-or" />

                  <Eyebrow>NUBI Terrasse</Eyebrow>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-ivoire/10 py-28 md:py-40">
        <div className="nubi-shell">
          <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Une journée à NUBI"
              title="Au fil"
              accent="des heures."
              tone="or"
            />

            <p className="max-w-sm text-sm leading-7 text-ivoire/50">
              La terrasse change naturellement de visage au fil de la journée.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {moments.map((moment) => (
              <article
                key={moment.number}
                className="group relative border border-ivoire/10 bg-noir-profond p-8 transition-all duration-500 hover:border-or"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] tracking-[0.25em] text-or">
                    {moment.number}
                  </span>

                  <moment.Icon
                    className="h-5 w-5 text-lumiere"
                    strokeWidth={1}
                  />
                </div>

                <div className="mt-28">
                  <p className="text-[10px] uppercase tracking-[0.28em] text-ivoire/40">
                    {moment.label}
                  </p>

                  <h3 className="mt-3 font-revolve text-[2.2rem] leading-[0.86] tracking-[-0.02em] text-ivoire">
                    {moment.title}
                  </h3>

                  <p className="mt-5 max-w-xs text-sm leading-7 text-ivoire/50">
                    {moment.text}
                  </p>
                </div>

                <div className="absolute bottom-0 left-0 h-px w-0 bg-or transition-all duration-500 group-hover:w-full" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-3 md:py-5">
        <div className="nubi-shell">
          <div className="mx-auto grid max-w-[1500px] gap-4 md:grid-cols-12">
            <div className="group relative h-[650px] overflow-hidden border border-ivoire/10 md:col-span-7">
              <Image
                src={photo(1)}
                alt="Moment sur la terrasse"
                fill
                sizes="60vw"
                className="object-cover transition duration-1000 group-hover:scale-105"
              />

              {isGalleryLoading ? (
                <div className="absolute inset-0 animate-pulse bg-noir-profond" />
              ) : null}

              <div className="absolute inset-0 bg-gradient-to-t from-vert/80 via-transparent to-noir/20" />

              <div className="absolute left-7 top-7 md:left-10 md:top-10">
                <span className="text-[10px] uppercase tracking-[0.3em] text-ivoire/60">
                  03 / Le moment
                </span>
              </div>

              <div className="absolute bottom-8 left-8 md:bottom-10 md:left-10">
                <p className="font-revolve text-4xl leading-[0.86] tracking-[-0.02em] text-ivoire md:text-6xl">
                  Rester un peu.
                </p>
              </div>
            </div>

            <div className="relative min-h-[650px] overflow-hidden border border-ivoire/10 bg-vert p-8 md:col-span-5 md:p-12">
              <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-lumiere/10 blur-3xl" />

              <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-center justify-between">
                  <Eyebrow tone="ivoire">04 / L&apos;expérience</Eyebrow>

                  <span className="h-2 w-2 bg-or" />
                </div>

                <div>
                  <Display className="text-[clamp(2.2rem,5vw,4.2rem)]">
                    Pas besoin
                    <br />
                    <span className="text-lumiere">de se presser.</span>
                  </Display>

                  <p className="mt-8 max-w-sm text-sm leading-7 text-ivoire/60">
                    Une terrasse pensée pour les conversations qui s&apos;étirent,
                    les repas qui prennent leur temps et les couchers de soleil
                    qu&apos;on regarde jusqu&apos;au bout.
                  </p>

                  <UnderlineLink href="/book" className="mt-9">
                    Réserver
                  </UnderlineLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-ivoire/10 bg-ivoire py-28 text-noir md:py-40">
        <div className="nubi-shell">
          <div className="relative mx-auto max-w-[1100px] text-center">
            <div className="flex items-center justify-center gap-4">
              <span className="h-px w-14 bg-or" />

              <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-vert">
                NUBI · Terrasse
              </span>

              <span className="h-px w-14 bg-or" />
            </div>

            <h2 className="mt-8 font-revolve text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.86] tracking-[-0.02em] text-noir">
              La journée
              <br />
              <span className="text-vert">autrement.</span>
            </h2>

            <p className="mx-auto mt-9 max-w-md text-sm leading-7 text-noir/50">
              Du premier café aux dernières lumières du sunset, la terrasse
              accompagne chaque moment sans jamais imposer son rythme.
            </p>

            <div className="mt-10 flex justify-center">
              <UnderlineLink href="/restaurant" tone="or">
                Voir aussi le restaurant
              </UnderlineLink>
            </div>
          </div>
        </div>
      </section>

      <section className="py-3 md:py-5">
        <div className="nubi-shell">
          <div className="relative min-h-[650px] overflow-hidden border border-ivoire/10">
            <Image
              src={NUBI_IMAGES.soireeTerrasseBar}
              alt="Fin de journée sur la terrasse"
              fill
              sizes="100vw"
              className="object-cover"
            />

            <div className="absolute inset-0 bg-noir/45" />
            <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/10 to-vert/20" />

            <div className="relative z-10 flex min-h-[650px] flex-col items-center justify-end px-6 pb-12 text-center md:pb-16">
              <Eyebrow tone="lumiere" rule>
                Route des Pêches · Cotonou
              </Eyebrow>

              <Display className="mt-6 text-[clamp(2.6rem,6.5vw,5.5rem)]">
                La lumière dorée.
              </Display>

              <p className="mt-7 max-w-md text-sm leading-7 text-ivoire/60">
                Quand le soleil descend, la terrasse prend une autre couleur
                et les verres se lèvent.
              </p>

              <div className="mt-9">
                <UnderlineLink href="/club">
                  Découvrir la nuit
                  <ArrowRight className="h-3.5 w-3.5" />
                </UnderlineLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ReserveBanner
        eyebrow="NUBI · Cotonou · Terrasse"
        title="Le soleil"
        accent="vous attend."
        lead="Du petit déjeuner au golden hour, la terrasse NUBI vous garde une place dehors."
      />
    </main>
  );
}
