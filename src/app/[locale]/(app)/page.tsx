"use client";

import {
  ArrowDown,
  ArrowUpRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Star,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Contour,
  Cta,
  CtaPair,
  Display,
  Eyebrow,
  Halo,
  Plate,
  Reveal,
} from "@/components/nubi-ui";
import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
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
   WORLDS — libellés dans le dictionnaire, description et image depuis la base
========================================================= */

const worldLabels: {
  number: string;
  type: SpaceType;
  href: string;
  fallbackImage: string;
  tone: string;
  hover: string;
  focus: "haut" | "centre" | "bas";
}[] = [
  {
    number: "01",
    type: "RESTAURANT",
    href: "/restaurant",
    fallbackImage: NUBI_IMAGES.evenementGrandeTable,
    tone: "text-rouge-clair",
    hover: "group-hover:text-rouge-clair",
    focus: "centre",
  },
  {
    number: "02",
    type: "TERRASSE",
    href: "/terrasse",
    fallbackImage: NUBI_IMAGES.terrasseCabanesAlignees,
    tone: "text-ciel-clair",
    hover: "group-hover:text-ciel-clair",
    focus: "haut",
  },
  {
    number: "03",
    type: "BOITE",
    href: "/club",
    fallbackImage: NUBI_IMAGES.salleNeonEscaliers,
    tone: "text-violet-clair",
    hover: "group-hover:text-violet-clair",
    focus: "centre",
  },
];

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

export function EventsSection() {
  const { t } = useI18n();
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
    <section id="events" className="relative bg-blanc py-28 text-encre md:py-40">
      <div className="nubi-shell relative">
        <Reveal className="mb-16 md:mb-24" distance={20}>
          <div className="grid gap-10 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <Eyebrow surface="clair" tone="brand">
                {t.home.eventsEyebrow}
              </Eyebrow>

              <Display
                surface="clair"
                className="mt-7 text-[clamp(3rem,8vw,6.8rem)]"
              >
                {t.home.eventsTitle}
                <br />
                <span className="text-encre/45">{t.home.eventsTitleAccent}</span>
              </Display>
            </div>

            <div className="md:col-span-4 md:col-start-9">
              <p className="max-w-sm text-sm leading-7 text-encre/70">
                {t.home.eventsLead}
              </p>

              <Link
                href="/blog"
                className="
                group mt-8 inline-flex items-center gap-3
                text-[10px] uppercase tracking-[0.25em]
                text-encre/70 transition-colors
                hover:text-violet
              "
              >
                {t.home.eventsAll}

                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </Reveal>

        <div className="divide-y border-y border-encre/12 divide-encre/12">
          {upcomingEvents.map((event, index) => (
            <Reveal delay={index * 0.08} key={event.slug} distance={18}>
              <Link href={`/events/${event.slug}`} className="group block">
                <article className="relative grid gap-6 py-8 md:grid-cols-[90px_1fr_1.1fr_auto] md:items-center md:gap-10 md:py-10">
                  <div className="flex items-baseline gap-2 md:block">
                    <span className="font-revolve text-4xl leading-none text-encre md:text-5xl">
                      {event.date}
                    </span>

                    <span className="text-[10px] uppercase tracking-[0.25em] text-violet md:mt-2 md:block">
                      {event.month}
                    </span>
                  </div>

                  {event.image && (
                    <Plate
                      alt={event.title}
                      focus="centre"
                      height="aspect-[16/9]"
                      imgClassName="transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                      src={event.image}
                      surface="clair"
                    />
                  )}

                  <div>
                    <Eyebrow surface="clair" tone="brand">
                      {event.category}
                    </Eyebrow>

                    <h3 className="mt-4 font-revolve text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[0.94] tracking-[-0.02em] text-encre transition-colors duration-500 group-hover:text-violet">
                      {event.title}
                    </h3>

                    <p className="mt-4 max-w-md text-xs leading-6 text-encre/70">
                      {event.description}
                    </p>
                  </div>

                  <div className="absolute right-0 top-8 flex h-11 w-11 items-center justify-center border border-encre/20 text-encre/70 transition-all duration-500 group-hover:border-violet group-hover:bg-violet group-hover:text-blanc">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </article>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

type Testimonial = {
  id: string;
  quote: string;
  author: string;
  rating: number | null;
  spaceName: string | null;
};

function toTestimonial(review: ApiReview): Testimonial {
  return {
    id: review.id,
    quote: review.content,
    author: review.name,
    rating: review.rating,
    spaceName: review.space?.name ?? null,
  };
}

function Stars({
  rating,
  label,
}: {
  rating: number | null;
  label: string;
}) {
  if (rating === null) return null;

  return (
    <div
      className="flex items-center justify-center gap-1.5"
      role="img"
      aria-label={label.replace("{n}", String(rating))}
    >
      {[1, 2, 3, 4, 5].map((step) => (
        <Star
          key={step}
          strokeWidth={1.25}
          className={`nubi-etoile nubi-retard-${step} h-4 w-4 ${
            step <= rating ? "fill-current text-violet" : "text-encre/25"
          }`}
        />
      ))}
    </div>
  );
}

export function ReviewsSection() {
  const { t } = useI18n();
  const [testimonials, setTestimonials] = useState<Testimonial[] | null>(null);
  const [activeReview, setActiveReview] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchReviews()
      .then((reviews) => {
        if (!cancelled) {
          setTestimonials(reviews.map(toTestimonial));
        }
      })
      .catch(() => {
        if (!cancelled) setTestimonials([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeTestimonials =
    testimonials && testimonials.length > 0
      ? testimonials
      : [
          {
            id: "nubi-review",
            quote:
              "Un service soigné, une ambiance élégante et des expériences qui donnent envie de revenir.",
            author: "NUBI",
            rating: 5,
            spaceName: null,
          },
        ];

  const safeActiveReview = Math.min(activeReview, activeTestimonials.length - 1);
  const review = activeTestimonials[safeActiveReview];
  const total = activeTestimonials.length;

  const stepReview = (dir: number) => {
    setActiveReview((current) => (current + dir + total) % total);
  };

  const reviewArrow =
    "flex h-11 w-11 shrink-0 items-center justify-center border border-violet/30 text-violet transition-colors duration-500 hover:border-violet hover:bg-violet hover:text-blanc";

  return (
    <section id="reviews" className="relative bg-blanc py-32 text-encre md:py-44">
      <div className="nubi-shell nubi-column relative">
        <Reveal className="text-center" distance={20}>
          <Eyebrow surface="clair" tone="brand" className="justify-center">
            {t.home.reviewsEyebrow}
          </Eyebrow>

          <Display surface="clair" className="mt-7 text-[clamp(3rem,8vw,6.8rem)]">
            {t.home.reviewsTitle}
            <br />
            <span className="text-encre/55">{t.home.reviewsTitleAccent}</span>
          </Display>
        </Reveal>

        <Reveal className="mx-auto mt-20 max-w-4xl md:mt-24" distance={30}>
          <div className="nubi-glass-jour rounded-cadre px-7 py-14 text-center md:px-14 md:py-16" key={review.id}>
            <span aria-hidden="true" className="mb-6 block font-serif text-6xl leading-none text-violet/35">
              “
            </span>

            <Stars rating={review.rating} label={t.home.reviewsRatingAria} />

            <blockquote className="nubi-velum mt-8 font-revolve text-[clamp(1.6rem,3.4vw,3.25rem)] leading-[1.15] tracking-[-0.02em] text-encre">
              {review.quote}
            </blockquote>

            <div className="mt-10">
              <p className="text-xs uppercase tracking-[0.25em] text-encre">
                {review.author}
              </p>

              <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-encre/70">
                {review.spaceName
                  ? t.home.reviewsVisitSpace.replace("{space}", review.spaceName)
                  : t.home.reviewsVisit}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-14 flex items-center justify-center gap-5">
          <button aria-label={t.home.reviewsPrevAria} className={reviewArrow} onClick={() => stepReview(-1)} type="button">
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center">
            {activeTestimonials.map((item, index) => (
              <button
                key={item.id}
                onClick={() => setActiveReview(index)}
                aria-label={t.home.reviewsAria.replace("{n}", String(index + 1))}
                aria-current={index === safeActiveReview}
                className="group flex items-center p-3"
                type="button"
              >
                <span className={`h-1.5 transition-all duration-500 ${index === safeActiveReview ? "w-10 bg-violet" : "w-4 bg-encre/20 group-hover:bg-encre/45"}`} />
              </button>
            ))}
          </div>

          <button aria-label={t.home.reviewsNextAria} className={reviewArrow} onClick={() => stepReview(1)} type="button">
            <ChevronRight size={16} />
          </button>
        </div>

        <p className="mx-auto mt-20 max-w-md text-center text-xs leading-6 text-encre/70">
          {t.home.reviewsNote}
        </p>
      </div>
    </section>
  );
}

export default function NubiHome() {
  const { t } = useI18n();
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
      worldLabels.map((label, index) => {
        const space = spaces.find((item) => item.type === label.type);

        return {
          ...label,
          title: t.home.worldTitles[index],
          subtitle: t.home.worldSubtitles[index],
          description: space?.shortDescription ?? "",
          image: space?.image?.url ?? label.fallbackImage,
        };
      }),
    [spaces, t]
  );

  return (
    <main className="overflow-x-hidden bg-[#1C1B1A] text-[#F5F3EE]">
      <div className="nubi-grain pointer-events-none fixed inset-0 z-[60] opacity-[0.03] mix-blend-screen" />

      <section className="relative min-h-screen overflow-hidden bg-[#1C1B1A]">
        <div className="absolute inset-0">
          <img
            src={NUBI_IMAGES.facadeNuitLarge}
            alt=""
            className="h-full w-full scale-[1.08] object-cover opacity-40 saturate-[0.75]"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-[#1C1B1A]/90 via-[#1C1B1A]/35 to-[#1C1B1A]" />
          <div className="absolute -left-[15%] top-[25%] h-[550px] w-[550px] rounded-full bg-[#18382D]/30 blur-[170px]" />
          <div className="absolute -right-[10%] top-[20%] h-[500px] w-[500px] rounded-full bg-[#D4A44B]/[0.13] blur-[170px]" />
          <div className="absolute bottom-0 left-[-10%] h-[35%] w-[120%] bg-[#F5F3EE]/[0.035] blur-[90px]" />
        </div>

        <div className="absolute bottom-0 left-1/2 hidden h-28 w-px bg-[#F5F3EE]/15 md:block" />

        <div className="relative z-10 flex min-h-screen flex-col justify-between px-6 pb-10 pt-36 md:px-12 md:pt-44 lg:px-20">
          <div>
            <div className="mb-8 flex items-center gap-4">
              <span className="h-px w-12 bg-[#D4A44B]" />
              <span className="text-[10px] uppercase tracking-[0.35em] text-[#F5F3EE]/55">
                Togbin · Route des Pêches · Bénin
              </span>
            </div>

            <h1 className="font-revolve text-[26vw] leading-[0.68] tracking-[-0.045em] text-[#F5F3EE] md:text-[22vw]">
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
            <div className="hidden max-w-xs text-[11px] uppercase leading-6 tracking-[0.18em] text-[#C8C3B9]/45 md:block">
              Gastronomie
              <br />
              Terrasse
              <br />
              Nightlife
            </div>

            <a href="#worlds" className="group flex items-center gap-4 text-[10px] uppercase tracking-[0.28em] text-[#C8C3B9]">
              Explorer
              <span className="flex h-11 w-11 items-center justify-center border border-[#F5F3EE]/20 transition-all duration-500 group-hover:border-[#D4A44B] group-hover:bg-[#D4A44B] group-hover:text-[#1C1B1A]">
                <ArrowDown size={15} />
              </span>
            </a>
          </div>
        </div>
      </section>

      <section id="nubi" className="relative overflow-hidden bg-[#F5F3EE] px-6 py-32 text-[#1C1B1A] md:px-12 md:py-48 lg:px-20">
        <div className="pointer-events-none absolute -right-20 top-1/2 h-[450px] w-[300px] rotate-[25deg] rounded-[50%] border border-[#18382D]/[0.08] bg-[#18382D]/[0.025]" />
        <div className="pointer-events-none absolute -right-40 top-[35%] h-[350px] w-[350px] rounded-full bg-[#D4A44B]/[0.08] blur-[120px]" />

        <div className="mx-auto max-w-[1400px]">
          <div className="grid gap-20 md:grid-cols-12">
            <div className="md:col-span-3">
              <span className="text-[10px] uppercase tracking-[0.35em] text-[#D4A44B]">
                00 / NUBI
              </span>
            </div>

            <div className="md:col-span-8 md:col-start-5">
              <h2 className="font-revolve text-5xl leading-[0.9] text-[#1C1B1A] md:text-7xl lg:text-[7rem]">
                THREE WORLDS.
                <br />
                <span className="text-[#1C1B1A]/20">ONE EXPERIENCE.</span>
              </h2>

              <p className="mt-12 max-w-2xl text-base leading-8 text-[#1C1B1A]/55 md:text-lg">
                NUBI est un espace qui refuse de rester immobile. La table, la terrasse et la nuit possèdent chacun leur propre rythme. Trois expériences différentes réunies par une même identité.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="worlds" className="relative bg-[#1C1B1A] px-6 py-28 md:px-12 md:py-40 lg:px-20">
        <div className="pointer-events-none absolute left-[-20%] top-[35%] h-[600px] w-[600px] rounded-full bg-[#18382D]/25 blur-[180px]" />

        <div className="relative mx-auto max-w-[1500px]">
          <div className="mb-24 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-[0.35em] text-[#D4A44B]">
                The experiences
              </span>

              <h2 className="mt-6 font-revolve text-5xl leading-[0.9] md:text-7xl">
                ENTER
                <br />
                <span className="text-[#F5F3EE]/25">NUBI.</span>
              </h2>
            </div>

            <p className="max-w-sm text-xs leading-7 text-[#C8C3B9]/50">
              Trois espaces. Trois atmosphères. Une destination qui ne ressemble à aucune autre.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-12">
            {worldCards.map((world, index) => (
              <Link href={world.href} key={world.title} className={`group block ${index === 1 ? "md:col-span-5 md:mt-32" : index === 2 ? "md:col-span-8 md:ml-auto" : "md:col-span-7"}`}>
                <article>
                  <div className="relative aspect-[4/5] overflow-hidden md:aspect-[4/5]">
                    <img
                      src={world.image}
                      alt={world.title}
                      className="h-full w-full object-cover saturate-[0.8] brightness-[0.8] transition-all duration-[1200ms] group-hover:scale-[1.06] group-hover:saturate-100 group-hover:brightness-100"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B1A] via-transparent to-[#1C1B1A]/10" />

                    <div className="absolute left-5 top-5 flex items-center gap-3 md:left-7 md:top-7">
                      <span className="text-[10px] tracking-[0.25em] text-[#F5F3EE]/50">{world.number}</span>
                      <span className="h-px w-8 bg-[#D4A44B]" />
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                      <span className="text-[9px] uppercase tracking-[0.28em] text-[#F5F3EE]/55">
                        {world.subtitle}
                      </span>

                      <h3 className="mt-4 font-revolve text-4xl leading-none md:text-6xl">
                        {world.title}
                      </h3>

                      {world.description && (
                        <p className="mt-5 max-w-md text-xs leading-6 text-[#C8C3B9]/60">
                          {world.description}
                        </p>
                      )}

                      <div className="mt-7 flex items-center gap-3 text-[9px] uppercase tracking-[0.25em] text-[#C8C3B9]/65 transition-colors group-hover:text-[#D4A44B]">
                        Découvrir
                        <ArrowUpRight size={14} className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1" />
                      </div>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="relative min-h-[90vh] overflow-hidden bg-[#1C1B1A]">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[280px] -translate-x-1/2 -translate-y-1/2 rotate-[25deg] rounded-[50%] border border-[#F5F3EE]/[0.07] bg-gradient-to-br from-[#F5F3EE]/[0.05] via-transparent to-[#D4A44B]/[0.08] shadow-[0_0_120px_rgba(212,164,75,0.04)]" />
        <div className="absolute left-1/2 top-1/2 h-[350px] w-[120px] -translate-x-1/2 -translate-y-1/2 rotate-[25deg] rounded-[50%] border border-[#F5F3EE]/[0.07]" />
        <div className="absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D4A44B]/[0.07] blur-[160px]" />
        <div className="absolute left-[15%] top-[25%] h-[400px] w-[400px] rounded-full bg-[#18382D]/30 blur-[150px]" />

        <div className="relative z-10 flex min-h-[90vh] items-center justify-center px-6 text-center">
          <div>
            <span className="text-[10px] uppercase tracking-[0.4em] text-[#D4A44B]">
              NUBI / 01
            </span>

            <h2 className="mt-8 font-revolve text-6xl leading-[0.82] md:text-8xl lg:text-[10rem]">
              FEEL
              <br />
              <span className="text-[#F5F3EE]/20">THE</span>
              <br />
              NIGHT.
            </h2>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#18382D] px-6 py-32 md:px-12 md:py-44 lg:px-20">
        <div className="absolute -right-40 top-1/2 h-[600px] w-[600px] -translate-y-1/2 rounded-full bg-[#D4A44B]/[0.14] blur-[180px]" />
        <div className="absolute left-[10%] top-[-20%] h-[400px] w-[400px] rounded-full bg-[#F1C75B]/[0.06] blur-[140px]" />

        <div className="relative mx-auto max-w-[1400px]">
          <div className="grid gap-16 md:grid-cols-12">
            <div className="md:col-span-3">
              <span className="text-[10px] uppercase tracking-[0.35em] text-[#F5F3EE]/45">
                After dark
              </span>
            </div>

            <div className="md:col-span-8 md:col-start-5">
              <h2 className="font-revolve text-5xl leading-[0.85] md:text-7xl lg:text-[8rem]">
                WHEN THE
                <br />
                LIGHT
                <br />
                <span className="text-[#D4A44B]">CHANGES.</span>
              </h2>

              <p className="mt-12 max-w-xl text-sm leading-7 text-[#F5F3EE]/60 md:text-base">
                Quand la nuit tombe, l'énergie monte. Musique, lumière, cocktails et silhouettes se mélangent pour créer une autre version de NUBI.
              </p>

              <Link href="/club" className="mt-10 inline-flex items-center gap-4 border border-[#F5F3EE]/25 px-6 py-4 text-[10px] uppercase tracking-[0.25em] text-[#F5F3EE] transition-all hover:border-[#D4A44B] hover:bg-[#D4A44B] hover:text-[#1C1B1A]">
                Découvrir la nuit
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#F5F3EE] px-6 py-32 text-[#1C1B1A] md:px-12 md:py-44 lg:px-20">
        <div className="pointer-events-none absolute right-[8%] top-1/2 hidden -translate-y-1/2 rotate-[-12deg] md:block">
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

            <h2 className="mt-8 font-revolve text-5xl leading-[0.88] md:text-7xl lg:text-[8rem]">
              NOT MADE
              <br />
              <span className="text-[#18382D]">TO FIT IN.</span>
            </h2>

            <p className="mt-10 max-w-xl text-sm leading-8 text-[#1C1B1A]/55 md:text-base">
              Une identité brute, élégante et imprévisible. NUBI ne cherche pas à ressembler aux autres. Il crée son propre rythme entre gastronomie, lumière, musique et mouvement.
            </p>
          </div>
        </div>
      </section>

      <section className="relative h-[75vh] min-h-[550px] overflow-hidden bg-[#1C1B1A]">
        <img src={NUBI_IMAGES.nuitIlluminee2} alt="" className="h-full w-full object-cover saturate-[0.8] brightness-[0.75]" />
        <div className="absolute inset-0 bg-[#1C1B1A]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C1B1A] via-transparent to-[#1C1B1A]/45" />
        <div className="absolute right-[15%] top-1/3 h-[350px] w-[350px] rounded-full bg-[#D4A44B]/[0.08] blur-[130px]" />

        <div className="absolute inset-0 flex items-center justify-center text-center">
          <div>
            <span className="text-[10px] uppercase tracking-[0.4em] text-[#F5F3EE]/55">
              Togbin · Cotonou
            </span>
            <h2 className="mt-8 font-revolve text-7xl leading-none text-[#F5F3EE] md:text-[10rem]">
              NUBI
            </h2>
          </div>
        </div>
      </section>

      <EventsSection />
      <ReviewsSection />

      <section id="contact" className="bg-[#1C1B1A] px-6 py-32 md:px-12 md:py-44 lg:px-20">
        <div className="mx-auto max-w-[1400px]">
          <div className="border-t border-[#F5F3EE]/[0.08] pt-12 md:pt-16">
            <span className="text-[10px] uppercase tracking-[0.4em] text-[#D4A44B]">
              Your next experience
            </span>

            <div className="mt-10 flex flex-col justify-between gap-14 md:flex-row md:items-end">
              <h2 className="font-revolve text-6xl leading-[0.82] text-[#F5F3EE] md:text-8xl lg:text-[9rem]">
                ENTER
                <br />
                <span className="text-[#F5F3EE]/20">NUBI.</span>
              </h2>

              <div>
                <p className="mb-7 max-w-sm text-sm leading-7 text-[#C8C3B9]/50">
                  Choisissez votre univers. La table, la terrasse ou la nuit.
                </p>

                <Link href="/book" className="group inline-flex items-center gap-5 border border-[#D4A44B] bg-[#D4A44B] px-7 py-5 text-[10px] uppercase tracking-[0.25em] text-[#1C1B1A] transition-all hover:border-[#F1C75B] hover:bg-[#F1C75B]">
                  Réserver
                  <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
