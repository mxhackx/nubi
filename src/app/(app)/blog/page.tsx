"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  fetchNews,
  type ApiNews,
  type SpaceType,
} from "@/lib/nubi/api";
import { surInscription } from "@/lib/nubi/inscriptions";
import {
  Cta,
  Display,
  Eyebrow,
  SectionHeading,
} from "../components/nubi-ui";

import { Photo } from "@/components/photo";
/*                              EVENTS DATA                                   */
/*                                                                            */

/* graphique que la mise en page.                                              */

const TIME_ZONE = "Africa/Porto-Novo";

const fullDateFormat = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dayFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  day: "numeric",
});

const monthNumberFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  month: "numeric",
});

const monthFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  month: "long",
});

const yearFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  year: "numeric",
});

const weekdayFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  weekday: "long",
});

const timeFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

type EventItem = {
  id: string;
  slug: string;
  title: string;
  date: string;
  day: string;
  month: number;
  year: number;
  monthLabel: string;
  weekday: string;
  time: string;
  category: string;
  categoryLabel: string;
  place: SpaceType | "";
  placeLabel: string;
  description: string;
  image: string;
  featured: boolean;

  passed: boolean;
  startsAt: number;
  canRegister: boolean;
};

const PLACE_LABELS: Record<SpaceType, string> = {
  TERRASSE: "Les Terrasses",
  RESTAURANT: "Restaurant gastronomique",
  BOITE: "Boîte de nuit",
};

function toEventItem(news: ApiNews): EventItem {
  const datedAt = news.eventStartAt ?? news.publishedAt;
  const date = datedAt ? new Date(datedAt) : null;
  const startsAt = news.eventStartAt ? new Date(news.eventStartAt) : null;
  const endsAt = news.eventEndAt ? new Date(news.eventEndAt) : null;

  const category = news.category ?? "";

  const finale = endsAt ?? startsAt;

  return {
    id: news.id,
    slug: news.slug,
    title: news.title,
    date: date ? fullDateFormat.format(date).toUpperCase() : "",
    day: date ? dayFormatter.format(date) : "",
    month: date ? Number(monthNumberFormatter.format(date)) : 0,
    year: date ? Number(yearFormatter.format(date)) : 0,
    monthLabel: date ? capitalize(monthFormatter.format(date)) : "",
    weekday: date ? capitalize(weekdayFormatter.format(date)) : "",
    time: startsAt
      ? endsAt
        ? `${timeFormatter.format(startsAt)} — ${timeFormatter.format(endsAt)}`
        : timeFormatter.format(startsAt)
      : "",
    category: category.toLowerCase(),
    categoryLabel: category,
    place: news.space?.type ?? "",
    placeLabel: news.space?.type ? PLACE_LABELS[news.space.type] : "",
    description: news.excerpt ?? "",
    image: news.image?.url ?? "",
    featured: news.featured,
    passed: finale ? finale.getTime() < Date.now() : false,
    startsAt: startsAt ? startsAt.getTime() : date ? date.getTime() : 0,
    canRegister: surInscription(news),
  };
}

/*                                                                            */

/*                                                                            */
/* La page se lit comme un journal papier :                                   */

/*     sa lumière.                                                            */
/*                                                                            */

/*                         LES UNES, DANS LE FRONTON                          */
/*                                                                            */

/*                                                                            */

/* les suivantes sont les prochains soirs.                                    */

function UnesDuFronton({ events }: { events: EventItem[] }) {
  const event = events[0];

  return (
    <section
      aria-label="À la une"
      data-nubi-chrome="fronton"
      className="nubi-fronton-blanc nubi-nuit relative flex min-h-dvh flex-col overflow-hidden bg-brun-noir text-creme"
    >
      <h1 className="sr-only">Les rendez-vous du NUBI</h1>

      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {event.image ? (
          <Photo
            src={event.image}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-cover object-[50%_38%]"
            fill
            sizes="100vw"
            priority
          />
        ) : null}

        <div className="absolute inset-0 bg-gradient-to-r from-brun-noir/40 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-brun-noir/30 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center px-3 pb-16 pt-[140px] md:px-12 md:pb-20 md:pt-[160px]">
        <div className="max-w-[760px]">
          <Eyebrow tone="ivoire">
            {["À la une", event.categoryLabel, event.placeLabel].filter(Boolean).join(" · ")}
          </Eyebrow>

          <div className="mt-6 flex items-end gap-4 md:gap-6">
            <span className="font-revolve leading-[0.8] text-creme" style={{ fontSize: "clamp(4rem, 9vw, 8.5rem)" }}>
              {event.day}
            </span>
            <span className="flex flex-col gap-1 pb-1 text-[10px] uppercase leading-tight tracking-[0.22em] text-sable-pale/75 md:text-[11px]">
              <span>{event.monthLabel}</span>
              <span>{[event.weekday, event.time].filter(Boolean).join(" · ")}</span>
            </span>
          </div>

          <h2 className="mt-5 max-w-2xl font-revolve uppercase tracking-[0.04em] text-creme">
            <span className="block text-[calc(var(--nubi-plainte)+3px)] leading-[1.02]">{event.title}</span>
          </h2>

          {event.description ? (
            <p className="mt-5 max-w-lg text-[15px] leading-7 text-sable-pale/80 md:text-base">{event.description}</p>
          ) : null}

          <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <Cta href={`/events/${event.slug}`} variant="pleine" size="lg" className="whitespace-nowrap">
              Voir l&apos;événement
            </Cta>
            {event.canRegister ? (
              <Cta href={`/events/inscription?soiree=${event.slug}`} variant="outline" size="lg" className="whitespace-nowrap">
                S&apos;inscrire
              </Cta>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function BandeSombre() {
  return <div data-nubi-chrome="fronton" aria-hidden="true" className="nubi-nuit h-[120px] bg-noir" />;
}

/*                              L'ARTICLE DU FIL                              */
/*                                                                            */

/*                                                                            */

/* titre garde sa largeur de lecture.                                        */

function CarteEvenement({ event }: { event: EventItem }) {
  return (
    <li>
      <Link
        href={`/events/${event.slug}`}
        className="group relative block aspect-[4/5] overflow-hidden bg-brun-noir text-white"
        style={{ borderRadius: 2 }}
      >
        {event.image ? (
          <Photo
            src={event.image}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        ) : null}
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/45 to-transparent" />

        <span className="absolute left-4 top-4 flex flex-col items-center bg-sable px-3.5 py-2.5 text-violet-nuit">
          <span className="font-revolve text-3xl leading-none">{event.day}</span>
          <span className="mt-1 text-[13px] uppercase tracking-[0.2em]">{event.monthLabel.slice(0, 3)}</span>
        </span>

        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
          <span className="min-w-0">
            <span className="block text-[13px] uppercase tracking-[0.18em] [text-shadow:0_1px_10px_rgb(0_0_0/0.7)]">
              {[event.weekday, event.time.split(" — ")[0]].filter(Boolean).join(" · ")}
            </span>
            <span className="mt-2 block font-revolve text-3xl uppercase leading-[1.05] [text-shadow:0_2px_16px_rgb(0_0_0/0.7)]">
              {event.title}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/70 transition-colors group-hover:bg-white group-hover:text-violet-nuit"
          >
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </span>
      </Link>
    </li>
  );
}

/*                              CHARGEMENT / ERREUR                           */

function EventsSkeleton() {
  return (
    <section className="nubi-shell animate-pulse py-20 md:py-28">
      <div className="mb-14">
        <div className="h-3 w-28 bg-brun-nuit/10" />
        <div className="mt-6 h-10 w-56 bg-brun-nuit/10" />
      </div>

      <div className="grid border-t border-brun-nuit/15 lg:grid-cols-[1.35fr_1fr]">
        <div className="min-h-[300px] bg-ecru sm:min-h-[340px] lg:min-h-[420px]" />

        <div className="space-y-4 p-6 pt-8 sm:p-8 lg:py-9 lg:pl-11 lg:pr-9">
          <div className="h-3 w-24 bg-brun-nuit/10" />
          <div className="h-10 w-3/4 bg-brun-nuit/10" />
          <div className="h-3 w-full bg-brun-nuit/10" />
          <div className="h-3 w-2/3 bg-brun-nuit/10" />
        </div>
      </div>

      <div className="mt-20 md:mt-28">
        <div className="mb-14">
          <div className="h-3 w-28 bg-brun-nuit/10" />
          <div className="mt-6 h-10 w-40 bg-brun-nuit/10" />
        </div>

        <div className="border-t border-brun-nuit/15">
          {[0, 1, 2].map((slot) => (
            <div
              key={slot}
              className="grid grid-cols-1 gap-3.5 border-b border-brun-nuit/15 py-8 md:grid-cols-[130px_1fr_150px] md:gap-6 lg:grid-cols-[160px_1fr_190px] lg:gap-8"
            >
              <div className="space-y-3">
                <div className="h-6 w-10 bg-brun-nuit/10" />
                <div className="h-3 w-24 bg-brun-nuit/10" />
              </div>

              <div className="flex items-start gap-4 lg:gap-6">
                <div className="aspect-[16/10] w-24 shrink-0 bg-brun-nuit/10 sm:w-32 lg:w-44" />

                <div className="flex-1 space-y-3">
                  <div className="h-6 w-2/3 bg-brun-nuit/10" />
                  <div className="h-3 w-full max-w-[560px] bg-brun-nuit/10" />
                </div>
              </div>

              <div className="hidden space-y-3 md:block">
                <div className="ml-auto h-3 w-32 bg-brun-nuit/10" />
                <div className="ml-auto h-3 w-20 bg-brun-nuit/10" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EventsError({ message }: { message: string }) {
  return (
    <section className="nubi-shell py-20 md:py-28">
      <p className="border border-brun-nuit/20 px-6 py-5 text-sm text-brun-doux">
        {message}
      </p>
    </section>
  );
}

/*                              EVENTS PAGE                                   */

export default function EventsPage() {
  const [eventItems, setEventItems] = useState<EventItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [visibleCount, setVisibleCount] = useState(3);
  const [visiblePastCount, setVisiblePastCount] = useState(3);

  useEffect(() => {
    let cancelled = false;

    fetchNews()
      .then((news) => {
        if (!cancelled) setEventItems(news.map(toEventItem));
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(
            reason instanceof Error
              ? reason.message
              : "Impossible de charger les événements du moment."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const liste = eventItems ?? [];

  const featuredEvent =
    liste.find((event) => event.featured) ??
    liste[0];

  const prochains = liste
    .filter((event) => !event.passed && event.id !== featuredEvent?.id)
    .sort((gauche, droite) => gauche.startsAt - droite.startsAt);

  const unes = [
    ...(featuredEvent && (!featuredEvent.passed || prochains.length === 0)
      ? [featuredEvent]
      : []),
    ...prochains,
  ].slice(0, 1);

  const idsDesUnes = new Set(unes.map((event) => event.id));

  const reste = liste.filter((event) => !idsDesUnes.has(event.id));

  const aVenir = reste
    .filter((event) => !event.passed)
    .sort((gauche, droite) => gauche.startsAt - droite.startsAt);

  const passes = reste
    .filter((event) => event.passed)
    .sort((gauche, droite) => droite.startsAt - gauche.startsAt);

  const visiblesAVenir = aVenir.slice(0, visibleCount);

  const visiblesPasses = passes.slice(0, visiblePastCount);

  return (
    <main className="nubi-agenda nubi-journal nubi-jour min-h-screen bg-white text-brun-ebene">

      {eventItems && !error && unes.length > 0 ? (
        <UnesDuFronton events={unes} />
      ) : (
        <BandeSombre />
      )}

      {!eventItems && !error && <EventsSkeleton />}

      {error && <EventsError message={error} />}

      {eventItems &&
        !error && (
          <>
            {liste.length === 0 && (
              <section className="nubi-fil-jour nubi-shell py-28 text-center md:py-36">
                <Eyebrow className="justify-center">Aucun rendez-vous</Eyebrow>

                <Display className="mt-6 text-[min(clamp(2.4rem,6vw,4.5rem),var(--nubi-plainte))]">
                  L&apos;agenda est
                  <br />
                  <span className="text-or">vide</span>
                </Display>

                <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-brun-doux">
                  Aucune soirée n&apos;est publiée pour l&apos;instant. La
                  programmation du NUBI se lit aussi sur la page
                  d&apos;accueil et au bandeau du haut.
                </p>
              </section>
            )}

            {aVenir.length > 0 && (
              <section className="nubi-fil-jour nubi-shell py-20 md:py-28">
                <div className="mb-14 flex items-end justify-between gap-8">
                  <SectionHeading
                    eyebrow="Calendrier"
                    title="À venir"
                  />

                  <span className="hidden text-[10px] uppercase tracking-[0.25em] text-brun-doux/80 sm:block">
                    {aVenir.length} événement
                    {aVenir.length > 1 ? "s" : ""}
                  </span>
                </div>

                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {visiblesAVenir.map((event) => (
                    <CarteEvenement key={event.id} event={event} />
                  ))}
                </ul>

                {aVenir.length > visiblesAVenir.length && (
                  <div className="mt-14 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((current) => current + 3)}
                      className="nubi-bouton nubi-bouton-fruste group flex items-center gap-4 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em]"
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

            {visiblesPasses.length > 0 && (
              <section className="nubi-fil-jour bg-white text-brun-ebene">
                <div className="nubi-shell py-20 md:py-28">
                  <div className="mb-14 flex items-end justify-between gap-8">
                    <SectionHeading
                      eyebrow="Souvenirs"
                      title="Ce qui a été"
                      accent="vécu"
                    />

                    <span className="hidden text-[10px] uppercase tracking-[0.25em] text-brun-doux/80 sm:block">
                      {passes.length} événement
                      {passes.length > 1 ? "s" : ""}
                    </span>
                  </div>

                  <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {visiblesPasses.map((event) => (
                      <CarteEvenement key={event.id} event={event} />
                    ))}
                  </ul>

                  {passes.length > visiblesPasses.length && (
                    <div className="mt-14 flex justify-center">
                      <button
                        type="button"
                        onClick={() =>
                          setVisiblePastCount((current) => current + 3)
                        }
                        className="nubi-bouton nubi-bouton-fruste group flex items-center gap-4 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em]"
                      >
                        Voir plus de souvenirs

                        <ArrowRight
                          size={15}
                          strokeWidth={1.4}
                          className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </button>
                    </div>
                  )}
                </div>
              </section>
            )}
          </>
        )}

    </main>
  );
}
