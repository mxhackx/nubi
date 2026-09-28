"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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
import {
  Display,
  Eyebrow,
  PageHero,
  ReserveBanner,
  SectionHeading,
} from "../components/nubi-ui";

/* -------------------------------------------------------------------------- */
/*                              EVENTS DATA                                   */
/* -------------------------------------------------------------------------- */

type EventCategory =
  | "sunset"
  | "live"
  | "dining"
  | "private"
  | "special";

type EventItem = {
  id: number;
  slug: string;
  title: string;
  date: string;
  day: number;
  month: number;
  monthLabel: string;
  weekday: string;
  time: string;
  category: EventCategory;
  categoryLabel: string;
  description: string;
  image: string;
  featured?: boolean;
};

const events: EventItem[] = [
  {
    id: 1,
    slug: "nubi-sunset",
    title: "NUBI Sunset",
    date: "19 SEPTEMBRE 2026",
    day: 19,
    month: 9,
    monthLabel: "Septembre",
    weekday: "Samedi",
    time: "18:00 — 23:00",
    category: "sunset",
    categoryLabel: "Sunset",
    description:
      "Une fin de journée entre cuisine, musique et lumière dorée au NUBI.",
    image: NUBI_IMAGES.soireeTerrasseBar,
    featured: true,
  },
  {
    id: 2,
    slug: "nubi-live",
    title: "NUBI Live",
    date: "20 SEPTEMBRE 2026",
    day: 20,
    month: 9,
    monthLabel: "Septembre",
    weekday: "Dimanche",
    time: "19:00 — 00:00",
    category: "live",
    categoryLabel: "Live",
    description:
      "Une soirée live autour de la musique, des cocktails et de la cuisine NUBI.",
    image: NUBI_IMAGES.soireeBarHote,
  },
  {
    id: 3,
    slug: "sunday-table",
    title: "Sunday Table",
    date: "27 SEPTEMBRE 2026",
    day: 27,
    month: 9,
    monthLabel: "Septembre",
    weekday: "Dimanche",
    time: "12:00 — 18:00",
    category: "dining",
    categoryLabel: "Dining",
    description:
      "Une grande table du dimanche pensée autour du partage et de la gastronomie.",
    image: NUBI_IMAGES.evenementGrandeTable,
  },
  {
    id: 4,
    slug: "nubi-afterwork",
    title: "NUBI Afterwork",
    date: "2 OCTOBRE 2026",
    day: 2,
    month: 10,
    monthLabel: "Octobre",
    weekday: "Vendredi",
    time: "18:00 — 23:00",
    category: "live",
    categoryLabel: "Live",
    description:
      "Le rendez-vous du vendredi pour commencer le week-end autour d'un verre.",
    image: NUBI_IMAGES.soireeNeon2,
  },
  {
    id: 5,
    slug: "nubi-dinner",
    title: "NUBI Dinner",
    date: "3 OCTOBRE 2026",
    day: 3,
    month: 10,
    monthLabel: "Octobre",
    weekday: "Samedi",
    time: "19:00 — 00:00",
    category: "dining",
    categoryLabel: "Dining",
    description:
      "Une soirée dédiée à la table, aux assiettes et aux rencontres.",
    image: NUBI_IMAGES.soireeBarHote2,
  },
  {
    id: 6,
    slug: "nubi-sunset-octobre",
    title: "NUBI Sunset",
    date: "9 OCTOBRE 2026",
    day: 9,
    month: 10,
    monthLabel: "Octobre",
    weekday: "Vendredi",
    time: "18:00 — 23:00",
    category: "sunset",
    categoryLabel: "Sunset",
    description:
      "Le coucher de soleil, une sélection musicale et l'atmosphère NUBI.",
    image: NUBI_IMAGES.soireeCocktailTerrasse,
  },
  {
    id: 7,
    slug: "nubi-private",
    title: "NUBI Private",
    date: "10 OCTOBRE 2026",
    day: 10,
    month: 10,
    monthLabel: "Octobre",
    weekday: "Samedi",
    time: "19:00 — 01:00",
    category: "private",
    categoryLabel: "Private",
    description:
      "Une expérience privée dans un cadre pensé pour les grandes occasions.",
    image: NUBI_IMAGES.preOuvertureTapisRouge,
  },
  {
    id: 8,
    slug: "nubi-special",
    title: "NUBI Special",
    date: "17 OCTOBRE 2026",
    day: 17,
    month: 10,
    monthLabel: "Octobre",
    weekday: "Samedi",
    time: "19:00 — 00:00",
    category: "special",
    categoryLabel: "Special",
    description:
      "Une édition spéciale imaginée autour d'une programmation exceptionnelle.",
    image: NUBI_IMAGES.soireeNeon4,
  },
];

/* -------------------------------------------------------------------------- */
/*                                CATEGORIES                                  */
/* -------------------------------------------------------------------------- */

const categoryFilters = [
  { value: "all", label: "Toutes les catégories" },
  { value: "sunset", label: "Sunset" },
  { value: "live", label: "Live" },
  { value: "dining", label: "Dining" },
  { value: "private", label: "Private" },
  { value: "special", label: "Special" },
];

const monthFilters = [
  { value: "all", label: "Tous les mois" },
  { value: "9", label: "Septembre 2026" },
  { value: "10", label: "Octobre 2026" },
];

const weekdayFilters = [
  { value: "all", label: "Tous les jours" },
  { value: "Lundi", label: "Lundi" },
  { value: "Mardi", label: "Mardi" },
  { value: "Mercredi", label: "Mercredi" },
  { value: "Jeudi", label: "Jeudi" },
  { value: "Vendredi", label: "Vendredi" },
  { value: "Samedi", label: "Samedi" },
  { value: "Dimanche", label: "Dimanche" },
];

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
              <Eyebrow>À la une</Eyebrow>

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
                Horaires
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
/*                              EVENTS PAGE                                   */
/* -------------------------------------------------------------------------- */

export default function EventsPage() {
  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("all");
  const [weekday, setWeekday] = useState("all");
  const [category, setCategory] = useState("all");

  const [visibleCount, setVisibleCount] = useState(3);

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return events.filter((event) => {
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
  }, [search, month, weekday, category]);

  const featuredEvent =
    filteredEvents.find((event) => event.featured) ??
    filteredEvents[0];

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
        image={NUBI_IMAGES.soireeNeon5}
        eyebrow="NUBI · Événements"
        title="Les rendez-vous"
        accent="NUBI."
        lead="Retrouvez les soirées, tables, expériences et rendez-vous qui rythment la vie du NUBI."
        cta="Réserver une table"
        ctaHref="/book"
        footer={
          <>
            <span>Septembre — Octobre 2026</span>
            <span>Togbin · Cotonou</span>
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
              placeholder="Rechercher un événement"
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
              {filteredEvents.length} événement
              {filteredEvents.length > 1 ? "s" : ""} trouvé
              {filteredEvents.length > 1 ? "s" : ""}
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium uppercase tracking-[0.25em] text-ivoire underline underline-offset-4 transition-colors hover:text-lumiere"
            >
              Réinitialiser
            </button>
          </div>
        )}
      </section>

      {featuredEvent && (
        <section className="nubi-shell border-b border-ivoire/10 py-20 md:py-28">
          <div className="mb-12">
            <SectionHeading
              eyebrow="01 / Sélection"
              title="À la une"
              accent="."
            />
          </div>

          <FeaturedEvent event={featuredEvent} />
        </section>
      )}

      {!featuredEvent && (
        <section className="nubi-shell border-b border-ivoire/10 py-28 text-center md:py-36">
          <Eyebrow className="justify-center">Aucun résultat</Eyebrow>

          <Display className="mt-6 text-[clamp(2.4rem,6vw,4.5rem)]">
            Aucun événement
            <br />
            <span className="text-or">trouvé.</span>
          </Display>

          <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-ivoire/50">
            Essayez de modifier vos filtres ou votre recherche
            pour découvrir d&apos;autres événements.
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="mt-10 border border-ivoire/25 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em] text-ivoire transition-all duration-500 hover:border-or hover:bg-or hover:text-noir"
          >
            Réinitialiser les filtres
          </button>
        </section>
      )}

      {septemberEvents.length > 0 && (
        <section className="nubi-shell border-b border-ivoire/10 py-20 md:py-28">
          <div className="mb-14 flex items-end justify-between gap-8">
            <SectionHeading eyebrow="02 / Calendar" title="Septembre" accent="2026." />

            <span className="hidden text-[10px] uppercase tracking-[0.25em] text-ivoire/35 sm:block">
              {septemberEvents.length} événement
              {septemberEvents.length > 1 ? "s" : ""}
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
                Voir plus d&apos;événements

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
            <SectionHeading eyebrow="03 / Calendar" title="Octobre" accent="2026." />

            <span className="hidden text-[10px] uppercase tracking-[0.25em] text-ivoire/35 sm:block">
              {octoberEvents.length} événement
              {octoberEvents.length > 1 ? "s" : ""}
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
                Voir plus d&apos;événements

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

      <section className="nubi-shell border-b border-ivoire/10 py-20 md:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.45fr_1fr]">
          <SectionHeading
            eyebrow="04 / Univers"
            title="Types"
            accent="d'événements."
            lead="Des expériences pensées autour de la table, de la musique, du mouvement et de la nuit."
          />

          <div className="grid border-t border-ivoire/10">
            {[
              { label: "Dining", value: "dining" },
              { label: "Live", value: "live" },
              { label: "Sunset", value: "sunset" },
              { label: "Private", value: "private" },
              { label: "Special", value: "special" },
            ].map((item, index) => (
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
        eyebrow="NUBI · Événements"
        title="Votre prochaine"
        accent="expérience."
        lead="Réservez votre table et profitez pleinement de votre prochaine soirée au NUBI."
      />
    </main>
  );
}
