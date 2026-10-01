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
    type: "TERRASSE",
    href: "/terrasse",
    fallbackImage: NUBI_IMAGES.terrasseCabanesAlignees,
    tone: "text-ciel-clair",
    rule: "bg-ciel-clair",
    hover: "group-hover:text-ciel-clair",
    focus: "haut",
  },
  {
    number: "02",
    type: "RESTAURANT",
    href: "/restaurant",
    fallbackImage: NUBI_IMAGES.evenementGrandeTable,
    tone: "text-rouge-clair",
    rule: "bg-rouge-clair",
    hover: "group-hover:text-rouge-clair",
    focus: "centre",
  },
  {
    number: "03",
    type: "BOITE",
    href: "/club",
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

        <Reveal className="mb-16 md:mb-24" distance={20}>
          <div className="grid gap-10 md:grid-cols-12 md:items-end">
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
        </Reveal>

        {/* LA LISTE — une ligne par rendez-vous, la photo dans son cadre */}

        <div className="divide-y border-y border-encre/12 divide-encre/12">
          {upcomingEvents.map((event, index) => (
            <Reveal delay={index * 0.08} key={event.slug} distance={18}>
              <Link
                href={`/events/${event.slug}`}
                className="group block"
              >
                <article className="relative grid gap-6 py-8 md:grid-cols-[90px_1fr_1.1fr_auto] md:items-center md:gap-10 md:py-10">
                  {/* DATE */}

                  <div className="flex items-baseline gap-2 md:block">
                    <span className="font-revolve text-4xl leading-none text-encre md:text-5xl">
                      {event.date}
                    </span>

                    <span className="text-[10px] uppercase tracking-[0.25em] text-violet md:mt-2 md:block">
                      {event.month}
                    </span>
                  </div>

                  {/* IMAGE — sur mobile, la photo prend toute la largeur sous la date */}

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

                  {/* ARROW — en tête de ligne sur mobile, en queue sur desktop */}

                  <div className="absolute right-0 top-8 flex h-11 w-11 items-center justify-center rounded-full border border-encre/20 text-encre/70 transition-all duration-500 group-hover:border-violet group-hover:bg-violet group-hover:text-blanc md:static">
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

  const review =
    activeTestimonials[activeReview] ?? activeTestimonials[0];

  return (
    <section id="reviews" className="relative bg-blanc py-32 text-encre md:py-44">
      <div className="nubi-shell nubi-column relative">
        {/* HEADER */}

        <Reveal className="text-center" distance={20}>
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
        </Reveal>

        {/* QUOTE — la vitrine s'allume a chaque avis choisi */}

        <Reveal className="mx-auto mt-20 max-w-4xl md:mt-24" distance={30}>
          <div
            className="nubi-glass-jour rounded-cadre px-7 py-14 text-center md:px-14 md:py-16"
            key={review.id}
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
          {activeTestimonials.map((_, index) => (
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
                  ? t.home.reviewsVisitSpace.replace(
                      "{space}",
                      review.spaceName
                    )
                  : t.home.reviewsVisit}
              </p>
            </div>
          </div>
        </Reveal>

        {/* NAVIGATION — les pastilles disent où l'on est, les flèches
            laissent avancer sans viser. */}

        <div className="mt-14 flex items-center justify-center gap-5">
          <button
            aria-label={t.home.reviewsPrevAria}
            className={reviewArrow}
            onClick={() => stepReview(-1)}
            type="button"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center">
            {testimonials.map((item, index) => (
              <button
                key={item.id}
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

          <button
            aria-label={t.home.reviewsNextAria}
            className={reviewArrow}
            onClick={() => stepReview(1)}
            type="button"
          >
            <ChevronRight size={16} />
          </button>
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
          HERO — variante « franc », le style des pages intérieures

          Deux colonnes : l'enseigne, la leçon et les deux portes tiennent
          sur le jour à gauche ; le cadre photo occupe la colonne de droite.
          Aucun mot ne s'écrit sur la photographie — la vitrine de verre est
          descendue sous l'enseigne, et les trois univers ferment la page en
          filet, hors du verre.
      ========================================================== */}

      <section className="nubi-voile-jour relative overflow-hidden">
        <Halo jour />

          <div className="relative left-1/2 h-[44vh] max-h-[520px] min-h-[260px] w-screen -translate-x-1/2 overflow-hidden md:h-[62vh] md:max-h-[680px]">
            <img
              src={NUBI_IMAGES.facadeNuitLarge}
              alt={t.home.heroLocation}
              className="nubi-photo nubi-crop-centre h-full w-full"
            />
          </div>

          <div className="md:col-span-6">
            <Eyebrow surface="clair" tone="brand" rule className="mb-8">
              {t.home.heroLocation}
            </Eyebrow>

            <h1 className="nubi-velum nubi-retard-2 font-revolve text-[26vw] leading-[0.7] tracking-[-0.05em] text-encre md:text-[13vw] lg:text-[8.5rem]">
              {t.home.heroBrand}
            </h1>

            {/* La vitrine porte la leçon et les deux portes : elle ne mange
                plus la photographie, elle la prolonge. */}
            <div className="nubi-rise nubi-retard-4 nubi-glass-jour mt-10 rounded-cadre px-6 py-8 md:px-8 md:py-10">
              <p className="text-[11px] uppercase tracking-[0.3em] text-violet">
                {t.home.heroKicker}
              </p>

              <p className="mt-5 max-w-md text-sm leading-7 text-encre md:text-base">
                {t.home.heroLine1}
                <br />
                <span className="text-encre/70">{t.home.heroLine2}</span>
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Cta href="/book" variant="noir">
                  {t.ui.reserveTable}
                </Cta>

                <Cta href="/carte" variant="contour">
                  {t.ui.viewCarte}
                </Cta>
              </div>
            </div>
          </div>

          {/* COLONNE DE DROITE — le cadre, bordé de son liseré */}

          <div className="md:col-span-6">
            <Plate
              alt=""
              className="nubi-rise nubi-retard-6"
              focus="centre"
              height="h-[54svh] max-h-[660px] min-h-[340px] md:h-[62svh]"
              imgClassName="nubi-ampleur"
              src={NUBI_IMAGES.neonEnseigne}
              surface="clair"
            />
          </div>
        </div>

        {/* LE FILET DES TROIS UNIVERS — la traverse du bas : trois portes
            nommées et l'appel à descendre. */}

        <div className="nubi-shell relative z-10 border-t border-encre/12 pb-16 pt-8 md:pb-24">
          <div className="nubi-rise nubi-retard-8 grid gap-6 sm:grid-cols-3 sm:gap-8">
            {[
              t.home.heroGastronomy,
              t.home.heroTerrace,
              t.home.heroNightlife,
            ].map((line) => (
              <p
                key={line}
                className="text-[10px] uppercase leading-6 tracking-[0.18em] text-encre/70"
              >
                {line}
              </p>
            ))}
          </div>

          <a
            href="#worlds"
            className="group mt-10 inline-flex items-center gap-4 text-[10px] uppercase tracking-[0.28em] text-encre/70 transition-colors duration-500 hover:text-encre"
          >
            {t.home.heroExplore}

            <span className="nubi-onde flex h-11 w-11 items-center justify-center rounded-full border border-violet/35 transition-colors duration-500 group-hover:border-violet group-hover:bg-violet group-hover:text-blanc">
              <ArrowDown size={15} />
            </span>
          </a>
        </div>
      </section>

      {/* =========================================================
          EVENTS — le premier rendez-vous, pas le dernier mot
      ========================================================== */}

      <EventsSection />

      {/* =========================================================
          INTRO — le jour du lieu : une nappe de blanc à marbre
      ========================================================== */}

      <section id="nubi" className="nubi-voile-jour relative overflow-hidden py-32 md:py-44">
        <Halo jour />

        <div className="nubi-shell relative">
          <div className="grid gap-16 md:grid-cols-12 md:gap-12">
            <Reveal className="md:col-span-3" distance={16}>
              <Eyebrow surface="clair" tone="brand" rule>
                {t.home.introEyebrow}
              </Eyebrow>
            </Reveal>

            <Reveal className="md:col-span-8 md:col-start-5" delay={0.12}>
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
            </Reveal>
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

      <section id="worlds" className="nubi-voile relative overflow-hidden py-28 md:py-40">

        <div className="nubi-shell relative">
          {/* Trois planches d'un gabarit égal : le numéro et la nature de
              l'univers chapeautent le cadre, le titre et la leçon le suivent
              sur la glace, la ligne de fuite se cale au pied de la carte.
              Elles entrent dans l'ordre du lieu, l'une après l'autre. */}
          <div className="grid gap-6 md:grid-cols-3 md:gap-8">
            {worldCards.map((world, index) => (
              <Reveal className="h-full" delay={0.1 + index * 0.12} key={world.title}>
                <Link className="group block h-full" href={world.href}>
                  <article className="nubi-glass nubi-levite flex h-full flex-col rounded-cadre p-4 md:p-5">
                    <div className="mb-5 flex items-center gap-4 px-1">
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
                      radius="rounded-carte"
                      src={world.image}
                    />

                    <h3
                      className={`mt-7 px-1 font-revolve text-[clamp(1.9rem,3.4vw,3rem)] leading-[0.94] tracking-[-0.02em] transition-colors duration-500 ${world.hover}`}
                    >
                      {world.title}
                    </h3>

                    {world.description && (
                      <p className="mt-5 px-1 text-xs leading-6 text-mauve-clair/75">
                        {world.description}
                      </p>
                    )}

                    <div className="mt-auto flex items-center gap-3 px-1 pt-7 text-[9px] uppercase tracking-[0.25em] text-mauve-clair transition-colors duration-500 group-hover:text-blanc">
                      {t.home.worldsDiscover}

                      <ArrowUpRight
                        size={14}
                        className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                      />
                    </div>
                  </article>
                </Link>
              </Reveal>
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
          <div className="nubi-voile relative overflow-hidden rounded-cadre px-6 py-16 md:px-14 md:py-20">
            <Halo />
            <div className="grid gap-14 md:grid-cols-12 md:items-end md:gap-12">
              <Reveal className="md:col-span-6">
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
              </Reveal>
              <Reveal className="md:col-span-5 md:col-start-8" delay={0.15}>
                <Plate
                  alt={t.home.nightEyebrow}
                  focus="centre"
                  height="aspect-[4/5]"
                  surface="noir"
                  src={NUBI_IMAGES.soireeNeon4}
                />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <ReviewsSection />

      {/* =========================================================
          FIN — réserver, ou d'abord regarder la carte

          Le liseré de LED ouvre la page au comptoir, il la referme ici :
          c'est le même tube, au-dessus de la porte. Rien d'autre derrière
          les boutons.
      ========================================================== */}

      <section id="contact" className="nubi-voile relative overflow-hidden py-32 md:py-44">
        <Halo />

        <div className="nubi-shell relative z-10">
          <Contour className="nubi-filet" />

          <Reveal className="mt-16 grid gap-14 md:grid-cols-12 md:items-end md:gap-12">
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
          </Reveal>
        </div>
      </section>

    </main>
  );
}
