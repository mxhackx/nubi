"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight, ArrowRight, Menu, X } from "lucide-react";
import { useState } from "react";

/* =========================================================
   NUBI — DIRECTION ARTISTIQUE
========================================================= */

const COLORS = {
  charcoal: "#1C1B1A",
  charcoalDeep: "#141312",
  ivory: "#F5F3EE",
  ivoryMuted: "#C8C3B9",
  gold: "#D4A44B",
  yellow: "#F1C75B",
  green: "#18382D",
  greenDeep: "#10271F",
};

/* =========================================================
   WORLDS
========================================================= */

const worlds = [
  {
    number: "01",
    title: "LA TABLE",
    subtitle: "GASTRONOMIE",
    description:
      "Une cuisine précise, instinctive et généreuse. Une expérience pensée autour de la matière, du goût et du détail.",
    image:
      "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=2200&q=90",
    href: "/restaurant",
    className: "md:col-span-7",
  },
  {
    number: "02",
    title: "LA TERRASSE",
    subtitle: "AIR · LUMIÈRE · COCKTAILS",
    description:
      "Un espace ouvert entre végétation, lumière et mouvement. Un autre rythme, une autre manière de vivre NUBI.",
    image:
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=2200&q=90",
    href: "/terrasse",
    className: "md:col-span-5 md:mt-32",
  },
  {
    number: "03",
    title: "LA NUIT",
    subtitle: "MUSIC · ENERGY · MOVEMENT",
    description:
      "Lorsque la lumière disparaît, NUBI change de visage. Musique, silhouettes, lumière ambrée et énergie.",
    image:
      "https://images.unsplash.com/photo-1571266028243-d220c9c3b9d2?auto=format&fit=crop&w=2200&q=90",
    href: "/club",
    className: "md:col-span-8 md:ml-auto",
  },
];

/* =========================================================
   EVENTS
========================================================= */

const events = [
  {
    date: "18",
    month: "OCT",
    title: "NUBI AFTER DARK",
    category: "NIGHTLIFE",
    description:
      "Une nuit pensée autour de la musique, des cocktails et de l'énergie NUBI.",
    image:
      "https://images.unsplash.com/photo-1571266028243-d220c9c3b9d2?auto=format&fit=crop&w=1800&q=85",
  },
  {
    date: "25",
    month: "OCT",
    title: "NUBI LIVE",
    category: "MUSIC",
    description:
      "Une soirée live entre performances, cuisine et cocktails.",
    image:
      "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1800&q=85",
  },
  {
    date: "31",
    month: "OCT",
    title: "NUBI HALLOWEEN",
    category: "SPECIAL NIGHT",
    description:
      "Une nuit hors du temps. Dress code, musique et expérience immersive.",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1800&q=85",
  },
];

/* =========================================================
   EVENTS SECTION
========================================================= */

export function EventsSection() {
  return (
    <section
      id="events"
      className="
        relative overflow-hidden
        bg-[#1C1B1A]
        px-6 py-28
        text-[#F5F3EE]
        md:px-12 md:py-40
        lg:px-20
      "
    >
      {/* AMBER ATMOSPHERE */}

      <div
        className="
          pointer-events-none absolute
          -left-40 top-1/3
          h-[500px] w-[500px]
          rounded-full
          bg-[#D4A44B]/[0.07]
          blur-[160px]
        "
      />

      <div
        className="
          pointer-events-none absolute
          right-[-20%] bottom-[-30%]
          h-[600px] w-[600px]
          rounded-full
          bg-[#18382D]/20
          blur-[180px]
        "
      />

      <div className="relative mx-auto max-w-[1500px]">

        {/* HEADER */}

        <div className="mb-20 grid gap-10 md:grid-cols-12 md:items-end">

          <div className="md:col-span-7">

            <span className="text-[10px] uppercase tracking-[0.4em] text-[#D4A44B]">
              04 / Events
            </span>

            <h2
              className="
                mt-7 font-revolve
                text-5xl leading-[0.85]
                md:text-7xl
                lg:text-[8rem]
              "
            >
              WHAT'S
              <br />
              <span className="text-[#F5F3EE]/20">
                HAPPENING.
              </span>
            </h2>

          </div>

          <div className="md:col-span-4 md:col-start-9">

            <p className="max-w-sm text-sm leading-7 text-[#C8C3B9]/65">
              Des nuits particulières, des artistes, des performances
              et des rendez-vous qui donnent un autre rythme à NUBI.
            </p>

            <Link
              href="/events"
              className="
                mt-7 inline-flex items-center gap-3
                text-[10px] uppercase
                tracking-[0.25em]
                text-[#C8C3B9]
                transition-colors
                hover:text-[#D4A44B]
              "
            >
              Tous les événements

              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

          </div>
        </div>

        {/* EVENTS */}

        <div className="divide-y divide-[#F5F3EE]/[0.08] border-y border-[#F5F3EE]/[0.08]">

          {events.map((event) => (
            <Link
              href="/events"
              key={event.title}
              className="group block"
            >
              <article
                className="
                  grid gap-8 py-8
                  transition-all duration-500
                  md:grid-cols-[110px_1fr_1.2fr_auto]
                  md:items-center
                  md:py-10
                "
              >

                {/* DATE */}

                <div className="flex items-end gap-2 md:block">

                  <span
                    className="
                      font-revolve
                      text-5xl leading-none
                      text-[#F5F3EE]
                      md:text-6xl
                    "
                  >
                    {event.date}
                  </span>

                  <span className="text-[10px] tracking-[0.25em] text-[#D4A44B] md:mt-2 md:block">
                    {event.month}
                  </span>

                </div>

                {/* IMAGE */}

                <div className="relative hidden aspect-[16/9] overflow-hidden md:block">

                  <img
                    src={event.image}
                    alt={event.title}
                    className="
                      h-full w-full object-cover
                      saturate-[0.8]
                      brightness-[0.8]
                      transition-all duration-700
                      group-hover:scale-105
                      group-hover:saturate-100
                      group-hover:brightness-100
                    "
                  />

                  <div className="absolute inset-0 bg-[#1C1B1A]/20 transition-colors duration-500 group-hover:bg-[#1C1B1A]/5" />

                </div>

                {/* TEXT */}

                <div>

                  <span className="text-[9px] uppercase tracking-[0.3em] text-[#D4A44B]">
                    {event.category}
                  </span>

                  <h3
                    className="
                      mt-3 font-revolve
                      text-3xl leading-none
                      md:text-4xl
                    "
                  >
                    {event.title}
                  </h3>

                  <p className="mt-4 max-w-md text-xs leading-6 text-[#C8C3B9]/55">
                    {event.description}
                  </p>

                </div>

                {/* ARROW */}

                <div
                  className="
                    flex h-11 w-11
                    items-center justify-center
                    border border-[#F5F3EE]/10
                    text-[#C8C3B9]/60
                    transition-all duration-500
                    group-hover:border-[#D4A44B]
                    group-hover:bg-[#D4A44B]
                    group-hover:text-[#1C1B1A]
                  "
                >
                  <ArrowUpRight className="h-4 w-4" />
                </div>

              </article>
            </Link>
          ))}

        </div>
      </div>
    </section>
  );
}

/* =========================================================
   AVIS
========================================================= */

const testimonials = [
  {
    quote:
      "Une atmosphère complètement différente de ce qu'on peut trouver à Cotonou. On vient pour dîner et finalement on reste toute la nuit.",
    author: "Sarah A.",
    type: "Visite · Restaurant",
  },
  {
    quote:
      "Le lieu change complètement entre le début de soirée et la nuit. L'ambiance est incroyable.",
    author: "Kevin M.",
    type: "Visite · Nightlife",
  },
  {
    quote:
      "La terrasse est magnifique, la cuisine est soignée et le service crée vraiment une expérience.",
    author: "Mélanie D.",
    type: "Visite · Terrasse",
  },
];

export function ReviewsSection() {
  const [activeReview, setActiveReview] = useState(0);

  const review = testimonials[activeReview];

  return (
    <section
      id="reviews"
      className="
        relative overflow-hidden
        bg-[#18382D]
        px-6 py-32
        text-[#F5F3EE]
        md:px-12 md:py-44
        lg:px-20
      "
    >

      {/* SOFT LIGHT */}

      <div
        className="
          pointer-events-none absolute
          left-1/2 top-1/2
          h-[600px] w-[600px]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-[#F1C75B]/[0.035]
          blur-[140px]
        "
      />

      {/* BOTANICAL SHAPE */}

      <div
        className="
          pointer-events-none absolute
          right-[8%] top-[12%]
          h-[420px] w-[220px]
          rotate-[28deg]
          rounded-[50%]
          border border-[#F5F3EE]/[0.04]
          bg-[#F5F3EE]/[0.01]
        "
      />

      <div
        className="
          pointer-events-none absolute
          right-[14%] top-[18%]
          h-[330px] w-[160px]
          rotate-[28deg]
          rounded-[50%]
          border border-[#D4A44B]/[0.08]
        "
      />

      <div className="relative mx-auto max-w-[1300px]">

        {/* HEADER */}

        <div className="text-center">

          <span className="text-[10px] uppercase tracking-[0.4em] text-[#F1C75B]">
            05 / NUBI
          </span>

          <h2
            className="
              mt-7 font-revolve
              text-5xl leading-[0.85]
              md:text-7xl
              lg:text-[8rem]
            "
          >
            THEY
            <br />
            <span className="text-[#F5F3EE]/20">
              FELT IT.
            </span>
          </h2>

        </div>

        {/* QUOTE */}

        <div className="mx-auto mt-20 max-w-5xl text-center md:mt-28">

          <div className="mb-10 font-serif text-7xl leading-none text-[#D4A44B]/60">
            “
          </div>

          <blockquote
            className="
              font-revolve
              text-3xl leading-[1.1]
              md:text-5xl
              lg:text-6xl
            "
          >
            {review.quote}
          </blockquote>

          <div className="mt-10">

            <p className="text-xs uppercase tracking-[0.25em] text-[#F5F3EE]/80">
              {review.author}
            </p>

            <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-[#F5F3EE]/35">
              {review.type}
            </p>

          </div>
        </div>

        {/* NAVIGATION */}

        <div className="mt-16 flex items-center justify-center gap-3">

          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveReview(index)}
              aria-label={`Avis ${index + 1}`}
              className={`
                h-px transition-all duration-500
                ${
                  index === activeReview
                    ? "w-16 bg-[#D4A44B]"
                    : "w-8 bg-[#F5F3EE]/20 hover:bg-[#F5F3EE]/40"
                }
              `}
            />
          ))}

        </div>

        {/* BOTTOM TEXT */}

        <div className="mt-20 flex justify-center">

          <p className="max-w-md text-center text-xs leading-6 text-[#F5F3EE]/35">
            Une expérience se raconte rarement en quelques mots.
            Merci à celles et ceux qui viennent vivre NUBI.
          </p>

        </div>

      </div>
    </section>
  );
}

/* =========================================================
   HOME
========================================================= */

export default function NubiHome() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="overflow-x-hidden bg-[#1C1B1A] text-[#F5F3EE]">

      {/* =========================================================
          GLOBAL ATMOSPHERE
      ========================================================= */}

      <div className="pointer-events-none fixed inset-0 z-[60] opacity-[0.025] mix-blend-screen">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.7'/%3E%3C/svg%3E\")",
          }}
        />
      </div>


      {/* =========================================================
          MOBILE MENU
      ========================================================= */}

      {menuOpen && (
        <div
          className="
            fixed inset-0 z-40
            flex flex-col
            bg-[#1C1B1A]
            px-7 pb-8 pt-32
            min-[1100px]:hidden
          "
        >

          {/* GREEN ATMOSPHERE */}

          <div
            className="
              pointer-events-none absolute
              right-[-120px] top-[20%]
              h-[400px] w-[400px]
              rounded-full
              bg-[#18382D]/40
              blur-[130px]
            "
          />

          {/* GOLD LIGHT */}

          <div
            className="
              pointer-events-none absolute
              left-[-180px] bottom-[10%]
              h-[350px] w-[350px]
              rounded-full
              bg-[#D4A44B]/[0.06]
              blur-[120px]
            "
          />

          <div className="relative flex flex-1 flex-col gap-8">

            {[
              ["Univers", "#worlds"],
              ["NUBI", "#nubi"],
              ["Événements", "#events"],
              ["Avis", "#reviews"],
              ["Contact", "#contact"],
            ].map(([label, href]) => (
              <Link
                key={label}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="
                  font-revolve
                  text-5xl
                  text-[#F5F3EE]
                  transition-colors
                  hover:text-[#D4A44B]
                "
              >
                {label}
              </Link>
            ))}

          </div>

          <Link
            href="/reservation"
            onClick={() => setMenuOpen(false)}
            className="
              relative
              border border-[#D4A44B]
              bg-[#D4A44B]
              px-6 py-4
              text-center
              text-xs uppercase
              tracking-[0.25em]
              text-[#1C1B1A]
            "
          >
            Réserver
          </Link>

        </div>
      )}

      {/* =========================================================
          HERO
      ========================================================= */}

      <section className="relative min-h-screen overflow-hidden bg-[#1C1B1A]">

        {/* BACKGROUND IMAGE */}

        <div className="absolute inset-0">

          <img
            src="https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=2400&q=90"
            alt=""
            className="
              h-full w-full object-cover
              scale-[1.08]
              opacity-40
              saturate-[0.75]
            "
          />

          {/* CINEMATIC GRADIENT */}

          <div className="absolute inset-0 bg-gradient-to-b from-[#1C1B1A]/90 via-[#1C1B1A]/35 to-[#1C1B1A]" />

          {/* BOTANICAL GREEN */}

          <div
            className="
              absolute
              -left-[15%] top-[25%]
              h-[550px] w-[550px]
              rounded-full
              bg-[#18382D]/30
              blur-[170px]
            "
          />

          {/* AMBER LIGHT */}

          <div
            className="
              absolute
              -right-[10%] top-[20%]
              h-[500px] w-[500px]
              rounded-full
              bg-[#D4A44B]/[0.13]
              blur-[170px]
            "
          />

          {/* WARM FOG */}

          <div
            className="
              absolute bottom-0 left-[-10%]
              h-[35%] w-[120%]
              bg-[#F5F3EE]/[0.035]
              blur-[90px]
            "
          />

        </div>

        {/* THIN VERTICAL LINE */}

        <div className="absolute bottom-0 left-1/2 hidden h-28 w-px bg-[#F5F3EE]/15 md:block" />

        <div
          className="
            relative z-10
            flex min-h-screen
            flex-col justify-between
            px-6 pb-10 pt-36
            md:px-12 md:pt-44
            lg:px-20
          "
        >

          <div>

            <div className="mb-8 flex items-center gap-4">

              <span className="h-px w-12 bg-[#D4A44B]" />

              <span className="text-[10px] uppercase tracking-[0.35em] text-[#F5F3EE]/55">
                Togbin · Route des Pêches · Bénin
              </span>

            </div>

            <h1
              className="
                font-revolve
                text-[26vw]
                leading-[0.68]
                tracking-[-0.045em]
                text-[#F5F3EE]
                md:text-[22vw]
              "
            >
              NUBI
            </h1>

            <div className="mt-12 max-w-xl md:ml-[8vw]">

              <p className="text-[11px] uppercase tracking-[0.3em] text-[#D4A44B]">
                Urban · Gastronomy · Nightlife
              </p>

              <p className="mt-6 text-base leading-8 text-[#C8C3B9]/70 md:text-lg">
                Un lieu qui change avec la lumière.
                <br />
                Trois univers, une même expérience.
              </p>

            </div>
          </div>

          <div className="flex items-end justify-between">

            <div
              className="
                hidden max-w-xs
                text-[11px] uppercase
                leading-6 tracking-[0.18em]
                text-[#C8C3B9]/45
                md:block
              "
            >
              Gastronomie
              <br />
              Terrasse
              <br />
              Nightlife
            </div>

            <a
              href="#worlds"
              className="
                group flex items-center gap-4
                text-[10px] uppercase
                tracking-[0.28em]
                text-[#C8C3B9]
              "
            >
              Explorer

              <span
                className="
                  flex h-11 w-11
                  items-center justify-center
                  border border-[#F5F3EE]/20
                  transition-all duration-500
                  group-hover:border-[#D4A44B]
                  group-hover:bg-[#D4A44B]
                  group-hover:text-[#1C1B1A]
                "
              >
                <ArrowDown size={15} />
              </span>
            </a>

          </div>
        </div>
      </section>

      {/* =========================================================
          INTRO
      ========================================================= */}

      <section
        id="nubi"
        className="
          relative overflow-hidden
          bg-[#F5F3EE]
          px-6 py-32
          text-[#1C1B1A]
          md:px-12 md:py-48
          lg:px-20
        "
      >

        {/* BOTANICAL SHAPE */}

        <div
          className="
            pointer-events-none absolute
            -right-20 top-1/2
            h-[450px] w-[300px]
            rotate-[25deg]
            rounded-[50%]
            border border-[#18382D]/[0.08]
            bg-[#18382D]/[0.025]
          "
        />

        <div
          className="
            pointer-events-none absolute
            -right-40 top-[35%]
            h-[350px] w-[350px]
            rounded-full
            bg-[#D4A44B]/[0.08]
            blur-[120px]
          "
        />

        <div className="mx-auto max-w-[1400px]">

          <div className="grid gap-20 md:grid-cols-12">

            <div className="md:col-span-3">

              <span className="text-[10px] uppercase tracking-[0.35em] text-[#D4A44B]">
                00 / NUBI
              </span>

            </div>

            <div className="md:col-span-8 md:col-start-5">

              <h2
                className="
                  font-revolve
                  text-5xl leading-[0.9]
                  text-[#1C1B1A]
                  md:text-7xl
                  lg:text-[7rem]
                "
              >
                THREE WORLDS.
                <br />
                <span className="text-[#1C1B1A]/20">
                  ONE EXPERIENCE.
                </span>
              </h2>

              <p
                className="
                  mt-12 max-w-2xl
                  text-base leading-8
                  text-[#1C1B1A]/55
                  md:text-lg
                "
              >
                NUBI est un espace qui refuse de rester immobile.
                La table, la terrasse et la nuit possèdent chacun leur
                propre rythme. Trois expériences différentes réunies
                par une même identité.
              </p>

            </div>

          </div>
        </div>
      </section>

      {/* =========================================================
          WORLDS
      ========================================================= */}

      <section
        id="worlds"
        className="
          relative
          bg-[#1C1B1A]
          px-6 py-28
          md:px-12 md:py-40
          lg:px-20
        "
      >

        {/* SUBTLE GREEN LIGHT */}

        <div
          className="
            pointer-events-none absolute
            left-[-20%] top-[35%]
            h-[600px] w-[600px]
            rounded-full
            bg-[#18382D]/25
            blur-[180px]
          "
        />

        <div className="relative mx-auto max-w-[1500px]">

          <div className="mb-24 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">

            <div>

              <span className="text-[10px] uppercase tracking-[0.35em] text-[#D4A44B]">
                The experiences
              </span>

              <h2
                className="
                  mt-6 font-revolve
                  text-5xl leading-[0.9]
                  md:text-7xl
                "
              >
                ENTER
                <br />
                <span className="text-[#F5F3EE]/25">
                  NUBI.
                </span>
              </h2>

            </div>

            <p className="max-w-sm text-xs leading-7 text-[#C8C3B9]/50">
              Trois espaces. Trois atmosphères.
              Une destination qui ne ressemble à aucune autre.
            </p>

          </div>

          <div className="grid gap-8 md:grid-cols-12">

            {worlds.map((world) => (
              <Link
                href={world.href}
                key={world.title}
                className={`group block ${world.className}`}
              >
                <article>

                  <div className="relative aspect-[4/5] overflow-hidden md:aspect-[4/5]">

                    <img
                      src={world.image}
                      alt={world.title}
                      className="
                        h-full w-full object-cover
                        saturate-[0.8]
                        brightness-[0.8]
                        transition-all duration-[1200ms]
                        group-hover:scale-[1.06]
                        group-hover:saturate-100
                        group-hover:brightness-100
                      "
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B1A] via-transparent to-[#1C1B1A]/10" />

                    {/* GOLD TOP DETAIL */}

                    <div className="absolute left-5 top-5 flex items-center gap-3 md:left-7 md:top-7">

                      <span className="text-[10px] tracking-[0.25em] text-[#F5F3EE]/50">
                        {world.number}
                      </span>

                      <span className="h-px w-8 bg-[#D4A44B]" />

                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">

                      <span className="text-[9px] uppercase tracking-[0.28em] text-[#F5F3EE]/55">
                        {world.subtitle}
                      </span>

                      <h3
                        className="
                          mt-4 font-revolve
                          text-4xl leading-none
                          md:text-6xl
                        "
                      >
                        {world.title}
                      </h3>

                      <p className="mt-5 max-w-md text-xs leading-6 text-[#C8C3B9]/60">
                        {world.description}
                      </p>

                      <div
                        className="
                          mt-7 flex items-center gap-3
                          text-[9px] uppercase
                          tracking-[0.25em]
                          text-[#C8C3B9]/65
                          transition-colors
                          group-hover:text-[#D4A44B]
                        "
                      >
                        Découvrir

                        <ArrowUpRight
                          size={14}
                          className="
                            transition-transform duration-500
                            group-hover:translate-x-1
                            group-hover:-translate-y-1
                          "
                        />
                      </div>

                    </div>

                  </div>

                </article>
              </Link>
            ))}

          </div>
        </div>
      </section>

      {/* =========================================================
          CRYSTAL / STATEMENT
      ========================================================= */}

      <section className="relative min-h-[90vh] overflow-hidden bg-[#1C1B1A]">

        {/* ABSTRACT BOTANICAL FORM */}

        <div
          className="
            absolute left-1/2 top-1/2
            h-[500px] w-[280px]
            -translate-x-1/2
            -translate-y-1/2
            rotate-[25deg]
            rounded-[50%]
            border border-[#F5F3EE]/[0.07]
            bg-gradient-to-br
            from-[#F5F3EE]/[0.05]
            via-transparent
            to-[#D4A44B]/[0.08]
            shadow-[0_0_120px_rgba(212,164,75,0.04)]
          "
        />

        <div
          className="
            absolute left-1/2 top-1/2
            h-[350px] w-[120px]
            -translate-x-1/2
            -translate-y-1/2
            rotate-[25deg]
            rounded-[50%]
            border border-[#F5F3EE]/[0.07]
          "
        />

        {/* WARM GLOW */}

        <div
          className="
            absolute left-1/2 top-1/2
            h-[700px] w-[700px]
            -translate-x-1/2
            -translate-y-1/2
            rounded-full
            bg-[#D4A44B]/[0.07]
            blur-[160px]
          "
        />

        {/* GREEN GLOW */}

        <div
          className="
            absolute left-[15%] top-[25%]
            h-[400px] w-[400px]
            rounded-full
            bg-[#18382D]/30
            blur-[150px]
          "
        />

        <div className="relative z-10 flex min-h-[90vh] items-center justify-center px-6 text-center">

          <div>

            <span className="text-[10px] uppercase tracking-[0.4em] text-[#D4A44B]">
              NUBI / 01
            </span>

            <h2
              className="
                mt-8 font-revolve
                text-6xl leading-[0.82]
                md:text-8xl
                lg:text-[10rem]
              "
            >
              FEEL
              <br />
              <span className="text-[#F5F3EE]/20">
                THE
              </span>
              <br />
              NIGHT.
            </h2>

          </div>

        </div>
      </section>

      {/* =========================================================
          AMBER / GREEN ATMOSPHERE
      ========================================================= */}

      <section
        className="
          relative overflow-hidden
          bg-[#18382D]
          px-6 py-32
          md:px-12 md:py-44
          lg:px-20
        "
      >

        {/* GOLD LIGHT */}

        <div
          className="
            absolute -right-40 top-1/2
            h-[600px] w-[600px]
            -translate-y-1/2
            rounded-full
            bg-[#D4A44B]/[0.14]
            blur-[180px]
          "
        />

        {/* SMALL LIGHT */}

        <div
          className="
            absolute left-[10%] top-[-20%]
            h-[400px] w-[400px]
            rounded-full
            bg-[#F1C75B]/[0.06]
            blur-[140px]
          "
        />

        <div className="relative mx-auto max-w-[1400px]">

          <div className="grid gap-16 md:grid-cols-12">

            <div className="md:col-span-3">

              <span className="text-[10px] uppercase tracking-[0.35em] text-[#F5F3EE]/45">
                After dark
              </span>

            </div>

            <div className="md:col-span-8 md:col-start-5">

              <h2
                className="
                  font-revolve
                  text-5xl leading-[0.85]
                  md:text-7xl
                  lg:text-[8rem]
                "
              >
                WHEN THE
                <br />
                LIGHT
                <br />
                <span className="text-[#D4A44B]">
                  CHANGES.
                </span>
              </h2>

              <p className="mt-12 max-w-xl text-sm leading-7 text-[#F5F3EE]/60 md:text-base">
                Quand la nuit tombe, l'énergie monte.
                Musique, lumière, cocktails et silhouettes se mélangent
                pour créer une autre version de NUBI.
              </p>

              <Link
                href="/club"
                className="
                  mt-10 inline-flex items-center gap-4
                  border border-[#F5F3EE]/25
                  px-6 py-4
                  text-[10px] uppercase
                  tracking-[0.25em]
                  text-[#F5F3EE]
                  transition-all
                  hover:border-[#D4A44B]
                  hover:bg-[#D4A44B]
                  hover:text-[#1C1B1A]
                "
              >
                Découvrir la nuit

                <ArrowUpRight size={15} />
              </Link>

            </div>

          </div>
        </div>
      </section>

      {/* =========================================================
          NUBI INSTINCT
      ========================================================= */}

      <section
        className="
          relative overflow-hidden
          bg-[#F5F3EE]
          px-6 py-32
          text-[#1C1B1A]
          md:px-12 md:py-44
          lg:px-20
        "
      >

        {/* BOTANICAL ABSTRACT FORMS */}

        <div
          className="
            pointer-events-none absolute
            right-[8%] top-1/2
            hidden
            -translate-y-1/2
            rotate-[-12deg]
            md:block
          "
        >

          <div className="mb-6 h-[2px] w-[300px] rotate-[8deg] bg-[#18382D]/20" />

          <div className="mb-6 h-[2px] w-[340px] rotate-[6deg] bg-[#D4A44B]/30" />

          <div className="mb-6 h-[2px] w-[320px] rotate-[4deg] bg-[#18382D]/15" />

          <div className="absolute -right-10 top-[-80px] h-[260px] w-[100px] rotate-[20deg] rounded-[50%] border border-[#18382D]/10" />

        </div>

        <div className="relative mx-auto max-w-[1300px]">

          <div className="max-w-4xl">

            <span className="text-[10px] uppercase tracking-[0.4em] text-[#D4A44B]">
              The NUBI instinct
            </span>

            <h2
              className="
                mt-8 font-revolve
                text-5xl leading-[0.88]
                md:text-7xl
                lg:text-[8rem]
              "
            >
              NOT MADE
              <br />
              <span className="text-[#18382D]">
                TO FIT IN.
              </span>
            </h2>

            <p className="mt-10 max-w-xl text-sm leading-8 text-[#1C1B1A]/55 md:text-base">
              Une identité brute, élégante et imprévisible.
              NUBI ne cherche pas à ressembler aux autres.
              Il crée son propre rythme entre gastronomie,
              lumière, musique et mouvement.
            </p>

          </div>

        </div>
      </section>

      {/* =========================================================
          FINAL IMAGE
      ========================================================= */}

      <section className="relative h-[75vh] min-h-[550px] overflow-hidden bg-[#1C1B1A]">

        <img
          src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=2400&q=90"
          alt=""
          className="
            h-full w-full object-cover
            saturate-[0.8]
            brightness-[0.75]
          "
        />

        <div className="absolute inset-0 bg-[#1C1B1A]/45" />

        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B1A] via-transparent to-[#1C1B1A]/45" />

        {/* AMBER LIGHT */}

        <div
          className="
            absolute right-[15%] top-1/3
            h-[350px] w-[350px]
            rounded-full
            bg-[#D4A44B]/[0.08]
            blur-[130px]
          "
        />

        <div className="absolute inset-0 flex items-center justify-center text-center">

          <div>

            <span className="text-[10px] uppercase tracking-[0.4em] text-[#F5F3EE]/55">
              Togbin · Cotonou
            </span>

            <h2
              className="
                mt-8 font-revolve
                text-7xl leading-none
                text-[#F5F3EE]
                md:text-[10rem]
              "
            >
              NUBI
            </h2>

          </div>

        </div>
      </section>

      {/* =========================================================
          EVENTS
      ========================================================= */}

      <EventsSection />

      {/* =========================================================
          REVIEWS
      ========================================================= */}

      <ReviewsSection />

      {/* =========================================================
          FINAL CTA
      ========================================================= */}

      <section
        id="contact"
        className="
          bg-[#1C1B1A]
          px-6 py-32
          md:px-12 md:py-44
          lg:px-20
        "
      >

        <div className="mx-auto max-w-[1400px]">

          <div className="border-t border-[#F5F3EE]/[0.08] pt-12 md:pt-16">

            <span className="text-[10px] uppercase tracking-[0.4em] text-[#D4A44B]">
              Your next experience
            </span>

            <div className="mt-10 flex flex-col justify-between gap-14 md:flex-row md:items-end">

              <h2
                className="
                  font-revolve
                  text-6xl leading-[0.82]
                  text-[#F5F3EE]
                  md:text-8xl
                  lg:text-[9rem]
                "
              >
                ENTER
                <br />
                <span className="text-[#F5F3EE]/20">
                  NUBI.
                </span>
              </h2>

              <div>

                <p className="mb-7 max-w-sm text-sm leading-7 text-[#C8C3B9]/50">
                  Choisissez votre univers.
                  La table, la terrasse ou la nuit.
                </p>

                <Link
                  href="/reservation"
                  className="
                    group inline-flex items-center gap-5
                    border border-[#D4A44B]
                    bg-[#D4A44B]
                    px-7 py-5
                    text-[10px] uppercase
                    tracking-[0.25em]
                    text-[#1C1B1A]
                    transition-all
                    hover:border-[#F1C75B]
                    hover:bg-[#F1C75B]
                  "
                >
                  Réserver

                  <ArrowUpRight
                    size={16}
                    className="
                      transition-transform
                      group-hover:translate-x-1
                      group-hover:-translate-y-1
                    "
                  />
                </Link>

              </div>

            </div>
          </div>
        </div>
      </section>

    </main>
  );
}