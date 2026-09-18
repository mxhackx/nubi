"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Martini,
  Sparkles,
  Sun,
  Wind,
} from "lucide-react";

const moments = [
  {
    number: "01",
    title: "Le matin",
    subtitle: "Lumière douce",
    description:
      "Un café, quelques saveurs fraîches et la lumière du matin qui traverse doucement la terrasse.",
    icon: Sun,
  },
  {
    number: "02",
    title: "L'après-midi",
    subtitle: "Sous les palmiers",
    description:
      "Déjeuner tranquillement, partager quelques assiettes et profiter de l'air marin.",
    icon: Wind,
  },
  {
    number: "03",
    title: "Le soir",
    subtitle: "Coucher de soleil",
    description:
      "Les verres arrivent, la lumière devient dorée et la terrasse change naturellement de rythme.",
    icon: Martini,
  },
];

const gallery = [
  {
    src: "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1800&q=90",
    alt: "Terrasse tropicale NUBI",
  },
  {
    src: "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?auto=format&fit=crop&w=1200&q=90",
    alt: "Table en extérieur",
  },
  {
    src: "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1200&q=90",
    alt: "Moment convivial sur la terrasse",
  },
];

export default function TerrassePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#edf9fa] text-[#073b4c]">
      {/* =========================================================
          HERO
      ========================================================= */}
      <section className="relative z-10 px-4 py-4 md:px-6 md:py-6">
        <div className="relative min-h-[calc(100vh-2rem)] overflow-hidden rounded-[2rem] border border-white/70 bg-[#77b9c4] md:min-h-[calc(100vh-3rem)]">
          <Image
            src={gallery[0].src}
            alt={gallery[0].alt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />

          {/* PHOTO COLOR TREATMENT */}
          <div className="absolute inset-0 bg-[#07566b]/20" />

          <div className="absolute inset-0 bg-gradient-to-b from-[#063d4c]/40 via-transparent to-[#043746]/65" />

          {/* =====================================================
              NAVIGATION
          ===================================================== */}
          <div className="relative z-10 flex items-center justify-between px-4 pt-4 md:px-6 md:pt-6">
            <Link
              href="/"
              className="group flex items-center gap-3 rounded-full border border-white/40 bg-white/80 px-3 py-2.5 text-[13px] font-medium text-[#073b4c] shadow-lg backdrop-blur-xl transition hover:bg-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e4f8f7]">
                <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-0.5" />
              </span>

              Retour à{" "}
              <span className="font-revolve">NUBI</span>
            </Link>

            <div className="hidden items-center gap-3 rounded-full border border-white/40 bg-white/75 px-5 py-3 backdrop-blur-xl md:flex">
              <span className="h-2 w-2 rounded-full bg-[#35c6b9]" />

              <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#174f5d]">
                Terrasse · Cotonou
              </span>
            </div>
          </div>

          {/* =====================================================
              HERO CONTENT
          ===================================================== */}
          <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-7 md:px-12 md:pb-12 lg:px-16">
            <div className="grid items-end gap-10 lg:grid-cols-[1fr_370px]">
              <div>
                <div className="mb-7 flex items-center gap-4">
                  <span className="h-px w-12 bg-white/90" />

                  <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-white">
                    La terrasse{" "}
                    <span className="font-revolve">NUBI</span>
                  </p>
                </div>

                <h1 className="max-w-6xl text-[17vw] font-semibold leading-[0.82] tracking-[-0.07em] text-white drop-shadow-[0_5px_25px_rgba(0,40,55,.25)] sm:text-[7rem] md:text-[9rem] lg:text-[11rem]">
                  À ciel
                  <br />
                  ouvert.
                </h1>

                <p className="mt-9 max-w-xl text-base leading-8 text-white/95 md:text-lg">
                  Une terrasse ouverte sur la lumière, les palmiers et l'air
                  marin. Un espace pour manger, discuter, prendre un verre et
                  simplement profiter.
                </p>
              </div>

              {/* =================================================
                  INFO CARD
              ================================================= */}
              <div className="rounded-[1.75rem] border border-white/60 bg-white/85 p-6 shadow-[0_25px_70px_rgba(0,45,60,.18)] backdrop-blur-2xl md:p-7">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#5a8992]">
                      Aujourd'hui
                    </p>

                    <p className="mt-3 text-3xl font-semibold tracking-tight text-[#073b4c]">
                      Prenez l'air.
                    </p>
                  </div>

                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#dff7f5]">
                    <Sparkles
                      className="h-5 w-5 text-[#15989b]"
                      strokeWidth={1.5}
                    />
                  </div>
                </div>

                <div className="my-6 h-px bg-[#0b5666]/10" />

                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6a949b]">
                      Atmosphère
                    </p>

                    <p className="mt-2 text-[15px] font-medium text-[#285965]">
                      Solaire & tropicale
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#6a949b]">
                      Moment
                    </p>

                    <p className="mt-2 text-[15px] font-medium text-[#285965]">
                      Déjeuner · Apéritif
                    </p>
                  </div>
                </div>

                <Link
                  href="/book"
                  className="group mt-7 flex items-center justify-between rounded-xl bg-[#063b4b] px-5 py-4 text-[14px] font-semibold text-white transition hover:bg-[#07566a]"
                >
                  Réserver en terrasse

                  <ArrowUpRight className="h-5 w-5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* SCROLL */}
          <div className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.2em] text-white/85 md:flex">
            Découvrir

            <ArrowDown className="h-4 w-4 animate-bounce" />
          </div>
        </div>
      </section>

      {/* =========================================================
          INTRO
      ========================================================= */}
      <section className="relative z-10 px-6 py-28 md:px-12 md:py-40">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-16 lg:grid-cols-[0.6fr_1.4fr]">
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#3f8992]">
                01 / L'esprit
              </p>

              <div className="mt-7 h-1 w-20 rounded-full bg-[#40c3bd]" />

              <p className="mt-8 max-w-xs text-xl font-medium leading-8 text-[#4f7b83]">
                Le soleil entre.
                <br />
                La journée ralentit.
              </p>
            </div>

            <div>
              <h2 className="max-w-5xl text-5xl font-semibold leading-[1.05] tracking-[-0.055em] text-[#073b4c] md:text-6xl lg:text-7xl">
                Une parenthèse entre le ciel et la table.
              </h2>

              <div className="mt-12 grid gap-8 md:grid-cols-2">
                <p className="text-base leading-8 text-[#55777e]">
                  Pensée comme une extension naturelle de{" "}
                  <span className="font-revolve">NUBI</span>, la terrasse
                  mélange lumière, végétation et matières naturelles pour créer
                  un espace où l'on peut rester un peu plus longtemps.
                </p>

                <p className="text-base leading-8 text-[#55777e]">
                  Ici, on profite du plein air. Les matinées sont fraîches, les
                  après-midis lumineux et les fins de journée parfaites pour
                  partager un verre face au coucher du soleil.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          GALLERY
      ========================================================= */}
      <section className="relative z-10 px-4 md:px-6">
        <div className="mx-auto grid max-w-[1500px] gap-4 md:grid-cols-[1.35fr_.65fr]">
          {/* MAIN IMAGE */}
          <div className="group relative min-h-[620px] overflow-hidden rounded-[2rem]">
            <Image
              src={gallery[1].src}
              alt={gallery[1].alt}
              fill
              sizes="(max-width: 768px) 100vw, 70vw"
              className="object-cover transition duration-1000 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#063b4b]/65 via-transparent to-transparent" />

            <div className="absolute bottom-7 left-7 md:bottom-10 md:left-10">
              <p className="text-3xl font-semibold tracking-tight text-white md:text-5xl">
                Dehors, naturellement.
              </p>
            </div>
          </div>

          {/* SECOND IMAGE */}
          <div className="relative min-h-[500px] overflow-hidden rounded-[2rem] bg-[#a8dadd]">
            <Image
              src={gallery[2].src}
              alt={gallery[2].alt}
              fill
              sizes="(max-width: 768px) 100vw, 30vw"
              className="object-cover transition duration-1000 hover:scale-105"
            />

            <div className="absolute inset-0 bg-[#075c70]/15" />

            <div className="absolute left-5 right-5 top-5 rounded-[1.35rem] border border-white/60 bg-white/80 p-6 shadow-lg backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#427983]">
                  Esprit <span className="font-revolve">NUBI</span>
                </span>

                <span className="h-2 w-2 rounded-full bg-[#40c3bd]" />
              </div>

              <p className="mt-5 max-w-xs text-2xl font-semibold leading-tight tracking-tight text-[#073b4c]">
                Un espace ouvert sur la lumière.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          MOMENTS
      ========================================================= */}
      <section className="relative z-10 px-6 py-28 md:px-12 md:py-36">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 flex flex-col justify-between gap-8 border-b border-[#28727d]/15 pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#3f8992]">
                02 / Du matin au soir
              </p>

              <h2 className="mt-6 text-5xl font-semibold tracking-[-0.06em] text-[#073b4c] md:text-7xl">
                Chaque heure a
                <br />
                son moment.
              </h2>
            </div>

            <p className="max-w-sm text-base leading-7 text-[#557980]">
              La même terrasse, une lumière différente, une nouvelle raison de
              rester.
            </p>
          </div>

          {/* MOMENT CARDS */}
          <div className="grid gap-4 md:grid-cols-3">
            {moments.map((moment) => {
              const Icon = moment.icon;

              return (
                <article
                  key={moment.number}
                  className="group relative min-h-[350px] overflow-hidden rounded-[1.75rem] border border-white/90 bg-white/60 p-8 shadow-[0_20px_60px_rgba(25,100,110,.07)] backdrop-blur-xl transition duration-500 hover:-translate-y-1 hover:bg-white/80 md:p-9"
                >
                  <div className="relative flex items-center justify-between">
                    <span className="text-lg font-semibold text-[#70a3aa]">
                      {moment.number}
                    </span>

                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e0f7f5]">
                      <Icon
                        className="h-5 w-5 text-[#2b9296]"
                        strokeWidth={1.5}
                      />
                    </div>
                  </div>

                  <div className="relative mt-28">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#6b9aa1]">
                      {moment.subtitle}
                    </p>

                    <h3 className="mt-3 text-3xl font-semibold tracking-tight text-[#073b4c]">
                      {moment.title}
                    </h3>

                    <p className="mt-5 max-w-xs text-[15px] leading-7 text-[#55777e]">
                      {moment.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================
          BEACH STATEMENT
      ========================================================= */}
      <section className="relative z-10 px-4 md:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#0b7180] px-6 py-24 md:px-16 md:py-32">
          <Image
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2200&q=90"
            alt="Plage tropicale"
            fill
            sizes="100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-[#034050]/45" />

          <div className="absolute inset-0 bg-gradient-to-r from-[#034050]/65 via-[#087d89]/35 to-transparent" />

          <div className="relative mx-auto max-w-5xl text-center">
            <div className="mx-auto mb-8 flex h-12 w-12 items-center justify-center rounded-full border border-white/50 bg-white/15 backdrop-blur-xl">
              <Sun className="h-5 w-5 text-white" strokeWidth={1.5} />
            </div>

            <p className="text-[13px] font-semibold uppercase tracking-[0.22em] text-white/85">
              L'expérience terrasse
            </p>

            <h2 className="mt-8 text-5xl font-semibold leading-[1.08] tracking-[-0.05em] text-white md:text-7xl">
              Du soleil.
              <br />
              De l'air.
              <br />
              Du bon temps.
            </h2>
          </div>
        </div>
      </section>

      {/* =========================================================
          CTA
      ========================================================= */}
      <section className="relative z-10 px-6 py-32 md:px-12 md:py-44">
        <div className="mx-auto max-w-6xl text-center">
          <p className="text-[13px] font-semibold uppercase tracking-[0.22em] text-[#3f8992]">
            Votre prochaine pause
          </p>

          <h2 className="mt-8 text-5xl font-semibold tracking-[-0.06em] text-[#073b4c] md:text-7xl">
            La meilleure place ?
            <br />
            Celle dehors.
          </h2>

          <p className="mx-auto mt-8 max-w-lg text-base leading-8 text-[#557980]">
            Une table, quelques verres, l'air marin et cette lumière
            particulière de Cotonou. Le reste peut attendre.
          </p>

          <Link
            href="/book"
            className="group mt-12 inline-flex items-center gap-5 rounded-full bg-[#063b4b] px-7 py-5 text-[13px] font-semibold uppercase tracking-[0.18em] text-white shadow-[0_15px_40px_rgba(6,53,65,.18)] transition hover:-translate-y-0.5 hover:bg-[#07566a]"
          >
            Réserver une table

            <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* =========================================================
          FINAL BEACH IMAGE
      ========================================================= */}
      <section className="relative z-10 px-4 pb-4 md:px-6 md:pb-6">
        <div className="relative h-[65vh] overflow-hidden rounded-[2rem]">
          <Image
            src="https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=2200&q=90"
            alt="Terrasse tropicale NUBI au coucher du soleil"
            fill
            sizes="100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-[#07576b]/20" />

          <div className="absolute inset-0 bg-gradient-to-t from-[#033544]/75 via-transparent to-transparent" />

          <div className="absolute bottom-8 left-8 right-8 flex flex-col justify-between gap-8 md:bottom-12 md:left-12 md:right-12 md:flex-row md:items-end">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.25em] text-white/80">
                <span className="font-revolve">NUBI</span> · Cotonou
              </p>

              <p className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
                Prenez place.
                <br />
                Profitez du moment.
              </p>
            </div>

            <Link
              href="/book"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#e8fffc] text-[#063844] shadow-lg transition hover:scale-105 hover:bg-white"
            >
              <ArrowUpRight className="h-6 w-6" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
