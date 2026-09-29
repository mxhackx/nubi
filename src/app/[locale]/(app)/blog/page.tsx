"use client";

import { useEffect, useMemo, useState } from "react";
import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import type { Locale } from "@/lib/nubi/i18n/config";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  Search,
  X,
} from "lucide-react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { fetchNews, type ApiNews } from "@/lib/nubi/api";
import {
  Display,
  Eyebrow,
  PageHero,
  ReserveBanner,
  SectionHeading,
} from "@/components/nubi-ui";

/* -------------------------------------------------------------------------- */
/*                              EVENTS DATA                                   */
/*                                                                            */
/* Les rendez-vous viennent de la base via /api/news. Les libellés de date    */
/* sont recalculés en fuseau Africa/Porto-Novo pour garder le même rythme      */
/* graphique que la mise en page.                                              */
/* -------------------------------------------------------------------------- */

const TIME_ZONE = "Africa/Porto-Novo";

/* Les formats Intl suivent la langue ouverte ; le fuseau, lui, ne change
   jamais. */
function createFormatters(locale: Locale) {
  const tag = locale === "en" ? "en-US" : "fr-FR";

  return {
    fullDate: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    day: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      day: "numeric",
    }),
    monthNumber: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      month: "numeric",
    }),
    month: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      month: "long",
    }),
    weekday: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      weekday: "long",
    }),
    time: new Intl.DateTimeFormat(tag, {
      timeZone: TIME_ZONE,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }),
  };
}

type EventFormatters = ReturnType<typeof createFormatters>;

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

type EventItem = {
  id: string;
  slug: string;
  title: string;
  date: string;
  day: string;
  month: number;
  monthLabel: string;
  weekday: string;
  time: string;
  category: string;
  categoryLabel: string;
  description: string;
  image: string;
  featured: boolean;
};

function toEventItem(news: ApiNews, formatters: EventFormatters): EventItem {
  const datedAt = news.eventStartAt ?? news.publishedAt;
  const date = datedAt ? new Date(datedAt) : null;
  const startsAt = news.eventStartAt ? new Date(news.eventStartAt) : null;
  const endsAt = news.eventEndAt ? new Date(news.eventEndAt) : null;

  const category = news.category ?? "";

  return {
    id: news.id,
    slug: news.slug,
    title: news.title,
    date: date ? formatters.fullDate.format(date).toUpperCase() : "",
    day: date ? formatters.day.format(date) : "",
    month: date ? Number(formatters.monthNumber.format(date)) : 0,
    monthLabel: date ? capitalize(formatters.month.format(date)) : "",
    weekday: date ? capitalize(formatters.weekday.format(date)) : "",
    time: startsAt
      ? endsAt
        ? `${formatters.time.format(startsAt)} — ${formatters.time.format(endsAt)}`
        : formatters.time.format(startsAt)
      : "",
    category: category.toLowerCase(),
    categoryLabel: category,
    description: news.excerpt ?? "",
    image: news.image?.url ?? "",
    featured: news.featured,
  };
}

/* -------------------------------------------------------------------------- */
/*                                EVENT CARD                                  */
/* -------------------------------------------------------------------------- */

function EventCard({ event }: { event: EventItem }) {
  return (
    <Link href={`/events/${event.slug}`} className="group block">
      <article>
        <div className="relative aspect-[4/3] overflow-hidden bg-noir-profond">
          <img
            src={event.image}
            alt={event.title}
            className="h-full w-full object-cover saturate-[0.8] brightness-[0.8] transition-all duration-700 group-hover:scale-105 group-hover:saturate-100 group-hover:brightness-100"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/10 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
            <div className="flex items-end gap-2">
              <span className="font-revolve text-5xl leading-none text-or">
                {event.day}
              </span>

              <span className="pb-1 text-[10px] uppercase tracking-[0.25em] text-lumiere">
                {event.monthLabel}
              </span>
            </div>

            <span className="text-[9px] uppercase tracking-[0.3em] text-ivoire/60">
              {event.categoryLabel}
            </span>
          </div>

          <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-or transition-all duration-700 group-hover:w-full" />
        </div>

        <div className="border-b border-ivoire/10 py-6">
          <div className="mb-3 flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.2em] text-ivoire/35">
            <span>{event.date}</span>
            <span>{event.time}</span>
          </div>

          <Display className="text-3xl leading-none md:text-4xl">
            {event.title}
          </Display>

          <p className="mt-4 max-w-md text-sm leading-7 text-ivoire/50">
            {event.description}
          </p>
        </div>
      </article>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/*                              FEATURED EVENT                                */
/* -------------------------------------------------------------------------- */

function FeaturedEvent({ event }: { event: EventItem }) {
  const { t } = useI18n();

  return (
    <Link href={`/events/${event.slug}`} className="group block">
      <article className="grid overflow-hidden border border-ivoire/10 bg-noir-profond lg:grid-cols-[1.5fr_1fr]">
        <div className="relative min-h-[420px] overflow-hidden lg:aspect-auto">
          <img
            src={event.image}
            alt={event.title}
            className="h-full w-full object-cover saturate-[0.85] brightness-[0.8] transition-all duration-1000 group-hover:scale-[1.03] group-hover:saturate-100 group-hover:brightness-100"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/20 to-transparent" />

          <div className="absolute bottom-5 left-5 flex items-center gap-3 border border-ivoire/20 bg-noir/80 px-4 py-3 backdrop-blur-sm">
            <CalendarDays size={16} strokeWidth={1.4} className="text-or" />

            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/50">
                {event.weekday}
              </p>

              <p className="mt-1 text-sm text-ivoire">{event.date}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between p-8 sm:p-10 lg:p-12">
          <div>
            <div className="mb-10 flex items-center justify-between">
              <Eyebrow>{t.news.featuredTitle}</Eyebrow>

              <span className="text-[10px] uppercase tracking-[0.25em] text-ivoire/40">
                {event.categoryLabel}
              </span>
            </div>

            <Display className="text-[clamp(2.8rem,6vw,4.6rem)]">
              {event.title}
            </Display>

            <p className="mt-7 max-w-md text-sm leading-7 text-ivoire/50">
              {event.description}
            </p>
          </div>

          <div className="mt-12 flex items-center justify-between border-t border-ivoire/10 pt-6">
            <div>
              <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-ivoire/35">
                <Clock3 size={13} className="text-or" />
                {t.news.featuredHours}
              </p>

              <p className="mt-2 text-sm text-ivoire">{event.time}</p>
            </div>

            <span className="flex h-11 w-11 items-center justify-center border border-ivoire/10 text-ivoire/60 transition-all duration-500 group-hover:border-or group-hover:bg-or group-hover:text-noir">
              <ArrowRight
                size={16}
                strokeWidth={1.5}
                className="transition-transform duration-500 group-hover:translate-x-1"
              />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/*                               SELECT FIELD                                 */
/* -------------------------------------------------------------------------- */

function SelectField({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full appearance-none border border-ivoire/15 bg-noir px-4 pr-10 text-sm text-ivoire outline-none transition-colors hover:border-or/50 focus:border-or lg:min-w-[190px]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-noir text-ivoire">
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown
        size={16}
        strokeWidth={1.4}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-or"
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              CHARGEMENT / ERREUR                           */
/* -------------------------------------------------------------------------- */

function EventsSkeleton() {
  return (
    <section className="nubi-shell animate-pulse border-b border-ivoire/10 py-20 md:py-28">
      <div className="mb-12">
        <div className="h-3 w-28 bg-ivoire/10" />
        <div className="mt-6 h-10 w-56 bg-ivoire/10" />
      </div>

      <div className="border border-ivoire/10 bg-noir-profond">
        <div className="min-h-[240px] w-full lg:min-h-[420px]" />

        <div className="space-y-4 p-8 sm:p-10 lg:p-12">
          <div className="h-3 w-24 bg-ivoire/10" />
          <div className="h-10 w-3/4 bg-ivoire/10" />
          <div className="h-3 w-full max-w-md bg-ivoire/10" />
          <div className="h-3 w-40 bg-ivoire/10" />
        </div>
      </div>

      <div className="mt-20 grid gap-x-7 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((slot) => (
          <div key={slot} className="border-b border-ivoire/10">
            <div className="aspect-[4/3] w-full bg-noir-profond" />

            <div className="space-y-4 py-6">
              <div className="h-3 w-40 bg-ivoire/10" />
              <div className="h-8 w-52 bg-ivoire/10" />
              <div className="h-3 w-full bg-ivoire/10" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function EventsError({ message }: { message: string }) {
  return (
    <section className="nubi-shell border-b border-ivoire/10 py-20 md:py-28">
      <p className="border border-ivoire/15 px-6 py-5 text-sm text-ivoire/60">
        {message}
      </p>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                              EVENTS PAGE                                   */
/* -------------------------------------------------------------------------- */

export default function EventsPage() {
  const { locale, t } = useI18n();

  const formatters = useMemo(() => createFormatters(locale), [locale]);

  const categoryFilters = [
    { value: "all", label: t.news.filterAllCategories },
    { value: "sunset", label: t.news.categorySunset },
    { value: "live", label: t.news.categoryLive },
    { value: "dining", label: t.news.categoryDining },
    { value: "private", label: t.news.categoryPrivate },
    { value: "special", label: t.news.categorySpecial },
  ];

  const monthFilters = [
    { value: "all", label: t.news.filterAllMonths },
    { value: "9", label: t.news.monthSeptember },
    { value: "10", label: t.news.monthOctober },
  ];

  const weekdayFilters = [
    { value: "all", label: t.news.filterAllDays },
    ...t.news.weekdays.map((day) => ({ value: day, label: day })),
  ];

  const universeTypes = [
    { label: t.news.categoryDining, value: "dining" },
    { label: t.news.categoryLive, value: "live" },
    { label: t.news.categorySunset, value: "sunset" },
    { label: t.news.categoryPrivate, value: "private" },
    { label: t.news.categorySpecial, value: "special" },
  ];

  const [eventItems, setEventItems] = useState<EventItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("all");
  const [weekday, setWeekday] = useState("all");
  const [category, setCategory] = useState("all");

  const [visibleCount, setVisibleCount] = useState(3);

  useEffect(() => {
    let cancelled = false;

    fetchNews()
      .then((news) => {
        if (!cancelled)
          setEventItems(news.map((item) => toEventItem(item, formatters)));
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(
            reason instanceof Error
              ? reason.message
              : t.news.loadError
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [formatters, t]);

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return (eventItems ?? []).filter((event) => {
      const matchesSearch =
        !normalizedSearch ||
        event.title.toLowerCase().includes(normalizedSearch) ||
        event.description.toLowerCase().includes(normalizedSearch) ||
        event.categoryLabel.toLowerCase().includes(normalizedSearch);

      const matchesMonth =
        month === "all" || event.month.toString() === month;

      const matchesWeekday =
        weekday === "all" || event.weekday === weekday;

      const matchesCategory =
        category === "all" || event.category === category;

      return (
        matchesSearch &&
        matchesMonth &&
        matchesWeekday &&
        matchesCategory
      );
    });
  }, [eventItems, search, month, weekday, category]);

  const featuredEvent =
    filteredEvents.find((event) => event.featured) ??
    filteredEvents[0];

  const heroEvent =
    (eventItems ?? []).find((event) => event.featured) ??
    (eventItems ?? [])[0];

  const heroImage = heroEvent?.image || NUBI_IMAGES.soireeNeon6;

  const septemberEvents = filteredEvents
    .filter((event) => event.month === 9)
    .filter((event) => event.id !== featuredEvent?.id);

  const octoberEvents = filteredEvents
    .filter((event) => event.month === 10)
    .filter((event) => event.id !== featuredEvent?.id);

  const visibleSeptember = septemberEvents.slice(
    0,
    visibleCount
  );

  const visibleOctober = octoberEvents.slice(
    0,
    visibleCount
  );

  const hasActiveFilters =
    search !== "" ||
    month !== "all" ||
    weekday !== "all" ||
    category !== "all";

  const resetFilters = () => {
    setSearch("");
    setMonth("all");
    setWeekday("all");
    setCategory("all");
    setVisibleCount(3);
  };

  return (
    <main className="min-h-screen bg-noir text-ivoire">
      <PageHero
        image={heroImage}
        eyebrow={t.news.heroEyebrow}
        title={t.news.heroTitle}
        accent={t.news.heroAccent}
        lead={t.news.heroLead}
        cta={t.news.heroCta}
        ctaHref="/book"
        secondary={t.news.heroSecondary}
        secondaryHref="/carte"
        footer={
          <>
            <span>{t.news.heroFooterPeriod}</span>
            <span>{t.news.heroFooterCity}</span>
          </>
        }
      />

      <section className="border-b border-ivoire/10 bg-noir-profond">
        <div className="nubi-shell flex flex-col gap-3 py-6 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              strokeWidth={1.4}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-or"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(3);
              }}
              placeholder={t.news.searchPlaceholder}
              className="h-12 w-full border border-ivoire/15 bg-noir pl-11 pr-11 text-sm text-ivoire outline-none transition-colors placeholder:text-ivoire/30 focus:border-or"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-ivoire/50 transition-colors hover:text-lumiere"
              >
                <X size={15} strokeWidth={1.4} />
              </button>
            )}
          </div>

          <SelectField
            value={month}
            onChange={(value) => {
              setMonth(value);
              setVisibleCount(3);
            }}
            options={monthFilters}
          />

          <SelectField
            value={weekday}
            onChange={(value) => {
              setWeekday(value);
              setVisibleCount(3);
            }}
            options={weekdayFilters}
          />

          <SelectField
            value={category}
            onChange={(value) => {
              setCategory(value);
              setVisibleCount(3);
            }}
            options={categoryFilters}
          />
        </div>

        {hasActiveFilters && (
          <div className="nubi-shell flex items-center justify-between border-t border-ivoire/10 py-4">
            <p className="text-xs text-ivoire/50">
              {(filteredEvents.length > 1
                ? t.news.foundOther
                : t.news.foundOne
              ).replace("{n}", String(filteredEvents.length))}
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium uppercase tracking-[0.25em] text-ivoire underline underline-offset-4 transition-colors hover:text-lumiere"
            >
              {t.news.reset}
            </button>
          </div>
        )}
      </section>

      {!eventItems && !error && <EventsSkeleton />}

      {error && <EventsError message={error} />}

      {eventItems &&
        !error && (
          <>
            {featuredEvent && (
              <section className="nubi-shell border-b border-ivoire/10 py-20 md:py-28">
                <div className="mb-12">
                  <SectionHeading
                    eyebrow={t.news.featuredEyebrow}
                    title={t.news.featuredTitle}
                    accent={t.news.featuredAccent}
                  />
                </div>

                <FeaturedEvent event={featuredEvent} />
              </section>
            )}

            {!featuredEvent && (
              <section className="nubi-shell border-b border-ivoire/10 py-28 text-center md:py-36">
                <Eyebrow className="justify-center">{t.news.emptyEyebrow}</Eyebrow>

                <Display className="mt-6 text-[clamp(2.4rem,6vw,4.5rem)]">
                  {t.news.emptyLine1}
                  <br />
                  <span className="text-or">{t.news.emptyLine2}</span>
                </Display>

                <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-ivoire/50">
                  {t.news.emptyLead}
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-10 border border-ivoire/25 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em] text-ivoire transition-all duration-500 hover:border-or hover:bg-or hover:text-noir"
                >
                  {t.news.emptyReset}
                </button>
              </section>
            )}

            {septemberEvents.length > 0 && (
              <section className="nubi-shell border-b border-ivoire/10 py-20 md:py-28">
                <div className="mb-14 flex items-end justify-between gap-8">
                  <SectionHeading
                    eyebrow={t.news.septemberEyebrow}
                    title={t.news.septemberTitle}
                    accent={t.news.septemberAccent}
                  />

                  <span className="hidden text-[10px] uppercase tracking-[0.25em] text-ivoire/35 sm:block">
                    {(septemberEvents.length > 1
                      ? t.news.monthCountOther
                      : t.news.monthCountOne
                    ).replace("{n}", String(septemberEvents.length))}
                  </span>
                </div>

                <div className="grid gap-x-7 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
                  {visibleSeptember.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>

                {septemberEvents.length > visibleCount && (
                  <div className="mt-14 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((current) => current + 3)}
                      className="group flex items-center gap-4 border border-ivoire/25 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em] text-ivoire transition-all duration-500 hover:border-or hover:bg-or hover:text-noir"
                    >
                      {t.news.loadMore}

                      <ArrowRight
                        size={15}
                        strokeWidth={1.4}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </button>
                  </div>
                )}
              </section>
            )}

            {octoberEvents.length > 0 && (
              <section className="nubi-shell border-b border-ivoire/10 py-20 md:py-28">
                <div className="mb-14 flex items-end justify-between gap-8">
                  <SectionHeading
                    eyebrow={t.news.octoberEyebrow}
                    title={t.news.octoberTitle}
                    accent={t.news.octoberAccent}
                  />

                  <span className="hidden text-[10px] uppercase tracking-[0.25em] text-ivoire/35 sm:block">
                    {(octoberEvents.length > 1
                      ? t.news.monthCountOther
                      : t.news.monthCountOne
                    ).replace("{n}", String(octoberEvents.length))}
                  </span>
                </div>

                <div className="grid gap-x-7 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
                  {visibleOctober.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>

                {octoberEvents.length > visibleCount && (
                  <div className="mt-14 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((current) => current + 3)}
                      className="group flex items-center gap-4 border border-ivoire/25 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em] text-ivoire transition-all duration-500 hover:border-or hover:bg-or hover:text-noir"
                    >
                      {t.news.loadMore}

                      <ArrowRight
                        size={15}
                        strokeWidth={1.4}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </button>
                  </div>
                )}
              </section>
            )}
          </>
        )}

      <section className="nubi-shell border-b border-ivoire/10 py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.45fr_1fr]">
          <SectionHeading
            eyebrow={t.news.typesEyebrow}
            title={t.news.typesTitle}
            accent={t.news.typesAccent}
            lead={t.news.typesLead}
          />

          <div className="grid border-t border-ivoire/10">
            {universeTypes.map((item, index) => (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setCategory(item.value);
                  setVisibleCount(3);

                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="group relative flex items-center justify-between border-b border-ivoire/10 py-6 text-left transition-all duration-500 hover:px-4"
              >
                <div className="flex items-center gap-5">
                  <span className="text-[10px] tracking-[0.25em] text-or">
                    0{index + 1}
                  </span>

                  <Display className="text-3xl leading-none md:text-4xl">
                    {item.label}
                  </Display>
                </div>

                <ArrowUpRight
                  size={20}
                  strokeWidth={1.4}
                  className="text-or transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                />

                <div className="absolute bottom-0 left-0 h-px w-0 bg-or transition-all duration-500 group-hover:w-full" />
              </button>
            ))}
          </div>
        </div>
      </section>

      <ReserveBanner
        eyebrow={t.news.bannerEyebrow}
        title={t.news.bannerTitle}
        accent={t.news.bannerAccent}
        lead={t.news.bannerLead}
      />
    </main>
  );
}
