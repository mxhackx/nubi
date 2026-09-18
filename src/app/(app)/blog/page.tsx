"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Search,
  X,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*                                   DATA                                     */
/* -------------------------------------------------------------------------- */

type EventCategory =
  | "sunset"
  | "live"
  | "dining"
  | "private"
  | "special";

type EventItem = {
  id: number;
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
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=85",
    featured: true,
  },
  {
    id: 2,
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
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: 3,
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
    image:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: 4,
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
    image:
      "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: 5,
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
    image:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: 6,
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
    image:
      "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: 7,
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
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: 8,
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
    image:
      "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=85",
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
  const titleParts = event.title.split("NUBI");

  return (
    <Link
      href={`/events/${event.id}`}
      className="group block"
    >
      <article>
        <div className="relative aspect-[4/3] overflow-hidden bg-[#eeeeea]">
          <Image
            src={event.image}
            alt={event.title}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, 33vw"
          />

          <div className="absolute left-4 top-4">
            <div className="flex items-center gap-2 bg-white px-3 py-2 text-[11px] font-medium text-[#111]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#111]" />
              {event.categoryLabel}
            </div>
          </div>

          <div className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center bg-white text-[#111] transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRight size={17} strokeWidth={1.7} />
          </div>
        </div>

        <div className="border-b border-[#111]/15 py-5">
          <div className="mb-3 flex items-center justify-between gap-4 text-[11px] text-[#666]">
            <span>{event.date}</span>
            <span>{event.time}</span>
          </div>

          <h3 className="text-[22px] font-semibold tracking-[-0.035em] text-[#111]">
            {titleParts.map((part, index) => (
              <span key={index}>
                {part}
                {index < titleParts.length - 1 && (
                  <span className="font-revolve">NUBI</span>
                )}
              </span>
            ))}
          </h3>

          <p className="mt-2 max-w-md text-sm leading-6 text-[#666]">
            {event.description.split("NUBI").map((part, index, parts) => (
              <span key={index}>
                {part}
                {index < parts.length - 1 && (
                  <span className="font-revolve">NUBI</span>
                )}
              </span>
            ))}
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
    <Link
      href={`/events/${event.id}`}
      className="group block"
    >
      <article className="grid overflow-hidden border border-[#111]/15 bg-white lg:grid-cols-[1.45fr_1fr]">
        <div className="relative aspect-[4/3] min-h-[420px] overflow-hidden lg:aspect-auto">
          <Image
            src={event.image}
            alt={event.title}
            fill
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
            sizes="(max-width: 1024px) 100vw, 60vw"
          />

          <div className="absolute bottom-5 left-5 bg-white px-4 py-3">
            <div className="flex items-center gap-3">
              <CalendarDays size={16} strokeWidth={1.5} />

              <div>
                <p className="text-[11px] text-[#777]">
                  {event.weekday}
                </p>

                <p className="text-sm font-medium">
                  {event.date}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between p-7 sm:p-9 lg:p-12">
          <div>
            <div className="mb-10 flex items-center justify-between">
              <span className="text-[11px] font-medium text-[#555]">
                À LA UNE
              </span>

              <span className="text-[11px] text-[#777]">
                {event.categoryLabel}
              </span>
            </div>

            <h2 className="max-w-xl text-4xl font-semibold leading-[0.98] tracking-[-0.055em] text-[#111] sm:text-5xl">
              {event.title.split("NUBI").map((part, index, parts) => (
                <span key={index}>
                  {part}
                  {index < parts.length - 1 && (
                    <span className="font-revolve">NUBI</span>
                  )}
                </span>
              ))}
            </h2>

            <p className="mt-7 max-w-md text-[15px] leading-7 text-[#666]">
              {event.description.split("NUBI").map((part, index, parts) => (
                <span key={index}>
                  {part}
                  {index < parts.length - 1 && (
                    <span className="font-revolve">NUBI</span>
                  )}
                </span>
              ))}
            </p>
          </div>

          <div className="mt-12 flex items-center justify-between border-t border-[#111]/15 pt-5">
            <div>
              <p className="text-xs text-[#777]">Horaires</p>
              <p className="mt-1 text-sm font-medium text-[#111]">
                {event.time}
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center border border-[#111] transition-all duration-300 group-hover:bg-[#111] group-hover:text-white">
              <ArrowRight
                size={17}
                strokeWidth={1.5}
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </div>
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
        className="h-12 w-full appearance-none border border-[#111]/15 bg-white px-4 pr-10 text-sm text-[#111] outline-none transition-colors hover:border-[#111]/40 focus:border-[#111] lg:min-w-[190px]"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown
        size={16}
        strokeWidth={1.5}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#555]"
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
    <main className="min-h-screen bg-white text-[#111]">
      {/* ------------------------------------------------------------------ */}
      {/* HEADER                                                             */}
      {/* ------------------------------------------------------------------ */}

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                               */}
      {/* ------------------------------------------------------------------ */}

      <section className="border-b border-[#111]/10">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <div>
              <p className="mb-6 text-xs font-medium text-[#777]">
                <span className="font-revolve">NUBI</span> / ÉVÉNEMENTS
              </p>

              <h1 className="max-w-4xl text-6xl font-semibold leading-[0.92] tracking-[-0.065em] sm:text-7xl lg:text-[100px]">
                Les rendez-vous
                <br />
                <span className="font-revolve">NUBI</span>.
              </h1>
            </div>

            <div className="max-w-md lg:pb-2">
              <p className="text-base leading-7 text-[#666] sm:text-lg">
                Retrouvez les soirées, tables, expériences et
                rendez-vous qui rythment la vie du{" "}
                <span className="font-revolve">NUBI</span>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* FILTERS                                                            */}
      {/* ------------------------------------------------------------------ */}

      <section className="border-b border-[#111]/10 bg-[#f7f7f4]">
        <div className="mx-auto max-w-[1440px] px-5 py-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-3 lg:flex-row">
            {/* SEARCH */}
            <div className="relative flex-1">
              <Search
                size={17}
                strokeWidth={1.5}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#666]"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(3);
                }}
                placeholder="Rechercher un événement"
                className="h-12 w-full border border-[#111]/15 bg-white pl-11 pr-11 text-sm outline-none placeholder:text-[#888] transition-colors focus:border-[#111]"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#555] hover:text-[#111]"
                >
                  <X size={15} strokeWidth={1.5} />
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
            <div className="mt-4 flex items-center justify-between border-t border-[#111]/10 pt-4">
              <p className="text-xs text-[#666]">
                {filteredEvents.length} événement
                {filteredEvents.length > 1 ? "s" : ""} trouvé
                {filteredEvents.length > 1 ? "s" : ""}
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium underline underline-offset-4"
              >
                Réinitialiser
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* CONTENT                                                            */}
      {/* ------------------------------------------------------------------ */}

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* ---------------------------------------------------------------- */}
        {/* FEATURED                                                         */}
        {/* ---------------------------------------------------------------- */}

        {featuredEvent && (
          <section className="border-b border-[#111]/10 py-16 sm:py-20 lg:py-24">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="text-xs font-medium text-[#777]">
                  01
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
                  À la une
                </h2>
              </div>

              <span className="hidden text-xs text-[#777] sm:block">
                Événement sélectionné
              </span>
            </div>

            <FeaturedEvent event={featuredEvent} />
          </section>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* NO RESULTS                                                       */}
        {/* ---------------------------------------------------------------- */}

        {!featuredEvent && (
          <section className="border-b border-[#111]/10 py-24 text-center sm:py-32">
            <p className="text-xs text-[#777]">
              AUCUN RÉSULTAT
            </p>

            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.05em]">
              Aucun événement trouvé.
            </h2>

            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-[#666]">
              Essayez de modifier vos filtres ou votre recherche
              pour découvrir d'autres événements.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-8 h-11 border border-[#111] px-6 text-xs font-medium transition-colors hover:bg-[#111] hover:text-white"
            >
              Réinitialiser les filtres
            </button>
          </section>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* SEPTEMBER                                                        */}
        {/* ---------------------------------------------------------------- */}

        {septemberEvents.length > 0 && (
          <section className="border-b border-[#111]/10 py-16 sm:py-20 lg:py-24">
            <div className="mb-9 flex items-end justify-between">
              <div>
                <p className="text-xs font-medium text-[#777]">
                  02
                </p>

                <h2 className="mt-2 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
                  Septembre 2026
                </h2>
              </div>

              <span className="text-xs text-[#777]">
                {septemberEvents.length} événement
                {septemberEvents.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {visibleSeptember.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                />
              ))}
            </div>

            {septemberEvents.length > visibleCount && (
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((current) => current + 3)
                  }
                  className="flex h-12 items-center gap-3 border border-[#111] px-7 text-xs font-medium transition-colors hover:bg-[#111] hover:text-white"
                >
                  Voir plus d'événements
                  <ArrowRight
                    size={15}
                    strokeWidth={1.5}
                  />
                </button>
              </div>
            )}
          </section>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* OCTOBER                                                          */}
        {/* ---------------------------------------------------------------- */}

        {octoberEvents.length > 0 && (
          <section className="border-b border-[#111]/10 py-16 sm:py-20 lg:py-24">
            <div className="mb-9 flex items-end justify-between">
              <div>
                <p className="text-xs font-medium text-[#777]">
                  03
                </p>

                <h2 className="mt-2 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
                  Octobre 2026
                </h2>
              </div>

              <span className="text-xs text-[#777]">
                {octoberEvents.length} événement
                {octoberEvents.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {visibleOctober.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                />
              ))}
            </div>

            {octoberEvents.length > visibleCount && (
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount((current) => current + 3)
                  }
                  className="flex h-12 items-center gap-3 border border-[#111] px-7 text-xs font-medium transition-colors hover:bg-[#111] hover:text-white"
                >
                  Voir plus d'événements
                  <ArrowRight
                    size={15}
                    strokeWidth={1.5}
                  />
                </button>
              </div>
            )}
          </section>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* EVENT TYPES                                                       */}
        {/* ---------------------------------------------------------------- */}

        <section className="border-b border-[#111]/10 py-16 sm:py-20 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.4fr_1fr]">
            <div>
              <p className="text-xs font-medium text-[#777]">
                04
              </p>

              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.05em] sm:text-4xl">
                Types d'événements
              </h2>
            </div>

            <div className="grid border-t border-[#111]/15">
              {[
                {
                  label: "Dining",
                  value: "dining",
                },
                {
                  label: "Live",
                  value: "live",
                },
                {
                  label: "Sunset",
                  value: "sunset",
                },
                {
                  label: "Private",
                  value: "private",
                },
                {
                  label: "Special",
                  value: "special",
                },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    setCategory(item.value);
                    setVisibleCount(3);
                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  className="group flex items-center justify-between border-b border-[#111]/15 py-5 text-left transition-colors hover:px-3"
                >
                  <span className="text-xl font-medium tracking-[-0.03em]">
                    {item.label}
                  </span>

                  <ArrowUpRight
                    size={19}
                    strokeWidth={1.5}
                    className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* CTA                                                              */}
        {/* ---------------------------------------------------------------- */}

        <section className="py-20 sm:py-24 lg:py-32">
          <div className="border border-[#111]/15 bg-[#f7f7f4] px-6 py-14 text-center sm:px-10 sm:py-20">
            <p className="text-xs font-medium text-[#777]">
              <span className="font-revolve">NUBI</span>
            </p>

            <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-5xl lg:text-6xl">
              Votre prochaine expérience commence ici.
            </h2>

            <p className="mx-auto mt-6 max-w-lg text-sm leading-6 text-[#666]">
              Réservez votre table et profitez pleinement de votre
              prochaine soirée au{" "}
              <span className="font-revolve">NUBI</span>.
            </p>

            <div className="mt-9">
              <Link
                href="/reservation"
                className="inline-flex h-12 items-center gap-3 bg-[#111] px-7 text-xs font-medium text-white transition-colors hover:bg-[#2a2a2a]"
              >
                Réserver une table
                <ArrowRight
                  size={15}
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* FOOTER                                                             */}
      {/* ------------------------------------------------------------------ */}
    </main>
  );
}
