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
    text: "Un café, l'air du large, la terrasse qui s'éveille.",
    Icon: Sun,
  },
  {
    number: "02",
    title: "Après-midi",
    label: "Sous le soleil",
    text: "Déjeuner, discuter, laisser le temps ralentir.",
    Icon: Waves,
  },
  {
    number: "03",
    title: "Sunset",
    label: "Golden hour",
    text: "La lumière descend, les verres arrivent.",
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
    <main className="nubi-jour nubi-terrasse bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.terrasseVueJour}
        eyebrow="NUBI · Cotonou · Terrasse"
        title="Dehors."
        accent="Au soleil."
        lead="Une terrasse ouverte sur la lumière et l'air marin."
        cta="Réserver une table"
        ctaHref="/book"
        tone="lumiere"
        footer={
          <>
            <span>Route des Pêches · Togbin</span>
            <span className="hidden items-center gap-3 md:flex">
              Découvrir
              <ArrowDown className="h-3 w-3" />
            </span>
          </>
        }
      />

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
                className="group relative border border-mauve/25 bg-nuit p-8 transition-all duration-500 hover:border-or"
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

      <section className="nubi-voile-ciel border-t border-ivoire/10 py-28 text-noir md:py-40">
        <div className="nubi-shell">
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-24">
            <div className="lg:col-span-4">
              <Eyebrow rule>L&apos;esprit de la terrasse</Eyebrow>

              <div className="mt-8 h-px w-16 bg-noir/20" />

              <p className="mt-8 max-w-xs text-sm leading-7 text-noir/50">
                Une autre manière de vivre NUBI.
              </p>

              <div className="mt-16 hidden text-[10px] uppercase tracking-[0.3em] lg:block">
                <span className="text-or">01</span>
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

              <p className="mt-12 max-w-md border-t border-noir/10 pt-8 text-sm leading-7 text-noir/50">
                Un espace de respiration, où la lumière prend autant de place
                que la table.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-3 md:py-5">
        <div className="nubi-shell">
          <div className="relative mx-auto max-w-[1500px] overflow-hidden border border-argent transition-colors duration-500 hover:border-ciel">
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
                <div className="absolute inset-0 animate-pulse bg-nuit" />
              ) : null}
            </div>

            {/* Rien d'écrit sur la photo : la légende descend sous le
                cadre, sur la nuit du lieu. */}
            <div className="nubi-nuit flex flex-col gap-6 border-t border-ivoire/10 bg-nuit px-8 py-9 md:flex-row md:items-end md:justify-between md:px-12">
              <p className="font-revolve text-5xl leading-[0.86] tracking-[-0.02em] text-ivoire md:text-7xl">
                À ciel ouvert.
              </p>

              <div className="flex items-center gap-5">
                <span className="border border-ivoire/35 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-ivoire/80">
                  02 / Atmosphère
                </span>

                <div className="flex items-center gap-4">
                  <span className="h-px w-14 bg-or" />

                  <Eyebrow>NUBI Terrasse</Eyebrow>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-3 md:py-5">
        <div className="nubi-shell">
          <div className="mx-auto grid max-w-[1500px] gap-4 md:grid-cols-12">
            <div className="nubi-nuit group flex min-h-[650px] flex-col overflow-hidden border border-argent md:col-span-7">
              <div className="relative flex-1">
                <Image
                  src={photo(1)}
                  alt="Moment sur la terrasse"
                  fill
                  sizes="60vw"
                  className="object-cover transition duration-1000 group-hover:scale-105"
                />

                {isGalleryLoading ? (
                  <div className="absolute inset-0 animate-pulse bg-nuit" />
                ) : null}
              </div>

              {/* Le titre est posé sous la photo, dans la nuit du cadre :
                  rien n'est écrit sur l'image. */}
              <div className="flex items-end justify-between gap-6 border-t border-ivoire/10 bg-nuit px-8 py-7">
                <p className="font-revolve text-4xl leading-[0.86] tracking-[-0.02em] text-ivoire md:text-5xl">
                  Rester un peu.
                </p>

                <span className="text-[10px] uppercase tracking-[0.3em] text-ivoire/60">
                  03 / Le moment
                </span>
              </div>
            </div>

            <div className="relative min-h-[650px] overflow-hidden border border-argent bg-ciel-profond p-8 md:col-span-5 md:p-12">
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

                  <UnderlineLink href="/book" className="mt-10">
                    Réserver
                  </UnderlineLink>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="nubi-voile-jour border-t border-ivoire/10 py-28 text-noir md:py-40">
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

            <p className="mx-auto mt-9 max-w-sm text-sm leading-7 text-noir/50">
              Du premier café au dernier verre, sans imposer son rythme.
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
          <div className="overflow-hidden border border-argent">
            <div className="relative h-[60vh] min-h-[440px]">
              <Image
                src={NUBI_IMAGES.soireeTerrasseBar}
                alt="Fin de journée sur la terrasse"
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>

            {/* La nuit du lieu sous la photo : le titre y est écrit, pas sur
                l'image. */}
            <div className="nubi-nuit flex flex-col items-center gap-6 bg-nuit px-6 py-12 text-center md:py-14">
              <Eyebrow tone="lumiere">
                Route des Pêches · Cotonou
              </Eyebrow>

              <Display className="text-[clamp(2.6rem,6.5vw,5.5rem)]">
                La lumière dorée.
              </Display>

              <UnderlineLink href="/club">
                Découvrir la nuit
                <ArrowRight className="h-3.5 w-3.5" />
              </UnderlineLink>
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
