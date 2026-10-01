"use client";

import { ArrowDown, ArrowUpRight, ArrowRight, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Contour,
  Cta,
  CtaPair,
  Display,
  Eyebrow,
  Plate,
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
  className: string;
  fallbackImage: string;
  /* L'ordre est celui du lieu : la table d'abord, les terrasses ensuite,
     la boîte enfin. Chaque univers garde la teinte levée dans ses photos,
     mais la section est sombre — ce sont donc ses valeurs claires. */
  tone: string;
  rule: string;
  hover: string;
  focus: "haut" | "centre" | "bas";
}[] = [
  {
    number: "01",
    type: "RESTAURANT",
    href: "/restaurant",
    className: "md:col-span-7",
    fallbackImage: NUBI_IMAGES.evenementGrandeTable,
    tone: "text-rouge-clair",
    rule: "bg-rouge-clair",
    hover: "group-hover:text-rouge-clair",
    focus: "centre",
  },
  {
    number: "02",
    type: "TERRASSE",
    href: "/terrasse",
    className: "md:col-span-5 md:mt-40",
    fallbackImage: NUBI_IMAGES.terrasseCabanesAlignees,
    tone: "text-ciel-clair",
    rule: "bg-ciel-clair",
    hover: "group-hover:text-ciel-clair",
    focus: "haut",
  },
  {
    number: "03",
    type: "BOITE",
    href: "/club",
    className: "md:col-span-8 md:ml-auto",
    fallbackImage: NUBI_IMAGES.salleNeonEscaliers,
    tone: "text-violet-clair",
    rule: "bg-violet-clair",
    hover: "group-hover:text-violet-clair",
    focus: "centre",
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
    <section id="events" className="relative bg-blanc py-28 text-encre md:py-40">
      <div className="nubi-shell relative">
        {/* HEADER */}

        <div className="mb-16 grid gap-10 md:mb-24 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Eyebrow surface="clair" tone="brand" rule>
              {t.home.eventsEyebrow}
            </Eyebrow>

            <Display
              surface="clair"
              className="mt-7 text-[clamp(3rem,7vw,7.5rem)]"
            >
              {t.home.eventsTitle}
              <br />
              <span className="text-encre/45">
                {t.home.eventsTitleAccent}
              </span>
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

        {/* LA LISTE — une ligne par rendez-vous, la photo dans son cadre */}

        <div className="divide-y border-y border-encre/12 divide-encre/12">
          {upcomingEvents.map((event) => (
            <Link
              href={`/events/${event.slug}`}
              key={event.slug}
              className="group block"
            >
              <article className="grid gap-6 py-8 md:grid-cols-[90px_1fr_1.1fr_auto] md:items-center md:gap-10 md:py-10">
                {/* DATE */}

                <div className="flex items-baseline gap-2 md:block">
                  <span className="font-revolve text-4xl leading-none text-encre md:text-5xl">
                    {event.date}
                  </span>

                  <span className="text-[10px] uppercase tracking-[0.25em] text-violet md:mt-2 md:block">
                    {event.month}
                  </span>
                </div>

                {/* IMAGE */}

                {event.image && (
                  <Plate
                    alt={event.title}
                    className="hidden md:block"
                    focus="centre"
                    height="aspect-[16/9]"
                    imgClassName="transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                    src={event.image}
                    surface="clair"
                  />
                )}

                {/* TEXT */}

                <div>
                  <Eyebrow surface="clair" tone="brand">
                    {event.category}
                  </Eyebrow>

                  <h3 className="mt-4 font-revolve text-2xl leading-[0.9] tracking-[-0.02em] text-encre transition-colors duration-500 group-hover:text-violet md:text-4xl">
                    {event.title}
                  </h3>

                  <p className="mt-4 max-w-md text-xs leading-6 text-encre/70">
                    {event.description}
                  </p>
                </div>

                {/* ARROW */}

                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-encre/20 text-encre/70 transition-all duration-500 group-hover:border-violet group-hover:bg-violet group-hover:text-blanc">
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

/* Une note absente reste sans étoiles : rien n'est inventé, et l'étoile
   basse se merite — elle vient de l'espace de gestion. */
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
          className={`h-4 w-4 ${
            step <= rating ? "fill-current text-violet" : "text-encre/25"
          }`}
        />
      ))}
    </div>
  );
}

export function ReviewsSection() {
  const { t } = useI18n();
  const [testimonials, setTestimonials] = useState<Testimonial[] | null>(
    null
  );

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

  if (!testimonials || testimonials.length === 0) return null;

  const review = testimonials[activeReview] ?? testimonials[0];

  return (
    <section id="reviews" className="relative bg-blanc py-32 text-encre md:py-44">
      <div className="nubi-shell nubi-column relative">
        {/* HEADER */}

        <div className="text-center">
          <Eyebrow surface="clair" tone="brand" className="justify-center">
            {t.home.reviewsEyebrow}
          </Eyebrow>

          <Display
            surface="clair"
            className="mt-7 text-[clamp(3rem,7.5vw,8rem)]"
          >
            {t.home.reviewsTitle}
            <br />
            <span className="text-encre/55">
              {t.home.reviewsTitleAccent}
            </span>
          </Display>
        </div>

        {/* QUOTE */}

        <div className="nubi-glass-jour mx-auto mt-20 max-w-4xl rounded-cadre px-7 py-14 text-center md:mt-24 md:px-14 md:py-16">
          <span
            aria-hidden="true"
            className="mb-6 block font-serif text-6xl leading-none text-violet/35"
          >
            “
          </span>

          <Stars rating={review.rating} label={t.home.reviewsRatingAria} />

          <blockquote className="mt-8 font-revolve text-[clamp(1.6rem,3.4vw,3.25rem)] leading-[1.15] tracking-[-0.02em] text-encre">
            {review.quote}
          </blockquote>

          <div className="mt-10">
            <p className="text-xs uppercase tracking-[0.25em] text-encre">
              {review.author}
            </p>

            <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-encre/70">
              {review.spaceName
                ? t.home.reviewsVisitSpace.replace(
                    "{space}",
                    review.spaceName
                  )
                : t.home.reviewsVisit}
            </p>
          </div>
        </div>

        {/* NAVIGATION */}

        <div className="mt-14 flex items-center justify-center">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveReview(index)}
              aria-label={t.home.reviewsAria.replace(
                "{n}",
                String(index + 1)
              )}
              aria-current={index === activeReview}
              className="group flex items-center p-3"
            >
              <span
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  index === activeReview
                    ? "w-10 bg-violet"
                    : "w-4 bg-encre/20 group-hover:bg-encre/45"
                }`}
              />
            </button>
          ))}
        </div>

        {/* BOTTOM TEXT */}

        <p className="mx-auto mt-20 max-w-md text-center text-xs leading-6 text-encre/70">
          {t.home.reviewsNote}
        </p>
      </div>
    </section>
  );
}

/* =========================================================
   HOME
========================================================= */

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
    <main className="overflow-x-hidden bg-blanc text-encre">
      {/* =========================================================
          HERO

          Le lieu de jour : un blanc de ciel voilé, l'enseigne en encre,
          une seule nappe de violet. La façade est la photographie du haut,
          posée dans son cadre de verre ; les deux portes d'entrée sont
          réserver et la carte.
      ========================================================== */}

      <section className="nubi-voile-jour relative">
        <div className="nubi-shell relative z-10 pb-12 pt-28 md:pt-36">
          <Eyebrow surface="clair" tone="brand" rule className="mb-8">
            {t.home.heroLocation}
          </Eyebrow>

          <Plate
            alt={t.home.heroLocation}
            focus="centre"
            surface="clair"
            height="h-[44vh] max-h-[520px] min-h-[260px] md:h-[62vh] md:max-h-[680px]"
            src={NUBI_IMAGES.facadeNuitLarge}
          />

          <h1 className="mt-10 font-revolve text-[23vw] leading-[0.72] tracking-[-0.05em] text-encre md:mt-14 md:text-[16vw]">
            {t.home.heroBrand}
          </h1>

          <div className="mt-10 grid gap-10 md:mt-14 md:grid-cols-12 md:items-end md:gap-12">
            <div className="md:col-span-7">
              <p className="text-[11px] uppercase tracking-[0.3em] text-violet">
                {t.home.heroKicker}
              </p>

              <p className="mt-6 max-w-xl text-base leading-8 text-encre/70 md:text-lg">
                {t.home.heroLine1}
                <br />
                {t.home.heroLine2}
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <Cta href="/book" variant="solid" tone="brand">
                  {t.ui.reserveTable}
                </Cta>

                <Cta href="/carte" variant="contour">
                  {t.ui.viewCarte}
                </Cta>
              </div>
            </div>

            <div className="md:col-span-5">
              <p className="text-[10px] uppercase leading-6 tracking-[0.18em] text-encre/70">
                {t.home.heroGastronomy}
                <br />
                {t.home.heroTerrace}
                <br />
                {t.home.heroNightlife}
              </p>

              <a
                href="#worlds"
                className="
                  group
                  mt-8
                  inline-flex
                  items-center
                  gap-4
                  text-[10px]
                  uppercase
                  tracking-[0.28em]
                  text-encre/70
                  transition-colors
                  duration-500
                  hover:text-encre
                "
              >
                {t.home.heroExplore}

                <span
                  className="
                    flex
                    h-11
                    w-11
                    items-center
                    justify-center
                    rounded-full
                    border border-encre/20
                    transition-all
                    duration-500
                    group-hover:border-violet
                    group-hover:bg-violet
                    group-hover:text-blanc
                  "
                >
                  <ArrowDown size={15} />
                </span>
              </a>
            </div>
          </div>

          <div className="nubi-contour-jour mt-14 md:mt-20" />
        </div>
      </section>

      {/* =========================================================
          EVENTS — le premier rendez-vous, pas le dernier mot
      ========================================================== */}

      <EventsSection />

      {/* =========================================================
          INTRO — le jour du lieu : une nappe de blanc à marbre
      ========================================================== */}

      <section id="nubi" className="nubi-voile-jour relative py-32 md:py-44">
        <div className="nubi-shell relative">
          <div className="grid gap-16 md:grid-cols-12 md:gap-12">
            <div className="md:col-span-3">
              <Eyebrow surface="clair" tone="brand" rule>
                {t.home.introEyebrow}
              </Eyebrow>
            </div>

            <div className="md:col-span-8 md:col-start-5">
              <Display surface="clair" className="text-[clamp(3rem,8vw,7rem)]">
                {t.home.introTitle}
                <br />
                <span className="text-encre/55">
                  {t.home.introTitleAccent}
                </span>
              </Display>

              <p className="mt-12 max-w-2xl text-base leading-8 text-encre/70 md:text-lg">
                {t.home.introLead}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          WORLDS — la photo dans son cadre, le texte sur l'encre

          Une carte d'univers est une planche photo : aucun mot ne se pose
          sur l'image, donc jamais sur un visage. Le numéro et la nature de
          l'univers chapeautent le cadre, le titre et la description le
          suivent sur l'encre.
      ========================================================== */}

      <section id="worlds" className="nubi-voile relative py-28 md:py-40">
        <div className="nubi-shell relative">
          <div className="mb-20 flex flex-col gap-6 md:mb-24 md:flex-row md:items-end md:justify-between md:gap-12">
            <div>
              <Eyebrow tone="brand" rule className="mb-6">
                {t.home.worldsEyebrow}
              </Eyebrow>

              <Display className="text-[clamp(3rem,7.5vw,7rem)]">
                {t.home.worldsTitle}
                <br />
                <span className="text-blanc/45">
                  {t.home.worldsTitleAccent}
                </span>
              </Display>
            </div>

            <p className="max-w-sm text-xs leading-7 text-mauve-clair/75">
              {t.home.worldsLead}
            </p>
          </div>

          <div className="grid gap-x-8 gap-y-16 md:grid-cols-12">
            {worldCards.map((world) => (
              <Link
                href={world.href}
                key={world.title}
                className={`group block ${world.className}`}
              >
                <article>
                  <div className="mb-5 flex items-center gap-4">
                    <span className="text-[10px] tracking-[0.25em] text-mauve-clair">
                      {world.number}
                    </span>

                    <span className={`h-px w-8 ${world.rule}`} />

                    <span
                      className={`text-[9px] uppercase tracking-[0.28em] ${world.tone}`}
                    >
                      {world.subtitle}
                    </span>
                  </div>

                  <Plate
                    alt={world.title}
                    focus={world.focus}
                    height="aspect-[4/5]"
                    imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
                    src={world.image}
                  />

                  <h3
                    className={`mt-7 font-revolve text-[clamp(2.2rem,4.6vw,4rem)] leading-[0.9] tracking-[-0.02em] transition-colors duration-500 ${world.hover}`}
                  >
                    {world.title}
                  </h3>

                  {world.description && (
                    <p className="mt-5 max-w-md text-xs leading-6 text-mauve-clair/75">
                      {world.description}
                    </p>
                  )}

                  <div className="mt-6 flex items-center gap-3 text-[9px] uppercase tracking-[0.25em] text-mauve-clair transition-colors duration-500 group-hover:text-blanc">
                    {t.home.worldsDiscover}

                    <ArrowUpRight
                      size={14}
                      className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          NUIT — la boîte, photographiée de la piste

          Elle est posée dans une dalle de nuit violette sur la page
          blanche : c'est la porte du sous-sol, pas un changement de page.
      ========================================================== */}

      <section className="relative bg-blanc py-28 md:py-40">
        <div className="nubi-shell relative">
          <div className="nubi-voile rounded-cadre px-6 py-16 md:px-14 md:py-20">
            <div className="grid gap-14 md:grid-cols-12 md:items-end md:gap-12">
              <div className="md:col-span-6">
                <Eyebrow tone="brand" rule>
                  {t.home.nightEyebrow}
                </Eyebrow>

                <Display className="mt-7 text-[clamp(2.8rem,6.6vw,6rem)]">
                  {t.home.nightLine1}
                  <br />
                  <span className="text-blanc/45">{t.home.nightLine2}</span>
                  <br />
                  <span className="text-violet-clair">{t.home.nightLine3}</span>
                </Display>

                <p className="mt-10 max-w-md text-sm leading-7 text-mauve-clair/75 md:text-base">
                  {t.home.nightLead}
                </p>

                <Cta
                  href="/club"
                  variant="outline"
                  tone="brand"
                  className="mt-10"
                >
                  {t.home.nightCta}
                </Cta>
              </div>

              <div className="md:col-span-5 md:col-start-8">
                <Plate
                  alt={t.home.nightEyebrow}
                  focus="centre"
                  height="aspect-[4/5]"
                  surface="noir"
                  src={NUBI_IMAGES.soireeNeon4}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          REVIEWS
      ========================================================= */}

      <ReviewsSection />

      {/* =========================================================
          IMAGE FINALE — une planche, puis le nom sous la planche
      ========================================================== */}

      <section className="relative bg-blanc py-28 md:py-36">
        <div className="nubi-shell relative">
          <Plate
            alt={t.home.finalEyebrow}
            focus="centre"
            surface="clair"
            height="h-[52vh] max-h-[620px] min-h-[280px] md:h-[66vh]"
            src={NUBI_IMAGES.nuitIlluminee2}
          />

          <div className="mt-12 text-center">
            <Eyebrow surface="clair" tone="brand" className="justify-center">
              {t.home.finalEyebrow}
            </Eyebrow>

            <Display
              surface="clair"
              className="mt-6 text-[clamp(4rem,17vw,14rem)] leading-[0.72] tracking-[-0.05em]"
            >
              {t.home.finalBrand}
            </Display>
          </div>
        </div>
      </section>

      {/* =========================================================
          FINAL CTA
      ========================================================= */}

      {/* =========================================================
          FIN — réserver, ou d'abord regarder la carte

          Le liseré d'orange ouvre la page, il la referme : c'est le même
          tube au-dessus de la porte. Rien d'autre derrière les boutons.
      ========================================================== */}

      <section id="contact" className="relative bg-noir-profond py-32 md:py-44">
        <div className="nubi-shell relative">
          <Contour />

          <div className="mt-16 grid gap-14 md:grid-cols-12 md:items-end md:gap-12">
            <div className="md:col-span-7">
              <Eyebrow tone="brand" rule>
                {t.home.ctaEyebrow}
              </Eyebrow>

              <Display className="mt-7 text-[clamp(3rem,8vw,7.5rem)]">
                {t.home.ctaTitle}
                <br />
                <span className="text-blanc/45">{t.home.ctaTitleAccent}</span>
              </Display>
            </div>

            <div className="md:col-span-4 md:col-start-9">
              <p className="mb-9 text-sm leading-7 text-mauve-clair/75 md:text-base">
                {t.home.ctaLead}
              </p>

              <CtaPair surface="noir" tone="brand" />
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}