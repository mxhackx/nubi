"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight, ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import {
  fetchNews,
  fetchReviews,
  fetchSpaces,
  type ApiNews,
  type ApiReview,
  type ApiSpace,
  type SpaceType,
} from "@/lib/nubi/api";

/* =========================================================
   NUBI — DIRECTION ARTISTIQUE
========================================================= */

const COLORS = {
  charcoal: "#0A0A0B",
  charcoalDeep: "#050505",
  ivory: "#EEF3F7",
  ivoryMuted: "#D2D9DC",
  gold: "#B98CE8",
  yellow: "#46BCE4",
  green: "#130932",
  greenDeep: "#0C0620",
};

/* =========================================================
   WORLDS — libellés locaux, description et image depuis la base
========================================================= */

const worldLabels: {
  number: string;
  type: SpaceType;
  title: string;
  subtitle: string;
  href: string;
  className: string;
  fallbackImage: string;
}[] = [
  {
    number: "01",
    type: "RESTAURANT",
    title: "LA TABLE",
    subtitle: "GASTRONOMIE",
    href: "/restaurant",
    className: "md:col-span-7",
    fallbackImage: NUBI_IMAGES.evenementGrandeTable,
  },
  {
    number: "02",
    type: "TERRASSE",
    title: "LA TERRASSE",
    subtitle: "AIR · LUMIÈRE · COCKTAILS",
    href: "/terrasse",
    className: "md:col-span-5 md:mt-32",
    fallbackImage: NUBI_IMAGES.terrasseCabanesAlignees,
  },
  {
    number: "03",
    type: "BOITE",
    title: "LA NUIT",
    subtitle: "MUSIC · ENERGY · MOVEMENT",
    href: "/club",
    className: "md:col-span-8 md:ml-auto",
    fallbackImage: NUBI_IMAGES.salleNeonEscaliers,
  },
];

/* =========================================================
   RENDEZ-VOUS — les libellés de date suivent le fuseau du lieu
========================================================= */

const TIME_ZONE = "Africa/Porto-Novo";

const dayFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  day: "numeric",
});

const shortMonthFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  month: "short",
});

const publishedTime = (news: ApiNews) =>
  news.publishedAt ? new Date(news.publishedAt).getTime() : 0;

function toHomeEvent(news: ApiNews) {
  const datedAt = news.eventStartAt ?? news.publishedAt;
  const date = datedAt ? new Date(datedAt) : null;

  return {
    slug: news.slug,
    date: date ? dayFormatter.format(date) : "",
    month: date
      ? shortMonthFormatter.format(date).replace(".", "").toUpperCase()
      : "",
    title: news.title.toUpperCase(),
    category: (news.category ?? "").toUpperCase(),
    description: news.excerpt ?? "",
    image: news.image?.url ?? "",
  };
}

/* =========================================================
   EVENTS SECTION
========================================================= */

export function EventsSection() {
  const [news, setNews] = useState<ApiNews[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchNews()
      .then((result) => {
        if (!cancelled) setNews(result);
      })
      .catch(() => {
        if (!cancelled) setNews([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* Les vedettes ouvrent le bal, puis les rendez-vous les plus récents. */
  const upcomingEvents = useMemo(() => {
    const sorted = [...(news ?? [])].sort(
      (left, right) => publishedTime(right) - publishedTime(left)
    );

    return [
      ...sorted.filter((item) => item.featured),
      ...sorted.filter((item) => !item.featured),
    ]
      .slice(0, 3)
      .map(toHomeEvent);
  }, [news]);

  return (
    <section
      id="events"
      className="
        relative overflow-hidden
        bg-noir
        px-6 py-28
        text-ivoire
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
          bg-or/[0.07]
          blur-[160px]
        "
      />

      <div
        className="
          pointer-events-none absolute
          right-[-20%] bottom-[-30%]
          h-[600px] w-[600px]
          rounded-full
          bg-vert/20
          blur-[180px]
        "
      />

      <div className="relative mx-auto max-w-[1500px]">

        {/* HEADER */}

        <div className="mb-20 grid gap-10 md:grid-cols-12 md:items-end">

          <div className="md:col-span-7">

            <span className="text-[10px] uppercase tracking-[0.4em] text-or">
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
              <span className="text-ivoire/20">
                HAPPENING.
              </span>
            </h2>

          </div>

          <div className="md:col-span-4 md:col-start-9">

            <p className="max-w-sm text-sm leading-7 text-ivoire-eteint/65">
              Des nuits particulières, des artistes, des performances
              et des rendez-vous qui donnent un autre rythme à NUBI.
            </p>

            <Link
              href="/blog"
              className="
                mt-7 inline-flex items-center gap-3
                text-[10px] uppercase
                tracking-[0.25em]
                text-ivoire-eteint
                transition-colors
                hover:text-or
              "
            >
              Tous les événements

              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

          </div>
        </div>

        {/* EVENTS */}

        <div className="divide-y divide-ivoire/[0.08] border-y border-ivoire/[0.08]">

          {upcomingEvents.map((event) => (
            <Link
              href={`/events/${event.slug}`}
              key={event.slug}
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
                      text-ivoire
                      md:text-6xl
                    "
                  >
                    {event.date}
                  </span>

                  <span className="text-[10px] tracking-[0.25em] text-or md:mt-2 md:block">
                    {event.month}
                  </span>

                </div>

                {/* IMAGE */}

                {event.image && (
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

                  <div className="absolute inset-0 bg-noir/20 transition-colors duration-500 group-hover:bg-noir/5" />

                </div>
                )}

                {/* TEXT */}

                <div>

                  <span className="text-[9px] uppercase tracking-[0.3em] text-or">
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

                  <p className="mt-4 max-w-md text-xs leading-6 text-ivoire-eteint/55">
                    {event.description}
                  </p>

                </div>

                {/* ARROW */}

                <div
                  className="
                    flex h-11 w-11
                    items-center justify-center
                    border border-ivoire/10
                    text-ivoire-eteint/60
                    transition-all duration-500
                    group-hover:border-or
                    group-hover:bg-or
                    group-hover:text-noir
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

function toTestimonial(review: ApiReview) {
  return {
    id: review.id,
    quote: review.content,
    author: review.name,
    type: review.space?.name ? `Visite · ${review.space.name}` : "Visite",
  };
}

export function ReviewsSection() {
  const [testimonials, setTestimonials] = useState<
    ReturnType<typeof toTestimonial>[] | null
  >(null);

  const [activeReview, setActiveReview] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchReviews()
      .then((reviews) => {
        if (!cancelled) setTestimonials(reviews.map(toTestimonial));
      })
      .catch(() => {
        if (!cancelled) setTestimonials([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const review = testimonials?.[activeReview] ?? null;

  return (
    <section
      id="reviews"
      className="
        relative overflow-hidden
        bg-vert
        px-6 py-32
        text-ivoire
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
          bg-lumiere/[0.035]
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
          border border-ivoire/[0.04]
          bg-ivoire/[0.01]
        "
      />

      <div
        className="
          pointer-events-none absolute
          right-[14%] top-[18%]
          h-[330px] w-[160px]
          rotate-[28deg]
          rounded-[50%]
          border border-or/[0.08]
        "
      />

      <div className="relative mx-auto max-w-[1300px]">

        {/* HEADER */}

        <div className="text-center">

          <span className="text-[10px] uppercase tracking-[0.4em] text-lumiere">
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
            <span className="text-ivoire/20">
              FELT IT.
            </span>
          </h2>

        </div>

        {/* QUOTE */}

        {review && (
        <div className="mx-auto mt-20 max-w-5xl text-center md:mt-28">

          <div className="mb-10 font-serif text-7xl leading-none text-or/60">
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

            <p className="text-xs uppercase tracking-[0.25em] text-ivoire/80">
              {review.author}
            </p>

            <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-ivoire/35">
              {review.type}
            </p>

          </div>
        </div>
        )}

        {/* NAVIGATION */}

        <div className="mt-16 flex items-center justify-center gap-3">

          {(testimonials ?? []).map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveReview(index)}
              aria-label={`Avis ${index + 1}`}
              className={`
                h-px transition-all duration-500
                ${
                  index === activeReview
                    ? "w-16 bg-or"
                    : "w-8 bg-ivoire/20 hover:bg-ivoire/40"
                }
              `}
            />
          ))}

        </div>

        {/* BOTTOM TEXT */}

        <div className="mt-20 flex justify-center">

          <p className="max-w-md text-center text-xs leading-6 text-ivoire/35">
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
  const [spaces, setSpaces] = useState<ApiSpace[]>([]);

  useEffect(() => {
    let cancelled = false;

    fetchSpaces()
      .then((result) => {
        if (!cancelled) setSpaces(result);
      })
      .catch(() => {
        if (!cancelled) setSpaces([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const worldCards = useMemo(
    () =>
      worldLabels.map((label) => {
        const space = spaces.find((item) => item.type === label.type);

        return {
          ...label,
          description: space?.shortDescription ?? "",
          image: space?.image?.url ?? label.fallbackImage,
        };
      }),
    [spaces]
  );

  return (
    <main className="overflow-x-hidden bg-noir text-ivoire">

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
          HERO
      ========================================================= */}

      <section className="relative min-h-screen overflow-hidden bg-noir">

        {/* BACKGROUND IMAGE */}

        <div className="absolute inset-0">

          <img
            src={NUBI_IMAGES.facadeNuitLarge}
            alt=""
            className="
              h-full w-full object-cover
              scale-[1.08]
              opacity-40
              saturate-[0.75]
            "
          />

          {/* CINEMATIC GRADIENT */}

          <div className="absolute inset-0 bg-gradient-to-b from-noir/90 via-noir/35 to-noir" />

          {/* BOTANICAL GREEN */}

          <div
            className="
              absolute
              -left-[15%] top-[25%]
              h-[550px] w-[550px]
              rounded-full
              bg-vert/30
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
              bg-or/[0.13]
              blur-[170px]
            "
          />

          {/* WARM FOG */}

          <div
            className="
              absolute bottom-0 left-[-10%]
              h-[35%] w-[120%]
              bg-ivoire/[0.035]
              blur-[90px]
            "
          />

        </div>

        {/* THIN VERTICAL LINE */}

        <div className="absolute bottom-0 left-1/2 hidden h-28 w-px bg-ivoire/15 md:block" />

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

              <span className="h-px w-12 bg-or" />

              <span className="text-[10px] uppercase tracking-[0.35em] text-ivoire/55">
                Togbin · Route des Pêches · Bénin
              </span>

            </div>

            <h1
              className="
                font-revolve
                text-[26vw]
                leading-[0.68]
                tracking-[-0.045em]
                text-ivoire
                md:text-[22vw]
              "
            >
              NUBI
            </h1>

            <div className="mt-12 max-w-xl md:ml-[8vw]">

              <p className="text-[11px] uppercase tracking-[0.3em] text-or">
                Urban · Gastronomy · Nightlife
              </p>

              <p className="mt-6 text-base leading-8 text-ivoire-eteint/70 md:text-lg">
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
                text-ivoire-eteint/45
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
                text-ivoire-eteint
              "
            >
              Explorer

              <span
                className="
                  flex h-11 w-11
                  items-center justify-center
                  border border-ivoire/20
                  transition-all duration-500
                  group-hover:border-or
                  group-hover:bg-or
                  group-hover:text-noir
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
          bg-ivoire
          px-6 py-32
          text-noir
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
            border border-vert/[0.08]
            bg-vert/[0.025]
          "
        />

        <div
          className="
            pointer-events-none absolute
            -right-40 top-[35%]
            h-[350px] w-[350px]
            rounded-full
            bg-or/[0.08]
            blur-[120px]
          "
        />

        <div className="mx-auto max-w-[1400px]">

          <div className="grid gap-20 md:grid-cols-12">

            <div className="md:col-span-3">

              <span className="text-[10px] uppercase tracking-[0.35em] text-or">
                00 / NUBI
              </span>

            </div>

            <div className="md:col-span-8 md:col-start-5">

              <h2
                className="
                  font-revolve
                  text-5xl leading-[0.9]
                  text-noir
                  md:text-7xl
                  lg:text-[7rem]
                "
              >
                THREE WORLDS.
                <br />
                <span className="text-noir/20">
                  ONE EXPERIENCE.
                </span>
              </h2>

              <p
                className="
                  mt-12 max-w-2xl
                  text-base leading-8
                  text-noir/55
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
          bg-noir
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
            bg-vert/25
            blur-[180px]
          "
        />

        <div className="relative mx-auto max-w-[1500px]">

          <div className="mb-24 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">

            <div>

              <span className="text-[10px] uppercase tracking-[0.35em] text-or">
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
                <span className="text-ivoire/25">
                  NUBI.
                </span>
              </h2>

            </div>

            <p className="max-w-sm text-xs leading-7 text-ivoire-eteint/50">
              Trois espaces. Trois atmosphères.
              Une destination qui ne ressemble à aucune autre.
            </p>

          </div>

          <div className="grid gap-8 md:grid-cols-12">

            {worldCards.map((world) => (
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

                    <div className="absolute inset-0 bg-gradient-to-t from-noir via-transparent to-noir/10" />

                    {/* GOLD TOP DETAIL */}

                    <div className="absolute left-5 top-5 flex items-center gap-3 md:left-7 md:top-7">

                      <span className="text-[10px] tracking-[0.25em] text-ivoire/50">
                        {world.number}
                      </span>

                      <span className="h-px w-8 bg-or" />

                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">

                      <span className="text-[9px] uppercase tracking-[0.28em] text-ivoire/55">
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

                      {world.description && (
                      <p className="mt-5 max-w-md text-xs leading-6 text-ivoire-eteint/60">
                        {world.description}
                      </p>
                      )}

                      <div
                        className="
                          mt-7 flex items-center gap-3
                          text-[9px] uppercase
                          tracking-[0.25em]
                          text-ivoire-eteint/65
                          transition-colors
                          group-hover:text-or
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

      <section className="relative min-h-[90vh] overflow-hidden bg-noir">

        {/* ABSTRACT BOTANICAL FORM */}

        <div
          className="
            absolute left-1/2 top-1/2
            h-[500px] w-[280px]
            -translate-x-1/2
            -translate-y-1/2
            rotate-[25deg]
            rounded-[50%]
            border border-ivoire/[0.07]
            bg-gradient-to-br
            from-ivoire/[0.05]
            via-transparent
            to-or/[0.08]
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
            border border-ivoire/[0.07]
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
            bg-or/[0.07]
            blur-[160px]
          "
        />

        {/* GREEN GLOW */}

        <div
          className="
            absolute left-[15%] top-[25%]
            h-[400px] w-[400px]
            rounded-full
            bg-vert/30
            blur-[150px]
          "
        />

        <div className="relative z-10 flex min-h-[90vh] items-center justify-center px-6 text-center">

          <div>

            <span className="text-[10px] uppercase tracking-[0.4em] text-or">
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
              <span className="text-ivoire/20">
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
          bg-vert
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
            bg-or/[0.14]
            blur-[180px]
          "
        />

        {/* SMALL LIGHT */}

        <div
          className="
            absolute left-[10%] top-[-20%]
            h-[400px] w-[400px]
            rounded-full
            bg-lumiere/[0.06]
            blur-[140px]
          "
        />

        <div className="relative mx-auto max-w-[1400px]">

          <div className="grid gap-16 md:grid-cols-12">

            <div className="md:col-span-3">

              <span className="text-[10px] uppercase tracking-[0.35em] text-ivoire/45">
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
                <span className="text-or">
                  CHANGES.
                </span>
              </h2>

              <p className="mt-12 max-w-xl text-sm leading-7 text-ivoire/60 md:text-base">
                Quand la nuit tombe, l'énergie monte.
                Musique, lumière, cocktails et silhouettes se mélangent
                pour créer une autre version de NUBI.
              </p>

              <Link
                href="/club"
                className="
                  mt-10 inline-flex items-center gap-4
                  border border-ivoire/25
                  px-6 py-4
                  text-[10px] uppercase
                  tracking-[0.25em]
                  text-ivoire
                  transition-all
                  hover:border-or
                  hover:bg-or
                  hover:text-noir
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
          bg-ivoire
          px-6 py-32
          text-noir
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

          <div className="mb-6 h-[2px] w-[300px] rotate-[8deg] bg-vert/20" />

          <div className="mb-6 h-[2px] w-[340px] rotate-[6deg] bg-or/30" />

          <div className="mb-6 h-[2px] w-[320px] rotate-[4deg] bg-vert/15" />

          <div className="absolute -right-10 top-[-80px] h-[260px] w-[100px] rotate-[20deg] rounded-[50%] border border-vert/10" />

        </div>

        <div className="relative mx-auto max-w-[1300px]">

          <div className="max-w-4xl">

            <span className="text-[10px] uppercase tracking-[0.4em] text-or">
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
              <span className="text-vert">
                TO FIT IN.
              </span>
            </h2>

            <p className="mt-10 max-w-xl text-sm leading-8 text-noir/55 md:text-base">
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

      <section className="relative h-[75vh] min-h-[550px] overflow-hidden bg-noir">

        <img
          src={NUBI_IMAGES.nuitIlluminee2}
          alt=""
          className="
            h-full w-full object-cover
            saturate-[0.8]
            brightness-[0.75]
          "
        />

        <div className="absolute inset-0 bg-noir/45" />

        <div className="absolute inset-0 bg-gradient-to-t from-noir via-transparent to-noir/45" />

        {/* AMBER LIGHT */}

        <div
          className="
            absolute right-[15%] top-1/3
            h-[350px] w-[350px]
            rounded-full
            bg-or/[0.08]
            blur-[130px]
          "
        />

        <div className="absolute inset-0 flex items-center justify-center text-center">

          <div>

            <span className="text-[10px] uppercase tracking-[0.4em] text-ivoire/55">
              Togbin · Cotonou
            </span>

            <h2
              className="
                mt-8 font-revolve
                text-7xl leading-none
                text-ivoire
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
          bg-noir
          px-6 py-32
          md:px-12 md:py-44
          lg:px-20
        "
      >

        <div className="mx-auto max-w-[1400px]">

          <div className="border-t border-ivoire/[0.08] pt-12 md:pt-16">

            <span className="text-[10px] uppercase tracking-[0.4em] text-or">
              Your next experience
            </span>

            <div className="mt-10 flex flex-col justify-between gap-14 md:flex-row md:items-end">

              <h2
                className="
                  font-revolve
                  text-6xl leading-[0.82]
                  text-ivoire
                  md:text-8xl
                  lg:text-[9rem]
                "
              >
                ENTER
                <br />
                <span className="text-ivoire/20">
                  NUBI.
                </span>
              </h2>

              <div>

                <p className="mb-7 max-w-sm text-sm leading-7 text-ivoire-eteint/50">
                  Choisissez votre univers.
                  La table, la terrasse ou la nuit.
                </p>

                <Link
                  href="/book"
                  className="
                    group inline-flex items-center gap-5
                    border border-or
                    bg-or
                    px-7 py-5
                    text-[10px] uppercase
                    tracking-[0.25em]
                    text-noir
                    transition-all
                    hover:border-lumiere
                    hover:bg-lumiere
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