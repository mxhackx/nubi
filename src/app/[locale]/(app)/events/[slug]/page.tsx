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
    <main className="min-h-screen bg-noir text-ivoire">
      <section className="nubi-shell animate-pulse border-b border-ivoire/10 py-36 md:py-44">
        <div className="h-3 w-32 bg-ivoire/10" />
        <div className="mt-8 h-16 w-2/3 bg-ivoire/10" />
        <div className="mt-6 h-3 w-1/2 bg-ivoire/10" />
        <div className="mt-16 aspect-[16/9] w-full bg-noir-profond" />
      </section>

      <section className="nubi-shell animate-pulse space-y-6 border-b border-ivoire/10 py-24 md:py-32">
        <div className="h-3 w-40 bg-ivoire/10" />
        <div className="h-10 w-64 bg-ivoire/10" />
        <div className="h-3 w-full bg-ivoire/10" />
        <div className="h-3 w-5/6 bg-ivoire/10" />
      </section>
    </main>
  );
}

function EventError({ message }: { message: string }) {
  return (
    <main className="min-h-screen bg-noir text-ivoire">
      <section className="nubi-shell py-24">
        <p className="border border-ivoire/15 px-6 py-5 text-sm text-ivoire/60">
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
      <main className="min-h-screen bg-noir text-ivoire">
        <section className="nubi-shell py-24">
          <Eyebrow className="mb-8">{t.event.pastEyebrow}</Eyebrow>

          <h1 className="font-revolve text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.9] tracking-[-0.03em]">
            {t.event.pastTitleBefore}{" "}
            <span className="text-or">{t.event.pastTitleAccent}</span>
          </h1>

          <p className="mt-6 max-w-md text-sm leading-7 text-ivoire/50">
            {t.event.pastLead}
          </p>

          <Link
            href="/blog"
            className="mt-10 inline-flex items-center gap-3 border border-ivoire/25 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em] text-ivoire transition-colors duration-500 hover:border-or hover:text-or"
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
    <main className="min-h-screen bg-noir text-ivoire">
      <PageHero
        image={event.heroImage}
        eyebrow={`${event.category} · ${event.date}`}
        title={event.title}
        lead={event.subtitle}
        cta={t.event.heroCta}
        ctaHref="/book"
        secondary={t.event.allEvents}
        secondaryHref="/blog"
        footer={
          <>
            <Link
              href="/events"
              className="flex items-center gap-2 transition-colors hover:text-or"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t.event.allEvents}
            </Link>

            <span>{event.time}</span>
          </>
        }
      />

      <section className="nubi-shell border-b border-ivoire/10 py-24 md:py-32">
        <div className="mb-16">
          <SectionHeading
            eyebrow={`${event.day} ${event.month} · ${event.category}`}
            title={t.event.experienceTitle}
            accent={t.event.experienceAccent}
          />
        </div>

        <div className="grid items-center gap-10 md:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden bg-noir-profond md:aspect-auto md:h-[430px]">
            <img
              src={event.sideImageLeft}
              alt=""
              className="h-full w-full object-cover saturate-[0.85] brightness-[0.85]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-noir/60 via-transparent to-transparent" />
          </div>

          <div className="max-w-2xl">
            <Eyebrow rule className="mb-8">
              {t.event.momentEyebrow}
            </Eyebrow>

            <p className="text-sm leading-7 text-ivoire/50">
              {event.description[0]}
            </p>
          </div>
        </div>

        <div className="mt-16 grid items-center gap-10 md:mt-20 md:grid-cols-[1.28fr_0.72fr] lg:gap-16">
          <div className="order-2 max-w-2xl md:order-1">
            <Eyebrow rule className="mb-8">
              {t.event.moodEyebrow}
            </Eyebrow>

            <p className="text-sm leading-7 text-ivoire/50">
              {event.description[1]}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-ivoire/10 pt-6 text-[10px] uppercase tracking-[0.25em] text-ivoire/40">
              <span className="flex items-center gap-3 text-or">
                <MapPin size={14} />
                {event.location}
              </span>

              <span className="flex items-center gap-3 text-or">
                <CalendarDays size={14} />
                {event.date}
              </span>
            </div>
          </div>

          <div className="relative order-1 aspect-[4/5] overflow-hidden bg-noir-profond md:order-2 md:aspect-auto md:h-[430px]">
            <img
              src={event.sideImageRight}
              alt=""
              className="h-full w-full object-cover saturate-[0.85] brightness-[0.85]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-noir/60 via-transparent to-transparent" />
          </div>
        </div>

        {event.description.length > 2 && (
          <div className="mx-auto mt-20 max-w-3xl space-y-6 border-t border-ivoire/10 pt-10 text-center">
            {event.description.slice(2).map((paragraph) => (
              <p
                key={paragraph}
                className="text-sm leading-7 text-ivoire/50"
              >
                {paragraph}
              </p>
            ))}
          </div>
        )}
      </section>

      <section className="nubi-shell border-b border-ivoire/10 py-16">
        <div className="grid divide-y divide-ivoire/10 border border-ivoire/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/35">
              {t.event.dateLabel}
            </p>

            <div className="mt-3 flex items-center gap-3">
              <CalendarDays className="h-4 w-4 text-or" />

              <span className="text-sm text-ivoire">{event.date}</span>
            </div>
          </div>

          <div className="p-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/35">
              {t.event.hoursLabel}
            </p>

            <div className="mt-3 flex items-center gap-3">
              <Clock3 className="h-4 w-4 text-or" />

              <span className="text-sm text-ivoire">{event.time}</span>
            </div>
          </div>

          <div className="p-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/35">
              {t.event.placeLabel}
            </p>

            <div className="mt-3 flex items-center gap-3">
              <MapPin className="h-4 w-4 text-or" />

              <span className="text-sm text-ivoire">{event.location}</span>
            </div>
          </div>
        </div>
      </section>

      {previousEvent && nextEvent && (
        <section className="nubi-shell border-b border-ivoire/10 py-10">
          <div className="flex items-center justify-between gap-6">
            <Link
              href={`/events/${previousEvent.slug}`}
              className="group flex min-w-0 items-center gap-4"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-ivoire/35 transition-all duration-500 group-hover:-translate-x-1 group-hover:text-or" />

              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-[0.25em] text-ivoire/35">
                  {t.event.previousLabel}
                </p>

                <Display as="h3" className="mt-1 truncate text-xl leading-tight">
                  {previousEvent.title}
                </Display>
              </div>
            </Link>

            <Link
              href="/events"
              className="hidden items-center gap-2 text-[9px] uppercase tracking-[0.25em] text-ivoire/40 transition-colors hover:text-or sm:flex"
            >
              {t.event.allEvents}
            </Link>

            <Link
              href={`/events/${nextEvent.slug}`}
              className="group flex min-w-0 items-center gap-4 text-right"
            >
              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-[0.25em] text-ivoire/35">
                  {t.event.nextLabel}
                </p>

                <Display as="h3" className="mt-1 truncate text-xl leading-tight">
                  {nextEvent.title}
                </Display>
              </div>

              <ArrowRight className="h-4 w-4 shrink-0 text-ivoire/35 transition-all duration-500 group-hover:translate-x-1 group-hover:text-or" />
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
