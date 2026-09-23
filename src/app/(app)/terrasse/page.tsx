"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Martini,
  Sun,
  Waves,
} from "lucide-react";

const moments = [
  {
    number: "01",
    title: "Matin",
    label: "Lumière douce",
    text: "Un café, quelques saveurs fraîches et la terrasse qui s'éveille doucement.",
  },
  {
    number: "02",
    title: "Après-midi",
    label: "Sous le soleil",
    text: "Déjeuner, discuter, partager une assiette et laisser le temps ralentir.",
  },
  {
    number: "03",
    title: "Sunset",
    label: "Golden hour",
    text: "La lumière descend, les verres arrivent et la terrasse change de rythme.",
  },
];

const gallery = [
  "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1800&q=90",
  "https://images.unsplash.com/photo-1498654896293-37aacf113fd9?auto=format&fit=crop&w=1400&q=90",
  "https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1400&q=90",
];

const charcoal = "#1C1B1A";
const black = "#11100F";
const offWhite = "#F5F3EE";
const green = "#17352B";
const deepGreen = "#0E2119";
const gold = "#D4A44B";
const yellow = "#F1C75B";
const stone = "#C9C3B8";
const muted = "#817B72";

export default function TerrassePage() {
  return (
    <main
      className="min-h-screen overflow-hidden"
      style={{
        backgroundColor: offWhite,
        color: charcoal,
      }}
    >
      {/* =========================================================
          HERO
      ========================================================= */}

      <section className="relative px-3 py-3 md:px-5 md:py-5">
        <div
          className="relative min-h-[calc(100vh-1.5rem)] overflow-hidden md:min-h-[calc(100vh-2.5rem)]"
          style={{
            backgroundColor: black,
          }}
        >
          <Image
            src={gallery[0]}
            alt="Terrasse NUBI"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />

          {/* Dark cinematic treatment */}
          <div className="absolute inset-0 bg-black/25" />

          <div className="absolute inset-0 bg-gradient-to-b from-[#0E2119]/35 via-transparent to-[#0A1712]/90" />

          <div className="absolute inset-0 bg-gradient-to-r from-[#0E2119]/20 via-transparent to-black/10" />

          {/* Fine frame */}
          <div className="pointer-events-none absolute inset-4 border border-white/15 md:inset-6" />

          {/* =====================================================
              HEADER
          ===================================================== */}

          <header className="relative z-10 flex items-center justify-between px-6 pt-6 md:px-9 md:pt-8">
            <Link
              href="/"
              className="group flex items-center gap-4 text-white"
            >
              <span className="font-revolve text-[32px] leading-none tracking-[0.02em]">
                NUBI
              </span>

              <span className="hidden h-6 w-px bg-white/30 sm:block" />

              <span className="hidden text-[8px] uppercase tracking-[0.32em] text-white/65 sm:block">
                Terrasse
              </span>
            </Link>

            <div className="flex items-center gap-5">
              <div className="hidden items-center gap-2 text-[8px] uppercase tracking-[0.25em] text-white/50 md:flex">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: gold }}
                />
                Cotonou
              </div>

              <Link
                href="/reservation"
                className="hidden border border-white/45 bg-black/20 px-6 py-3 text-[8px] uppercase tracking-[0.25em] text-white backdrop-blur-sm transition hover:border-[#D4A44B] hover:text-[#F1C75B] md:block"
              >
                Réserver
              </Link>

              <button
                aria-label="Ouvrir le menu"
                className="flex h-11 w-11 items-center justify-center border border-white/40 bg-black/20 backdrop-blur-sm md:hidden"
              >
                <span className="flex w-5 flex-col gap-[5px]">
                  <span className="h-px w-full bg-white" />
                  <span className="h-px w-full bg-white" />
                  <span className="h-px w-3/4 bg-white" />
                </span>
              </button>
            </div>
          </header>

          {/* =====================================================
              HERO CONTENT
          ===================================================== */}

          <div className="absolute inset-x-0 bottom-0 z-10 px-7 pb-8 md:px-12 md:pb-12 lg:px-16 lg:pb-14">
            <div className="mx-auto flex max-w-[1450px] flex-col justify-between gap-12 lg:flex-row lg:items-end">
              <div className="max-w-6xl">
                <div className="mb-8 flex items-center gap-4">
                  <span
                    className="h-px w-14"
                    style={{ backgroundColor: gold }}
                  />

                  <span className="text-[8px] uppercase tracking-[0.34em] text-white/65">
                    NUBI · Cotonou · Terrasse
                  </span>
                </div>

                <div className="relative">
                  <h1 className="font-revolve text-[23vw] leading-[0.67] tracking-[-0.045em] text-[#F5F3EE] sm:text-[9rem] md:text-[11rem] lg:text-[14rem]">
                    Dehors.
                  </h1>

                  <span
                    className="absolute -right-2 top-0 hidden h-2 w-2 md:block"
                    style={{ backgroundColor: gold }}
                  />
                </div>

                <p className="mt-9 max-w-xl text-[14px] leading-7 text-white/70 md:text-[15px]">
                  Une terrasse ouverte sur la lumière, l'air marin et les
                  longues journées de Cotonou.
                </p>
              </div>

              {/* HERO CTA */}

              <Link
                href="/reservation"
                className="group flex w-fit items-center gap-7 border border-[#F5F3EE]/70 bg-[#F5F3EE] px-6 py-4 text-[8px] uppercase tracking-[0.25em] text-[#17352B] transition hover:border-[#D4A44B] hover:bg-[#D4A44B]"
              >
                Réserver une table

                <span className="flex h-8 w-8 items-center justify-center bg-[#17352B] text-[#F5F3EE]">
                  <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            </div>

            <div className="mx-auto mt-12 flex max-w-[1450px] items-center justify-between border-t border-white/20 pt-5">
              <span className="text-[8px] uppercase tracking-[0.28em] text-white/50">
                Route des Pêches · Togbin
              </span>

              <span className="hidden items-center gap-3 text-[8px] uppercase tracking-[0.28em] text-white/50 md:flex">
                Découvrir
                <ArrowDown className="h-3 w-3" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          INTRO
      ========================================================= */}

      <section className="px-6 py-28 md:px-12 md:py-40">
        <div className="mx-auto max-w-[1300px]">
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-24">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3">
                <span
                  className="h-px w-8"
                  style={{ backgroundColor: gold }}
                />

                <p
                  className="text-[8px] uppercase tracking-[0.32em]"
                  style={{ color: green }}
                >
                  L'esprit de la terrasse
                </p>
              </div>

              <div
                className="mt-8 h-px w-16"
                style={{ backgroundColor: stone }}
              />

              <p
                className="mt-8 max-w-xs text-[14px] leading-7"
                style={{ color: muted }}
              >
                Une autre manière de vivre NUBI.
              </p>

              <div className="mt-16 hidden text-[8px] uppercase tracking-[0.3em] lg:block">
                <span style={{ color: gold }}>01</span>
                <span className="mx-3" style={{ color: stone }}>
                  /
                </span>
                <span style={{ color: muted }}>Terrasse</span>
              </div>
            </div>

            <div className="lg:col-span-8">
              <h2 className="font-revolve text-[52px] leading-[0.88] tracking-[-0.025em] md:text-[82px]">
                Le soleil,
                <br />
                <span style={{ color: green }}>le vent,</span>
                <br />
                <span style={{ color: "#8B867E" }}>et le temps.</span>
              </h2>

              <div className="mt-12 grid gap-8 border-t pt-8 md:grid-cols-2" style={{ borderColor: stone }}>
                <p
                  className="text-[14px] leading-8"
                  style={{ color: muted }}
                >
                  La terrasse est pensée comme un espace de respiration. Une
                  extension naturelle de NUBI où la lumière et la végétation
                  prennent autant de place que la table.
                </p>

                <p
                  className="text-[14px] leading-8"
                  style={{ color: muted }}
                >
                  On y vient pour déjeuner, prendre un verre, retrouver
                  quelqu'un ou simplement profiter de cette sensation
                  particulière d'être dehors.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          LARGE IMAGE
      ========================================================= */}

      <section className="px-3 md:px-5">
        <div
          className="relative mx-auto max-w-[1500px] overflow-hidden"
          style={{ backgroundColor: black }}
        >
          <div className="relative h-[65vh] min-h-[520px]">
            <Image
              src={gallery[1]}
              alt="Table extérieure"
              fill
              sizes="100vw"
              className="object-cover transition duration-1000 hover:scale-[1.025]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />

            <div className="absolute left-8 top-8 md:left-12 md:top-12">
              <span
                className="border px-3 py-2 text-[7px] uppercase tracking-[0.28em] text-white/80"
                style={{ borderColor: "rgba(245,243,238,.35)" }}
              >
                02 / Atmosphère
              </span>
            </div>

            <div className="absolute bottom-8 left-8 md:bottom-12 md:left-12">
              <p className="font-revolve text-5xl leading-none text-[#F5F3EE] md:text-7xl">
                À ciel ouvert.
              </p>

              <div className="mt-5 flex items-center gap-3">
                <span
                  className="h-px w-8"
                  style={{ backgroundColor: gold }}
                />

                <p className="text-[8px] uppercase tracking-[0.28em] text-white/60">
                  NUBI Terrasse
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          MOMENTS
      ========================================================= */}

      <section className="px-6 py-28 md:px-12 md:py-40">
        <div className="mx-auto max-w-[1300px]">
          <div
            className="flex flex-col justify-between gap-8 border-b pb-10 md:flex-row md:items-end"
            style={{ borderColor: stone }}
          >
            <div>
              <div className="flex items-center gap-3">
                <span
                  className="h-px w-8"
                  style={{ backgroundColor: gold }}
                />

                <p
                  className="text-[8px] uppercase tracking-[0.3em]"
                  style={{ color: green }}
                >
                  Une journée à NUBI
                </p>
              </div>

              <h2 className="mt-6 font-revolve text-[54px] leading-[0.9] md:text-[80px]">
                Au fil
                <br />
                <span style={{ color: green }}>des heures.</span>
              </h2>
            </div>

            <p
              className="max-w-sm text-[14px] leading-7"
              style={{ color: muted }}
            >
              La terrasse change naturellement de visage au fil de la journée.
            </p>
          </div>

          <div className="grid gap-0 md:grid-cols-3">
            {moments.map((moment, index) => (
              <article
                key={moment.number}
                className={`group relative min-h-[390px] border-b py-10 md:px-8 md:py-12 ${
                  index !== 0 ? "md:border-l" : ""
                }`}
                style={{ borderColor: stone }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-[9px] tracking-[0.25em]"
                    style={{ color: gold }}
                  >
                    {moment.number}
                  </span>

                  {index === 0 && (
                    <Sun
                      className="h-5 w-5"
                      style={{ color: green }}
                      strokeWidth={1}
                    />
                  )}

                  {index === 1 && (
                    <Waves
                      className="h-5 w-5"
                      style={{ color: green }}
                      strokeWidth={1}
                    />
                  )}

                  {index === 2 && (
                    <Martini
                      className="h-5 w-5"
                      style={{ color: green }}
                      strokeWidth={1}
                    />
                  )}
                </div>

                <div className="mt-28">
                  <p
                    className="text-[8px] uppercase tracking-[0.28em]"
                    style={{ color: muted }}
                  >
                    {moment.label}
                  </p>

                  <h3
                    className="mt-3 font-revolve text-[42px] leading-none"
                    style={{ color: green }}
                  >
                    {moment.title}
                  </h3>

                  <p
                    className="mt-5 max-w-xs text-[14px] leading-7"
                    style={{ color: muted }}
                  >
                    {moment.text}
                  </p>
                </div>

                <div
                  className="absolute bottom-0 left-0 h-px w-0 transition-all duration-500 group-hover:w-full"
                  style={{ backgroundColor: gold }}
                />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          SPLIT GALLERY
      ========================================================= */}

      <section className="px-3 md:px-5">
        <div className="mx-auto grid max-w-[1500px] gap-3 md:grid-cols-12">
          <div className="group relative h-[650px] overflow-hidden md:col-span-7">
            <Image
              src={gallery[2]}
              alt="Moment sur la terrasse"
              fill
              sizes="60vw"
              className="object-cover transition duration-1000 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2119]/80 via-transparent to-black/10" />

            <div className="absolute left-7 top-7 md:left-10 md:top-10">
              <span className="text-[8px] uppercase tracking-[0.3em] text-white/60">
                03 / Le moment
              </span>
            </div>

            <div className="absolute bottom-8 left-8 md:bottom-10 md:left-10">
              <p className="font-revolve text-4xl leading-none text-[#F5F3EE] md:text-6xl">
                Rester un peu.
              </p>
            </div>
          </div>

          <div
            className="relative min-h-[650px] overflow-hidden p-8 md:col-span-5 md:p-12"
            style={{
              backgroundColor: green,
              color: offWhite,
            }}
          >
            <div
              className="absolute right-0 top-0 h-56 w-56 rounded-full blur-3xl"
              style={{ backgroundColor: "rgba(212,164,75,.08)" }}
            />

            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[8px] uppercase tracking-[0.28em] text-white/55">
                  04 / L'expérience
                </span>

                <span
                  className="h-2 w-2"
                  style={{ backgroundColor: gold }}
                />
              </div>

              <div>
                <h3 className="font-revolve text-[52px] leading-[0.88] md:text-[70px]">
                  Pas besoin
                  <br />
                  <span style={{ color: yellow }}>de se presser.</span>
                </h3>

                <p className="mt-8 max-w-sm text-[14px] leading-7 text-white/60">
                  Une terrasse pensée pour les conversations qui s'étirent,
                  les repas qui prennent leur temps et les couchers de soleil
                  qu'on regarde jusqu'au bout.
                </p>

                <Link
                  href="/reservation"
                  className="group mt-9 inline-flex items-center gap-5 border-b pb-3 text-[8px] uppercase tracking-[0.25em] text-white transition"
                  style={{ borderColor: "rgba(212,164,75,.65)" }}
                >
                  Réserver

                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          STATEMENT
      ========================================================= */}

      <section className="relative px-6 py-32 md:px-12 md:py-44">
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
          style={{ backgroundColor: "rgba(23,53,43,.055)" }}
        />

        <div className="relative mx-auto max-w-[1100px] text-center">
          <div className="flex items-center justify-center gap-4">
            <span
              className="h-px w-8"
              style={{ backgroundColor: gold }}
            />

            <p
              className="text-[8px] uppercase tracking-[0.3em]"
              style={{ color: green }}
            >
              NUBI · Terrasse
            </p>

            <span
              className="h-px w-8"
              style={{ backgroundColor: gold }}
            />
          </div>

          <h2
            className="mt-8 font-revolve text-[58px] leading-[0.87] tracking-[-0.025em] md:text-[100px]"
            style={{ color: charcoal }}
          >
            La journée
            <br />
            <span style={{ color: green }}>autrement.</span>
          </h2>

          <p
            className="mx-auto mt-9 max-w-md text-[14px] leading-7"
            style={{ color: muted }}
          >
            Du premier café aux dernières lumières du sunset, la terrasse
            accompagne chaque moment sans jamais imposer son rythme.
          </p>
        </div>
      </section>

      {/* =========================================================
          FINAL CTA
      ========================================================= */}

      <section className="px-3 pb-3 md:px-5 md:pb-5">
        <div
          className="relative min-h-[650px] overflow-hidden"
          style={{ backgroundColor: black }}
        >
          <Image
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2200&q=90"
            alt="Coucher de soleil"
            fill
            sizes="100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-[#0E2119]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08120E]/90 via-[#0E2119]/10 to-black/20" />

          <div className="pointer-events-none absolute inset-5 border border-white/15 md:inset-6" />

          <div className="relative z-10 flex min-h-[650px] flex-col items-center justify-end px-6 pb-12 text-center md:pb-16">
            <p className="text-[8px] uppercase tracking-[0.32em] text-white/60">
              Route des Pêches · Cotonou
            </p>

            <h2 className="mt-6 font-revolve text-[58px] leading-[0.82] text-[#F5F3EE] md:text-[100px]">
              Prenez
              <br />
              <span style={{ color: yellow }}>place.</span>
            </h2>

            <p className="mt-7 max-w-md text-[14px] leading-7 text-white/65">
              Le soleil descend. La table vous attend.
            </p>

            <Link
              href="/reservation"
              className="group mt-9 flex items-center gap-6 border border-[#F5F3EE] bg-[#F5F3EE] px-6 py-3 text-[8px] uppercase tracking-[0.25em] text-[#17352B] transition hover:border-[#D4A44B] hover:bg-[#D4A44B]"
            >
              Réserver une table

              <span className="flex h-8 w-8 items-center justify-center bg-[#17352B] text-[#F5F3EE]">
                <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================
          FOOTER
      ========================================================= */}
    </main>
  );
}
