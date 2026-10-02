"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import type { Locale } from "@/lib/nubi/i18n/config";
import { use, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
} from "lucide-react";
import { NIGHT_GALLERY, TERRACE_GALLERY } from "@/lib/nubi/images";
import { CONTACT } from "@/lib/nubi/brand";
import {
  ApiError,
  fetchNews,
  fetchNewsBySlug,
  type ApiNews,
} from "@/lib/nubi/api";
import {
  Display,
  Eyebrow,
  PageHero,
  Plate,
  ReserveBanner,
  SectionHeading,
} from "@/components/nubi-ui";

/* -------------------------------------------------------------------------- */
/*                              EVENT DETAIL                                  */
/* -------------------------------------------------------------------------- */

const TIME_ZONE = "Africa/Porto-Novo";

/* Les formats Intl suivent la langue ouverte ; le fuseau, lui, ne change
   jamais. */
function createFormatters(locale: Locale) {
  const tag = locale === "en" ? "en-US" : "fr-FR";

  return {
    date: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    day: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      day: "numeric",
    }),
    shortMonth: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      month: "short",
    }),
    time: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }),
  };
}

type DetailFormatters = ReturnType<typeof createFormatters>;

type EventDetail = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  date: string;
  day: string;
  month: string;
  time: string;
  location: string;
  heroImage: string;
  sideImageLeft: string;
  sideImageRight: string;
  description: string[];
};

/* Les visuels décoratifs latéraux proviennent des galeries du lieu :
   la base ne porte qu'une image par actualité (l'image éditoriale). */
function sideGalleryFor(news: ApiNews) {
  return news.space?.type === "BOITE" || !news.space
    ? NIGHT_GALLERY
    : TERRACE_GALLERY;
}

function slugOffset(slug: string) {
  return slug
    .split("")
    .reduce((total, character) => total + character.charCodeAt(0), 0);
}

function toEventDetail(news: ApiNews, formatters: DetailFormatters): EventDetail {
  const datedAt = news.eventStartAt ?? news.publishedAt;
  const date = datedAt ? new Date(datedAt) : null;
  const startsAt = news.eventStartAt ? new Date(news.eventStartAt) : null;
  const endsAt = news.eventEndAt ? new Date(news.eventEndAt) : null;

  const gallery = sideGalleryFor(news);
  const offset = slugOffset(news.slug) % gallery.length;

  return {
    slug: news.slug,
    title: news.title,
    subtitle: news.excerpt ?? "",
    category: news.category ?? "",
    date: date ? formatters.date.format(date) : "",
    day: date ? formatters.day.format(date) : "",
    month: date
      ? formatters.shortMonth.format(date).replace(".", "").toUpperCase()
      : "",
    time: startsAt
      ? endsAt
        ? `${formatters.time.format(startsAt)} — ${formatters.time.format(endsAt)}`
        : formatters.time.format(startsAt)
      : "",
    location: CONTACT.address.full,
    heroImage:
      news.image?.url ?? gallery[(offset + 4) % gallery.length],
    sideImageLeft: gallery[offset],
    sideImageRight: gallery[(offset + 2) % gallery.length],
    description: news.content
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
  };
}

/* -------------------------------------------------------------------------- */
/*                              ÉTATS ATTENDUS                                */
/* -------------------------------------------------------------------------- */

function EventSkeleton() {
  return (
    <main className="min-h-screen bg-blanc text-encre">
      <section className="nubi-shell nubi-vue animate-pulse border-b border-encre/12 py-28 md:py-40">
        <div className="h-3 w-32 bg-encre/10" />
        <div className="mt-8 h-16 w-2/3 bg-encre/10" />
        <div className="mt-6 h-3 w-1/2 bg-encre/10" />
        <div className="mt-16 aspect-[16/9] w-full rounded-cadre bg-perle" />
      </section>

      <section className="nubi-shell nubi-vue animate-pulse space-y-6 border-b border-encre/12 py-28 md:py-40">
        <div className="h-3 w-40 bg-encre/10" />
        <div className="h-10 w-64 bg-encre/10" />
        <div className="h-3 w-full bg-encre/10" />
        <div className="h-3 w-5/6 bg-encre/10" />
      </section>
    </main>
  );
}

function EventError({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-blanc text-encre">
      <section className="nubi-shell nubi-vue py-24">
        <p className="nubi-glass-jour rounded-cadre px-6 py-5 text-sm text-encre/70">
          {message}
        </p>
      </section>
    </main>
  );
}

/* -------------------------------------------------------------------------- */
/*                              EVENT PAGE                                    */
/* -------------------------------------------------------------------------- */

export default function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { locale, t } = useI18n();

  const formatters = useMemo(() => createFormatters(locale), [locale]);

  const [event, setEvent] = useState<EventDetail | null>(null);
  const [related, setRelated] = useState<ApiNews[]>([]);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchNewsBySlug(slug)
      .then((news) => {
        if (!cancelled) setEvent(toEventDetail(news, formatters));
      })
      .catch((reason: unknown) => {
        if (cancelled) return;

        const message = reason instanceof Error ? reason.message : t.event.loadError;

        if (reason instanceof ApiError && reason.status === 404) {
          setMissing(true);
          return;
        }

        setError(message);
      });

    fetchNews()
      .then((news) => {
        if (!cancelled) setRelated(news);
      })
      .catch(() => {
        if (!cancelled) setRelated([]);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, formatters, t]);

  if (missing) {
    return (
      <main className="min-h-screen bg-blanc text-encre">
        <section className="nubi-shell nubi-vue py-28 md:py-40">
          <Eyebrow surface="clair" className="mb-8">
            {t.event.pastEyebrow}
          </Eyebrow>

          <h1 className="font-revolve text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.86] tracking-[-0.02em] text-encre">
            {t.event.pastTitleBefore}{" "}
            <span className="text-violet">{t.event.pastTitleAccent}</span>
          </h1>

          <p className="mt-6 max-w-md text-sm leading-7 text-encre/70">
            {t.event.pastLead}
          </p>

          <Link
            href="/blog"
            className="mt-10 inline-flex items-center gap-3 border border-encre/25 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em] text-encre transition-colors duration-500 hover:border-violet hover:bg-violet hover:text-blanc"
          >
            <ArrowLeft size={14} />
            {t.event.pastCta}
          </Link>
        </section>
      </main>
    );
  }

  if (error) return <EventError message={error} />;
  if (!event) return <EventSkeleton />;

  const currentIndex = related.findIndex((item) => item.slug === event.slug);

  const previousEvent =
    related.length > 1 && currentIndex >= 0
      ? related[
          (currentIndex - 1 + related.length) % related.length
        ]
      : null;

  const nextEvent =
    related.length > 1 && currentIndex >= 0
      ? related[(currentIndex + 1) % related.length]
      : null;

  return (
    <main className="min-h-screen bg-blanc text-encre">
      <PageHero
        image={event.heroImage}
        eyebrow={`${event.category} · ${event.date}`}
        title={event.title}
        lead={event.subtitle}
        scrim="clair"
        tone="brand"
        ctaTone="brand"
        imageAlt={event.title}
        cta={t.event.heroCta}
        ctaHref="/book"
        secondary={t.event.allEvents}
        secondaryHref="/blog"
        footer={
          <>
            <Link
              href="/blog"
              className="flex items-center gap-2 transition-colors hover:text-violet"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.event.allEvents}
            </Link>

            <span>{event.time}</span>
          </>
        }
      />

      <section className="nubi-shell nubi-vue border-b border-encre/12 py-28 md:py-40">
        <div className="mb-16">
          <SectionHeading
            eyebrow={`${event.day} ${event.month} · ${event.category}`}
            title={t.event.experienceTitle}
            accent={t.event.experienceAccent}
            surface="clair"
            tone="brand"
          />
        </div>

        <div className="grid items-center gap-10 md:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <Plate
            alt=""
            height="aspect-[4/5] md:h-[430px]"
            src={event.sideImageLeft}
            surface="clair"
          />

          <div className="max-w-2xl">
            <Eyebrow surface="clair" className="mb-8">
              {t.event.momentEyebrow}
            </Eyebrow>

            <p className="text-sm leading-7 text-encre/70">
              {event.description[0]}
            </p>
          </div>
        </div>

        <div className="mt-16 grid items-center gap-10 md:mt-20 md:grid-cols-[1.28fr_0.72fr] lg:gap-16">
          <div className="order-2 max-w-2xl md:order-1">
            <Eyebrow surface="clair" className="mb-8">
              {t.event.moodEyebrow}
            </Eyebrow>

            <p className="text-sm leading-7 text-encre/70">
              {event.description[1]}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-encre/12 pt-6 text-[10px] uppercase tracking-[0.25em] text-encre/70">
              <span className="flex items-center gap-3 text-violet">
                <MapPin size={14} />
                {event.location}
              </span>

              <span className="flex items-center gap-3 text-violet">
                <CalendarDays size={14} />
                {event.date}
              </span>
            </div>
          </div>

          <div className="order-1 md:order-2">
            <Plate
              alt=""
              height="aspect-[4/5] md:h-[430px]"
              src={event.sideImageRight}
              surface="clair"
            />
          </div>
        </div>

        {event.description.length > 2 && (
          <div className="nubi-read mx-auto mt-20 space-y-6 border-t border-encre/12 pt-10 text-center">
            {event.description.slice(2).map((paragraph) => (
              <p
                key={paragraph}
                className="text-sm leading-7 text-encre/70"
              >
                {paragraph}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* Le peu de noir de la fiche : le cartouche des horaires prend
          l'encre profonde, jamais une couleur pâle sur le blanc. */}
      <section className="nubi-voile py-16 md:py-20">
        <div className="nubi-shell nubi-vue">
          {/* Le cartouche en mosaïque rainurée : trois alvéoles d'encre que
              seul sépare le filet de la grille. */}
          <div className="nubi-cascade grid gap-px border-y border-mauve/25 bg-mauve/25 sm:grid-cols-3">
            <div className="bg-encre p-6 md:p-7">
              <p className="text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75">
                {t.event.dateLabel}
              </p>

              <div className="mt-3 flex items-center gap-3">
                <CalendarDays className="h-4 w-4 text-violet-clair" />

                <span className="text-sm text-blanc">{event.date}</span>
              </div>
            </div>

            <div className="bg-encre p-6 md:p-7">
              <p className="text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75">
                {t.event.hoursLabel}
              </p>

              <div className="mt-3 flex items-center gap-3">
                <Clock3 className="h-4 w-4 text-violet-clair" />

                <span className="text-sm text-blanc">{event.time}</span>
              </div>
            </div>

            <div className="bg-encre p-6 md:p-7">
              <p className="text-[10px] uppercase tracking-[0.25em] text-mauve-clair/75">
                {t.event.placeLabel}
              </p>

              <div className="mt-3 flex items-center gap-3">
                <MapPin className="h-4 w-4 text-violet-clair" />

                <span className="text-sm text-blanc">{event.location}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {previousEvent && nextEvent && (
        <section className="nubi-shell nubi-vue border-b border-encre/12 py-12 md:py-16">
          <div className="flex items-center justify-between gap-6">
            <Link
              href={`/events/${previousEvent.slug}`}
              className="group flex min-w-0 items-center gap-4"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-encre/70 transition-all duration-500 group-hover:-translate-x-1 group-hover:text-violet" />

              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-[0.25em] text-encre/70">
                  {t.event.previousLabel}
                </p>

                <Display
                  as="h3"
                  surface="clair"
                  className="mt-1 truncate text-xl leading-tight"
                >
                  {previousEvent.title}
                </Display>
              </div>
            </Link>

            <Link
              href="/blog"
              className="hidden items-center gap-2 text-[9px] uppercase tracking-[0.25em] text-encre/70 transition-colors hover:text-violet sm:flex"
            >
              {t.event.allEvents}
            </Link>

            <Link
              href={`/events/${nextEvent.slug}`}
              className="group flex min-w-0 items-center gap-4 text-right"
            >
              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-[0.25em] text-encre/70">
                  {t.event.nextLabel}
                </p>

                <Display
                  as="h3"
                  surface="clair"
                  className="mt-1 truncate text-xl leading-tight"
                >
                  {nextEvent.title}
                </Display>
              </div>

              <ArrowRight className="h-4 w-4 shrink-0 text-encre/70 transition-all duration-500 group-hover:translate-x-1 group-hover:text-violet" />
            </Link>
          </div>
        </section>
      )}

      <ReserveBanner
        eyebrow={`NUBI · ${event.date}`}
        title={t.event.bannerTitle}
        accent={t.event.bannerAccent}
        lead={event.subtitle}
      />
    </main>
  );
}
