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
/*                              NUBI PALETTE                                  */
/* -------------------------------------------------------------------------- */

const charcoal = "#1C1B1A";
const black = "#11100F";
const offWhite = "#F5F3EE";
const green = "#17352B";
const deepGreen = "#0E2119";
const gold = "#D4A44B";
const yellow = "#F1C75B";
const stone = "#C9C3B8";
const muted = "#817B72";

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
        <div
          className="relative aspect-[4/3] overflow-hidden"
          style={{ backgroundColor: charcoal }}
        >
          <Image
            src={event.image}
            alt={event.title}
            fill
            className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.045]"
            sizes="(max-width: 768px) 100vw, 33vw"
          />

          {/* DARK EDGE */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10 opacity-70" />

          {/* CATEGORY */}
          <div className="absolute left-4 top-4">
            <div
              className="flex items-center gap-2 border px-3 py-2 text-[10px] font-medium uppercase tracking-[0.16em] backdrop-blur-sm"
              style={{
                borderColor: `${offWhite}50`,
                backgroundColor: `${charcoal}D9`,
                color: offWhite,
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: gold }}
              />
              {event.categoryLabel}
            </div>
          </div>

          {/* CORNER MARK */}
          <div
            className="absolute bottom-0 right-0 flex h-14 w-14 items-center justify-center border-l border-t transition-all duration-500 group-hover:bg-[#D4A44B]"
            style={{
              borderColor: `${offWhite}45`,
              backgroundColor: `${charcoal}E6`,
              color: offWhite,
            }}
          >
            <ArrowUpRight
              size={18}
              strokeWidth={1.4}
              className="transition-transform duration-500 group-hover:rotate-45"
            />
          </div>

          {/* GOLD LINE */}
          <div
            className="absolute bottom-0 left-0 h-[2px] w-0 transition-all duration-700 group-hover:w-full"
            style={{ backgroundColor: gold }}
          />
        </div>

        <div
          className="border-b py-5"
          style={{ borderColor: `${charcoal}25` }}
        >
          <div
            className="mb-3 flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.12em]"
            style={{ color: muted }}
          >
            <span>{event.date}</span>
            <span>{event.time}</span>
          </div>

          <h3
            className="text-[24px] font-medium leading-none tracking-[-0.04em]"
            style={{ color: charcoal }}
          >
            {titleParts.map((part, index) => (
              <span key={index}>
                {part}

                {index < titleParts.length - 1 && (
                  <span
                    className="font-revolve"
                    style={{ color: green }}
                  >
                    NUBI
                  </span>
                )}
              </span>
            ))}
          </h3>

          <p
            className="mt-3 max-w-md text-sm leading-6"
            style={{ color: "#706A61" }}
          >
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
      <article
        className="grid overflow-hidden border lg:grid-cols-[1.5fr_1fr]"
        style={{
          borderColor: `${charcoal}35`,
          backgroundColor: charcoal,
        }}
      >
        {/* IMAGE */}
        <div className="relative aspect-[4/3] min-h-[420px] overflow-hidden lg:aspect-auto">
          <Image
            src={event.image}
            alt={event.title}
            fill
            className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.025]"
            sizes="(max-width: 1024px) 100vw, 60vw"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/10" />

          <div
            className="absolute bottom-5 left-5 border px-4 py-3 backdrop-blur-md"
            style={{
              borderColor: `${offWhite}40`,
              backgroundColor: `${charcoal}DD`,
              color: offWhite,
            }}
          >
            <div className="flex items-center gap-3">
              <CalendarDays
                size={16}
                strokeWidth={1.4}
                style={{ color: gold }}
              />

              <div>
                <p
                  className="text-[10px] uppercase tracking-[0.12em]"
                  style={{ color: stone }}
                >
                  {event.weekday}
                </p>

                <p className="text-sm font-medium">
                  {event.date}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* CONTENT */}
        <div
          className="relative flex flex-col justify-between p-7 sm:p-9 lg:p-12"
          style={{ backgroundColor: charcoal }}
        >
          {/* subtle green atmosphere */}
          <div
            className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full opacity-30 blur-3xl"
            style={{ backgroundColor: green }}
          />

          <div className="relative">
            <div className="mb-10 flex items-center justify-between">
              <span
                className="text-[10px] font-medium uppercase tracking-[0.22em]"
                style={{ color: gold }}
              >
                À LA UNE
              </span>

              <span
                className="text-[10px] uppercase tracking-[0.12em]"
                style={{ color: stone }}
              >
                {event.categoryLabel}
              </span>
            </div>

            <h2
              className="max-w-xl text-5xl font-medium leading-[0.9] tracking-[-0.06em] sm:text-6xl"
              style={{ color: offWhite }}
            >
              {event.title.split("NUBI").map((part, index, parts) => (
                <span key={index}>
                  {part}

                  {index < parts.length - 1 && (
                    <span className="font-revolve">
                      NUBI
                    </span>
                  )}
                </span>
              ))}
            </h2>

            <p
              className="mt-7 max-w-md text-[15px] leading-7"
              style={{ color: "#C8C2B8" }}
            >
              {event.description.split("NUBI").map((part, index, parts) => (
                <span key={index}>
                  {part}

                  {index < parts.length - 1 && (
                    <span className="font-revolve">
                      NUBI
                    </span>
                  )}
                </span>
              ))}
            </p>
          </div>

          <div
            className="relative mt-12 flex items-center justify-between border-t pt-5"
            style={{ borderColor: `${offWhite}20` }}
          >
            <div>
              <p
                className="text-[10px] uppercase tracking-[0.14em]"
                style={{ color: muted }}
              >
                Horaires
              </p>

              <p
                className="mt-1 text-sm font-medium"
                style={{ color: offWhite }}
              >
                {event.time}
              </p>
            </div>

            <div
              className="flex h-12 w-12 items-center justify-center border transition-all duration-500 group-hover:bg-[#D4A44B] group-hover:text-[#1C1B1A]"
              style={{
                borderColor: `${gold}80`,
                color: gold,
              }}
            >
              <ArrowRight
                size={17}
                strokeWidth={1.4}
                className="transition-transform duration-500 group-hover:translate-x-1"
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
        className="h-12 w-full appearance-none border px-4 pr-10 text-sm outline-none transition-colors lg:min-w-[190px]"
        style={{
          borderColor: `${offWhite}25`,
          backgroundColor: "#252321",
          color: offWhite,
        }}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            style={{
              backgroundColor: charcoal,
              color: offWhite,
            }}
          >
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown
        size={16}
        strokeWidth={1.4}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
        style={{ color: gold }}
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
    <main
      className="min-h-screen"
      style={{
        backgroundColor: offWhite,
        color: charcoal,
      }}
    >
      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                               */}
      {/* ------------------------------------------------------------------ */}

      <section
        className="relative overflow-hidden border-b"
        style={{
          backgroundColor: charcoal,
          borderColor: `${gold}30`,
        }}
      >
        {/* WILD ATMOSPHERE */}
        <div
          className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full opacity-35 blur-3xl"
          style={{ backgroundColor: green }}
        />

        <div
          className="pointer-events-none absolute -bottom-56 left-[35%] h-[400px] w-[400px] rounded-full opacity-10 blur-3xl"
          style={{ backgroundColor: gold }}
        />

        {/* HAIRLINE */}
        <div
          className="absolute left-0 top-0 h-px w-1/3"
          style={{ backgroundColor: gold }}
        />

        <div className="relative mx-auto max-w-[1440px] px-5 py-24 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
          <div className="grid gap-14 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <div>
              <p
                className="mb-7 text-[10px] font-medium uppercase tracking-[0.24em]"
                style={{ color: gold }}
              >
                <span className="font-revolve">NUBI</span>{" "}
                / ÉVÉNEMENTS
              </p>

              <h1
                className="max-w-5xl text-6xl font-medium leading-[0.84] tracking-[-0.07em] sm:text-7xl lg:text-[112px]"
                style={{ color: offWhite }}
              >
                Les rendez-vous
                <br />
                <span className="font-revolve">
                  NUBI
                </span>
                <span style={{ color: gold }}>.</span>
              </h1>
            </div>

            <div className="max-w-md lg:pb-3">
              <div
                className="mb-5 h-px w-12"
                style={{ backgroundColor: gold }}
              />

              <p
                className="text-base leading-7 sm:text-lg"
                style={{ color: "#D0CBC1" }}
              >
                Retrouvez les soirées, tables, expériences et
                rendez-vous qui rythment la vie du{" "}
                <span className="font-revolve">
                  NUBI
                </span>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* FILTERS                                                            */}
      {/* ------------------------------------------------------------------ */}

      <section
        className="border-b"
        style={{
          backgroundColor: deepGreen,
          borderColor: `${offWhite}12`,
        }}
      >
        <div className="mx-auto max-w-[1440px] px-5 py-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-3 lg:flex-row">
            {/* SEARCH */}
            <div className="relative flex-1">
              <Search
                size={17}
                strokeWidth={1.4}
                className="absolute left-4 top-1/2 -translate-y-1/2"
                style={{ color: gold }}
              />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(3);
                }}
                placeholder="Rechercher un événement"
                className="h-12 w-full border pl-11 pr-11 text-sm outline-none transition-colors placeholder:text-[#969188] focus:border-[#D4A44B]"
                style={{
                  borderColor: `${offWhite}20`,
                  backgroundColor: `${charcoal}CC`,
                  color: offWhite,
                }}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors hover:text-[#F1C75B]"
                  style={{ color: stone }}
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
            <div
              className="mt-4 flex items-center justify-between border-t pt-4"
              style={{ borderColor: `${offWhite}15` }}
            >
              <p className="text-xs" style={{ color: stone }}>
                {filteredEvents.length} événement
                {filteredEvents.length > 1 ? "s" : ""} trouvé
                {filteredEvents.length > 1 ? "s" : ""}
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium uppercase tracking-[0.1em] underline underline-offset-4 transition-colors hover:text-[#F1C75B]"
                style={{ color: offWhite }}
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
          <section
            className="border-b py-20 sm:py-24 lg:py-28"
            style={{ borderColor: `${charcoal}20` }}
          >
            <div className="mb-9 flex items-end justify-between">
              <div>
                <p
                  className="text-[10px] font-medium tracking-[0.2em]"
                  style={{ color: gold }}
                >
                  01
                </p>

                <h2 className="mt-2 text-2xl font-medium tracking-[-0.04em]">
                  À la une
                </h2>
              </div>

              <span
                className="hidden text-[10px] uppercase tracking-[0.15em] sm:block"
                style={{ color: muted }}
              >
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
          <section
            className="border-b py-28 text-center sm:py-36"
            style={{ borderColor: `${charcoal}20` }}
          >
            <p
              className="text-[10px] tracking-[0.2em]"
              style={{ color: gold }}
            >
              AUCUN RÉSULTAT
            </p>

            <h2 className="mt-5 text-4xl font-medium tracking-[-0.05em]">
              Aucun événement trouvé.
            </h2>

            <p
              className="mx-auto mt-4 max-w-md text-sm leading-6"
              style={{ color: "#706A61" }}
            >
              Essayez de modifier vos filtres ou votre recherche
              pour découvrir d'autres événements.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-8 h-11 border px-6 text-xs font-medium uppercase tracking-[0.1em] transition-all duration-300 hover:bg-[#1C1B1A] hover:text-[#F5F3EE]"
              style={{
                borderColor: charcoal,
                color: charcoal,
              }}
            >
              Réinitialiser les filtres
            </button>
          </section>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* SEPTEMBER                                                        */}
        {/* ---------------------------------------------------------------- */}

        {septemberEvents.length > 0 && (
          <section
            className="border-b py-20 sm:py-24 lg:py-28"
            style={{ borderColor: `${charcoal}20` }}
          >
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p
                  className="text-[10px] font-medium tracking-[0.2em]"
                  style={{ color: gold }}
                >
                  02
                </p>

                <h2 className="mt-2 text-3xl font-medium tracking-[-0.05em] sm:text-4xl">
                  Septembre 2026
                </h2>
              </div>

              <span
                className="text-[10px] uppercase tracking-[0.12em]"
                style={{ color: muted }}
              >
                {septemberEvents.length} événement
                {septemberEvents.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="grid gap-x-7 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {visibleSeptember.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                />
              ))}
            </div>

            {septemberEvents.length > visibleCount && (
              <div className="mt-14 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount(
                      (current) => current + 3
                    )
                  }
                  className="group flex h-12 items-center gap-3 border px-7 text-[10px] font-medium uppercase tracking-[0.14em] transition-all duration-300 hover:bg-[#1C1B1A] hover:text-[#F5F3EE]"
                  style={{
                    borderColor: charcoal,
                    color: charcoal,
                  }}
                >
                  Voir plus d'événements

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

        {/* ---------------------------------------------------------------- */}
        {/* OCTOBER                                                          */}
        {/* ---------------------------------------------------------------- */}

        {octoberEvents.length > 0 && (
          <section
            className="border-b py-20 sm:py-24 lg:py-28"
            style={{ borderColor: `${charcoal}20` }}
          >
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p
                  className="text-[10px] font-medium tracking-[0.2em]"
                  style={{ color: gold }}
                >
                  03
                </p>

                <h2 className="mt-2 text-3xl font-medium tracking-[-0.05em] sm:text-4xl">
                  Octobre 2026
                </h2>
              </div>

              <span
                className="text-[10px] uppercase tracking-[0.12em]"
                style={{ color: muted }}
              >
                {octoberEvents.length} événement
                {octoberEvents.length > 1 ? "s" : ""}
              </span>
            </div>

            <div className="grid gap-x-7 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {visibleOctober.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                />
              ))}
            </div>

            {octoberEvents.length > visibleCount && (
              <div className="mt-14 flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleCount(
                      (current) => current + 3
                    )
                  }
                  className="group flex h-12 items-center gap-3 border px-7 text-[10px] font-medium uppercase tracking-[0.14em] transition-all duration-300 hover:bg-[#1C1B1A] hover:text-[#F5F3EE]"
                  style={{
                    borderColor: charcoal,
                    color: charcoal,
                  }}
                >
                  Voir plus d'événements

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

        {/* ---------------------------------------------------------------- */}
        {/* EVENT TYPES                                                       */}
        {/* ---------------------------------------------------------------- */}

        <section
          className="border-b py-20 sm:py-24 lg:py-28"
          style={{ borderColor: `${charcoal}20` }}
        >
          <div className="grid gap-12 lg:grid-cols-[0.4fr_1fr]">
            <div>
              <p
                className="text-[10px] font-medium tracking-[0.2em]"
                style={{ color: gold }}
              >
                04
              </p>

              <h2 className="mt-2 text-3xl font-medium tracking-[-0.05em] sm:text-4xl">
                Types d'événements
              </h2>

              <p
                className="mt-5 max-w-xs text-sm leading-6"
                style={{ color: "#706A61" }}
              >
                Des expériences pensées autour de la table,
                de la musique, du mouvement et de la nuit.
              </p>
            </div>

            <div
              className="grid border-t"
              style={{ borderColor: `${charcoal}30` }}
            >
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
              ].map((item, index) => (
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
                  className="group relative flex items-center justify-between border-b py-6 text-left transition-all duration-500 hover:px-4"
                  style={{
                    borderColor: `${charcoal}22`,
                  }}
                >
                  <div className="flex items-center gap-5">
                    <span
                      className="text-[10px] tracking-[0.15em]"
                      style={{ color: gold }}
                    >
                      0{index + 1}
                    </span>

                    <span className="text-2xl font-medium tracking-[-0.04em]">
                      {item.label}
                    </span>
                  </div>

                  <ArrowUpRight
                    size={20}
                    strokeWidth={1.4}
                    className="transition-all duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
                    style={{ color: gold }}
                  />

                  <div
                    className="absolute bottom-0 left-0 h-px w-0 transition-all duration-500 group-hover:w-full"
                    style={{ backgroundColor: gold }}
                  />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* CTA                                                              */}
        {/* ---------------------------------------------------------------- */}

        <section className="py-24 sm:py-28 lg:py-36">
          <div
            className="relative min-h-[480px] overflow-hidden border"
            style={{
              borderColor: `${gold}40`,
              backgroundColor: charcoal,
            }}
          >
            {/* WILD GREEN FIELD */}
            <div
              className="absolute -right-32 -top-40 h-[500px] w-[500px] rounded-full opacity-40 blur-3xl"
              style={{ backgroundColor: green }}
            />

            <div
              className="absolute -bottom-48 -left-32 h-[480px] w-[480px] rounded-full opacity-20 blur-3xl"
              style={{ backgroundColor: deepGreen }}
            />

            {/* GOLD HAIRLINE */}
            <div
              className="absolute left-0 top-0 h-[2px] w-1/3"
              style={{ backgroundColor: gold }}
            />

            <div className="relative flex min-h-[480px] flex-col items-center justify-center px-6 py-20 text-center sm:px-10">
              <p
                className="text-[10px] font-medium uppercase tracking-[0.24em]"
                style={{ color: gold }}
              >
                <span className="font-revolve">
                  NUBI
                </span>
              </p>

              <h2
                className="mx-auto mt-5 max-w-4xl text-5xl font-medium leading-[0.88] tracking-[-0.065em] sm:text-6xl lg:text-7xl"
                style={{ color: offWhite }}
              >
                Votre prochaine
                <br />
                <span className="font-revolve">
                  expérience
                </span>{" "}
                commence ici.
              </h2>

              <p
                className="mx-auto mt-7 max-w-lg text-sm leading-6"
                style={{ color: "#CBC5BB" }}
              >
                Réservez votre table et profitez pleinement
                de votre prochaine soirée au{" "}
                <span className="font-revolve">
                  NUBI
                </span>
                .
              </p>

              <div className="mt-10">
                <Link
                  href="/reservation"
                  className="group inline-flex h-13 items-center gap-4 border px-8 text-[10px] font-medium uppercase tracking-[0.15em] transition-all duration-500 hover:bg-[#D4A44B]"
                  style={{
                    borderColor: gold,
                    backgroundColor: offWhite,
                    color: charcoal,
                  }}
                >
                  Réserver une table

                  <ArrowRight
                    size={15}
                    strokeWidth={1.4}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              </div>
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