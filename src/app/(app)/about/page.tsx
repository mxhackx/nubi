"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  InspectIcon as Instagram,
  MapPin,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*                              ABOUT PAGE                                    */
/* -------------------------------------------------------------------------- */

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white text-[#111]">
      {/* ------------------------------------------------------------------ */}
      {/* HEADER                                                             */}
      {/* ------------------------------------------------------------------ */}

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                               */}
      {/* ------------------------------------------------------------------ */}

      <section className="border-b border-[#111]/10">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
            <div>
              <p className="mb-6 text-xs font-medium text-[#777]">
                NUBI / À PROPOS
              </p>

              <h1 className="max-w-5xl text-6xl font-semibold leading-[0.9] tracking-[-0.065em] sm:text-7xl lg:text-[104px]">
                Un lieu.
                <br />
                Une culture.
                <br />
                Une expérience.
              </h1>
            </div>

            <div className="max-w-md lg:pb-2">
              <p className="text-base leading-7 text-[#666] sm:text-lg">
                NUBI est un lieu pensé autour de la cuisine, de la
                musique, du design et de la rencontre.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* HERO IMAGE                                                         */}
      {/* ------------------------------------------------------------------ */}

      <section>
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="relative aspect-[16/8] overflow-hidden bg-[#eeeeea]">
            <Image
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2200&q=90"
              alt="NUBI"
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />

            <div className="absolute bottom-5 left-5 sm:bottom-8 sm:left-8 lg:bottom-10 lg:left-10">
              <div className="bg-white px-4 py-3">
                <p className="text-xs font-medium">
                  Cotonou, Bénin
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* INTRODUCTION                                                       */}
      {/* ------------------------------------------------------------------ */}

      <section className="border-b border-[#111]/10">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-[0.4fr_1fr]">
            <div>
              <p className="text-xs font-medium text-[#777]">
                01
              </p>

              <p className="mt-2 text-sm text-[#666]">
                L'esprit NUBI
              </p>
            </div>

            <div className="max-w-4xl">
              <h2 className="text-4xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
                NUBI est né d'une idée simple : créer un endroit
                où les choses se rencontrent naturellement.
              </h2>

              <div className="mt-10 grid gap-8 text-[15px] leading-7 text-[#666] sm:grid-cols-2">
                <p>
                  La cuisine rencontre la musique. Le jour rencontre
                  la nuit. Les traditions rencontrent les nouvelles
                  façons de créer, de partager et de vivre.
                </p>

                <p>
                  Chaque détail du NUBI est pensé pour créer une
                  expérience cohérente, de l'assiette à l'espace,
                  de l'accueil à l'atmosphère.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* IMAGE + TEXT                                                       */}
      {/* ------------------------------------------------------------------ */}

      <section className="border-b border-[#111]/10">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-2">
          <div className="relative min-h-[520px] bg-[#eeeeea]">
            <Image
              src="https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=1600&q=90"
              alt="Cuisine NUBI"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>

          <div className="flex items-center px-5 py-20 sm:px-8 sm:py-24 lg:px-16 lg:py-28">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-[#777]">
                02
              </p>

              <h2 className="mt-4 text-4xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-5xl">
                Une cuisine qui évolue.
              </h2>

              <p className="mt-8 text-[15px] leading-7 text-[#666]">
                NUBI imagine une cuisine libre, généreuse et
                contemporaine. Une cuisine inspirée par son
                environnement, ses produits et les personnes qui
                la font vivre.
              </p>

              <p className="mt-5 text-[15px] leading-7 text-[#666]">
                Le menu évolue au fil des envies, des saisons et
                des expériences que nous voulons partager.
              </p>

              <Link
                href="/menu"
                className="mt-9 inline-flex items-center gap-3 border-b border-[#111] pb-2 text-xs font-medium"
              >
                Découvrir le menu
                <ArrowRight
                  size={15}
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* CULTURE                                                            */}
      {/* ------------------------------------------------------------------ */}

      <section className="border-b border-[#111]/10 bg-[#f7f7f4]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
          <div className="mb-14 grid gap-8 lg:grid-cols-[0.4fr_1fr]">
            <div>
              <p className="text-xs font-medium text-[#777]">
                03
              </p>

              <p className="mt-2 text-sm text-[#666]">
                Une culture vivante
              </p>
            </div>

            <div>
              <h2 className="max-w-4xl text-4xl font-semibold leading-[1] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
                NUBI ne se limite pas à ce qui se trouve dans
                l'assiette.
              </h2>
            </div>
          </div>

          <div className="grid border-t border-[#111]/15 md:grid-cols-3">
            {/* ITEM 1 */}
            <div className="border-b border-[#111]/15 px-0 py-8 md:border-b-0 md:border-r md:px-8 md:first:pl-0">
              <span className="text-xs text-[#777]">
                01
              </span>

              <h3 className="mt-8 text-2xl font-semibold tracking-[-0.04em]">
                Cuisine
              </h3>

              <p className="mt-4 text-sm leading-6 text-[#666]">
                Des assiettes pensées pour être découvertes,
                partagées et appréciées ensemble.
              </p>
            </div>

            {/* ITEM 2 */}
            <div className="border-b border-[#111]/15 px-0 py-8 md:border-b-0 md:border-r md:px-8">
              <span className="text-xs text-[#777]">
                02
              </span>

              <h3 className="mt-8 text-2xl font-semibold tracking-[-0.04em]">
                Musique
              </h3>

              <p className="mt-4 text-sm leading-6 text-[#666]">
                Des rendez-vous et des sélections musicales qui
                donnent au lieu son rythme.
              </p>
            </div>

            {/* ITEM 3 */}
            <div className="px-0 py-8 md:px-8 md:pr-0">
              <span className="text-xs text-[#777]">
                03
              </span>

              <h3 className="mt-8 text-2xl font-semibold tracking-[-0.04em]">
                Rencontre
              </h3>

              <p className="mt-4 text-sm leading-6 text-[#666]">
                Un espace ouvert où les gens viennent manger,
                écouter, découvrir et se retrouver.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* SPACE                                                              */}
      {/* ------------------------------------------------------------------ */}

      <section className="border-b border-[#111]/10">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-[0.4fr_1fr]">
            <div>
              <p className="text-xs font-medium text-[#777]">
                04
              </p>

              <p className="mt-2 text-sm text-[#666]">
                Le lieu
              </p>
            </div>

            <div>
              <div className="relative aspect-[16/8] overflow-hidden bg-[#eeeeea]">
                <Image
                  src="https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=2000&q=90"
                  alt="L'espace NUBI"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 70vw"
                />
              </div>

              <div className="mt-8 grid gap-8 sm:grid-cols-2">
                <p className="text-[15px] leading-7 text-[#666]">
                  Le lieu a été imaginé comme un espace vivant,
                  capable d'accueillir aussi bien un déjeuner qu'une
                  soirée, une rencontre ou un événement.
                </p>

                <p className="text-[15px] leading-7 text-[#666]">
                  L'architecture, le mobilier, la lumière et les
                  matières participent à créer une identité qui
                  évolue naturellement avec le moment de la journée.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* EVENTS LINK                                                        */}
      {/* ------------------------------------------------------------------ */}

      <section className="border-b border-[#111]/10">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <Link
            href="/events"
            className="group flex items-center justify-between py-8 sm:py-10"
          >
            <div>
              <p className="text-xs text-[#777]">
                Découvrez
              </p>

              <p className="mt-2 text-2xl font-medium tracking-[-0.04em] sm:text-3xl">
                Les événements NUBI
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center border border-[#111]/20 transition-all duration-300 group-hover:bg-[#111] group-hover:text-white">
              <ArrowUpRight
                size={19}
                strokeWidth={1.5}
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </div>
          </Link>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* LOCATION                                                           */}
      {/* ------------------------------------------------------------------ */}

      <section className="border-b border-[#111]/10 bg-[#f7f7f4]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-[1fr_0.7fr]">
            <div>
              <p className="text-xs font-medium text-[#777]">
                05
              </p>

              <h2 className="mt-4 max-w-2xl text-5xl font-semibold leading-[0.95] tracking-[-0.06em] sm:text-6xl">
                Retrouvez-nous
                <br />
                à Cotonou.
              </h2>
            </div>

            <div className="flex flex-col justify-end">
              <div className="border-t border-[#111]/15 pt-5">
                <div className="flex gap-4">
                  <MapPin
                    size={18}
                    strokeWidth={1.5}
                    className="mt-0.5 shrink-0"
                  />

                  <div>
                    <p className="text-sm font-medium">
                      Cotonou, Bénin
                    </p>

                    <p className="mt-2 text-sm leading-6 text-[#666]">
                      Retrouvez NUBI au cœur de Cotonou et venez
                      découvrir le lieu, la cuisine et l'expérience.
                    </p>
                  </div>
                </div>

                <Link
                  href="/contact"
                  className="mt-8 inline-flex items-center gap-3 border-b border-[#111] pb-2 text-xs font-medium"
                >
                  Nous trouver
                  <ArrowRight
                    size={15}
                    strokeWidth={1.5}
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* CTA                                                                */}
      {/* ------------------------------------------------------------------ */}

      <section>
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-32">
          <div className="border border-[#111]/15 bg-[#f7f7f4] px-6 py-16 text-center sm:px-10 sm:py-20 lg:py-24">
            <p className="text-xs font-medium text-[#777]">
              NUBI
            </p>

            <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
              Venez vivre l'expérience.
            </h2>

            <p className="mx-auto mt-6 max-w-lg text-sm leading-6 text-[#666]">
              Une table, un verre, une soirée ou simplement
              l'envie de découvrir NUBI.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/reservation"
                className="inline-flex h-12 items-center gap-3 bg-[#111] px-7 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2a]"
              >
                Réserver une table
                <ArrowRight
                  size={15}
                  strokeWidth={1.5}
                />
              </Link>

              <Link
                href="/menu"
                className="inline-flex h-12 items-center gap-3 border border-[#111] px-7 text-xs font-medium transition-colors hover:bg-white"
              >
                Voir le menu
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
