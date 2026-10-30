"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
} from "lucide-react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import {
  fetchNews,
  type ApiNews,
  type SpaceType,
} from "@/lib/nubi/api";
import { surInscription } from "@/lib/nubi/inscriptions";
import {
  Display,
  Eyebrow,
  LogoDeMarque,
  PageHero,
  SectionHeading,
} from "../components/nubi-ui";

/* -------------------------------------------------------------------------- */
/*                              EVENTS DATA                                   */
/*                                                                            */
/* Les rendez-vous viennent de la base via /api/news. Les libellés de date    */
/* sont recalculés en fuseau Africa/Porto-Novo pour garder le même rythme      */
/* graphique que la mise en page.                                              */
/* -------------------------------------------------------------------------- */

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
  /* Une soirée est « passée » quand son horaire de fin (ou de début à défaut)
     est derrière nous. Faute d'horaire, elle reste au calendrier. */
  passed: boolean;
  startsAt: number;
  canRegister: boolean;
};

/* Les libellés des lieux viennent du même ordre que la carte des univers :
   la page les affiche, elle ne les invente pas. */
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

/* -------------------------------------------------------------------------- */
/*                                EVENT CARD                                  */
/* -------------------------------------------------------------------------- */

function EventCard({ event }: { event: EventItem }) {
  return (
    <div className="group block h-full">
      <article className="flex h-full flex-col justify-between border border-encre/12 bg-white overflow-hidden transition-all duration-300 hover:border-or/60 hover:shadow-md">
        <div>
          <Link
            href={`/events/${event.slug}`}
            className="relative block aspect-[4/3] overflow-hidden bg-noir-profond"
          >
            <img
              src={event.image}
              alt={event.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />

            <div className="absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-noir via-noir/70 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
              <div className="flex items-end gap-2">
                <span className="font-revolve text-5xl leading-none text-metal">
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
          </Link>

          <div className="p-6">
            <div className="mb-3 flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.2em] text-metal">
              <span>{event.date}</span>
              <span>{event.time}</span>
            </div>

            <Link href={`/events/${event.slug}`} className="block">
              <Display className="text-2xl leading-none md:text-3xl text-encre hover:text-or transition-colors">
                {event.title}
              </Display>
            </Link>

            <Link href={`/events/${event.slug}`} className="block">
              <p className="mt-4 text-sm leading-7 text-encre/70 line-clamp-3">
                {event.description}
              </p>
            </Link>
          </div>
        </div>

        <div className="px-6 pb-6 pt-3 border-t border-encre/10 flex items-center justify-between gap-3">
          {event.placeLabel ? (
            <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-encre/70">
              {event.placeLabel}
            </span>
          ) : <span />}

          {event.canRegister && (
            <Link
              href={`/events/inscription?soiree=${event.slug}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] bg-or text-blanc hover:bg-noir transition-colors duration-300 shadow-sm"
            >
              <span>S&apos;inscrire</span>
              <ArrowRight size={13} />
            </Link>
          )}
        </div>
      </article>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              FEATURED EVENT                                */
/* -------------------------------------------------------------------------- */

function FeaturedEvent({ event }: { event: EventItem }) {
  return (
    <div className="group block">
      <article className="grid overflow-hidden border border-encre/12 bg-blanc lg:grid-cols-[1.35fr_1fr] transition-all duration-300 hover:border-or/60 hover:shadow-lg">
        <Link
          href={`/events/${event.slug}`}
          className="relative h-[220px] overflow-hidden bg-noir-profond sm:h-[280px] lg:h-auto lg:min-h-[240px]"
        >
          <img
            src={event.image}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
          />

          <div className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-noir/70 to-transparent" />

          <div className="absolute bottom-5 left-5 flex items-center gap-3 border border-ivoire/20 bg-noir/80 px-4 py-3 backdrop-blur-sm">
            <CalendarDays size={16} strokeWidth={1.4} className="text-metal" />

            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
                {event.weekday}
              </p>

              <p className="mt-1 text-sm text-ivoire">{event.date}</p>
            </div>
          </div>
        </Link>

        <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-8">
          <div>
            <div className="mb-5 flex items-center justify-between">
              <Eyebrow>À la une</Eyebrow>

              <span className="text-[10px] uppercase tracking-[0.25em] text-metal">
                {event.categoryLabel}
              </span>
            </div>

            <Link href={`/events/${event.slug}`} className="block">
              <Display className="text-[clamp(2.1rem,4.2vw,3.2rem)] text-encre hover:text-or transition-colors">
                {event.title}
              </Display>
            </Link>

            <Link href={`/events/${event.slug}`} className="block">
              <p className="mt-4 max-w-md text-sm leading-7 text-encre/70">
                {event.description}
              </p>
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-encre/10 pt-5">
            <div>
              <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-metal">
                <Clock3 size={13} className="text-metal" />
                Horaires
              </p>

              <p className="mt-2 text-sm text-encre font-medium">{event.time}</p>
            </div>

            <div className="flex items-center gap-3">
              {event.canRegister && (
                <Link
                  href={`/events/inscription?soiree=${event.slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] bg-or text-blanc hover:bg-noir transition-colors duration-300 shadow-sm"
                >
                  <span>S&apos;inscrire</span>
                  <ArrowRight size={14} />
                </Link>
              )}

              <Link
                href={`/events/${event.slug}`}
                className="flex h-11 w-11 items-center justify-center border border-encre/15 text-encre/60 transition-all duration-500 hover:border-or hover:bg-or hover:text-blanc"
              >
                <ArrowRight
                  size={16}
                  strokeWidth={1.5}
                  className="transition-transform duration-500 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              CHARGEMENT / ERREUR                           */
/* -------------------------------------------------------------------------- */

function EventsSkeleton() {
  return (
    <section className="nubi-shell animate-pulse py-20 md:py-28">
      <div className="mb-12">
        <div className="h-3 w-28 bg-ivoire/10" />
        <div className="mt-6 h-10 w-56 bg-ivoire/10" />
      </div>

      <div className="border border-ivoire/10 bg-blanc">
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
    <section className="nubi-shell py-20 md:py-28">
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
  const [eventItems, setEventItems] = useState<EventItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  /* Les quatre états de tri (`month`, `weekday`, `category`, `place`) sont
     retirés le 2026-10-30 avec la bande de filtres : plus rien ne les écrit.
     Ne restent que les deux compteurs d'affichage, ceux des « voir plus ». */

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

  /* LOI DU 2026-10-27 : le mois ne se durcissait plus — le sélecteur proposait
     les mois que la base contient vraiment. La liste `monthFilters` part le
     2026-10-30 avec les filtres ; le groupement par mois de la bande « À venir »
     se calcule toujours, lui, sur les rendez-vous eux-mêmes. */

  /* L'agenda n'est plus filtré (ordre du 2026-10-30) : `liste` est la liste
     telle que la base la publie. Le nom court, parce que « filteredEvents »
    promettait un tri qui n'existe plus. */
  const liste = eventItems ?? [];

  const featuredEvent =
    liste.find((event) => event.featured) ??
    liste[0];

  /* PHOTO DU FRONTON — ORDRE DU 2026-10-28 : « change la photo d'arrière-plan ».

     Elle était `soiree-bar-neon-5`, et son `alt` disait « la piste baignée de
     néons » : la figure ouverte sur la dernière rangée de la galerie du club,
     une hôtesse au comptoir. Le fronton de l'agenda montrait donc une personne,
     et son légende décrivait un lieu qui n'est pas dans l'image.

     Le fronton de l'agenda prend la maison entière, allumée :
     `nubi-nuit-illumine-1`, la façade vue des terrasses à la nuit tombée. C'est
     le seul cadre de la série qui ne soit employé nulle part ailleurs, et le
     plus sombre du lot à la mesure (`basphoto.mjs`, bande 50 → 92 % du cadre
     rendu : L médian 0,000, p95 0,157 — l'ancien rendait 0,016 / 0,282).
     L'écriture blanche y porte 21:1 sans voile, et la loi du 21-10 — une seule
     bande, à la hauteur du bloc d'écriture — n'a pas à rattraper la photo.

     LOI DU 2026-10-21, conservée : le fronton ne prend pas l'affiche du
     rendez-vous à la une. Une affiche change à chaque publication, tantôt
     claire tantôt sombre, et l'écriture, elle, reste. */
  const heroImage = NUBI_IMAGES.nuitIlluminee1;

  /* LE PROCHAIN SOIR, AU PIED DU FRONTON — la recomposition demandée le
     2026-10-28 (« le hero du blog, propose-moi un autre »).

     Ce qui se lisait au pied du cadre ne disait aucune date : « 5 rendez-vous
     à venir » (un compte, qui se redit dans le titre de la première section)
     et « Togbin · Cotonou » (un toponyme périmé — Cotonou a été remis seul sur
     l'accueil le 2026-10-17). Trois lignes plus haut, le verbe « rendez-vous »
     était écrit trois fois : le titre, l'accroche et ce pied.

     Un agenda a une seule chose à dire qu'aucune autre page ne dit : QUAND. Le
     pied prend donc la file des trois soirs qui viennent, chacun lié à sa
     fiche. L'accroche et sa porte « Le lieu en images » tombent avec elle : la
     galerie est déjà dans le bandeau du haut et dans le pied de page, et ce que
     le chrome offre ne se redit pas dans le corps. */
  const prochainsSoirs = (eventItems ?? [])
    .filter((event) => !event.passed)
    .sort((gauche, droite) => gauche.startsAt - droite.startsAt)
    .slice(0, 3);

  /* LOI DU 2026-10-27 (« section dédiée aux événements passés, distincte des
     à venir ») : le calendrier ne se découpe plus par mois codés en dur — il
     se découpe par temps. Ce qui vient de passer ferme la page en
     rétrospective ; ce qui reste à venir garde son fil chronologique, groupé
     par mois. La une reste la une et ne se redit dans aucune des deux files. */
  const reste = liste.filter(
    (event) => event.id !== featuredEvent?.id
  );

  const aVenir = reste
    .filter((event) => !event.passed)
    .sort((gauche, droite) => gauche.startsAt - droite.startsAt);

  const passes = reste
    .filter((event) => event.passed)
    .sort((gauche, droite) => droite.startsAt - gauche.startsAt);

  const visiblesAVenir = aVenir.slice(0, visibleCount);

  /* Le « voir plus » ouvre le fil entier : un rendez-vous caché derrière un
     plafond de trois serait sinon injoignable. */
  const groupesAVenir: {
    cle: string;
    titre: string;
    annee: number;
    events: EventItem[];
  }[] = [];

  visiblesAVenir.forEach((event) => {
    const cle = `${event.year}-${event.month}`;
    const dernier = groupesAVenir[groupesAVenir.length - 1];

    if (dernier && dernier.cle === cle) {
      dernier.events.push(event);
      return;
    }

    groupesAVenir.push({
      cle,
      titre: event.monthLabel || "À programmer",
      annee: event.year,
      events: [event],
    });
  });

  const visiblesPasses = passes.slice(0, visiblePastCount);

  return (
    <main className="nubi-agenda nubi-jour min-h-screen bg-blanc text-encre">
      <PageHero
        image={heroImage}
        alt="Le NUBI vu des terrasses à la nuit tombée, façade et bar allumés"
        eyebrow="Événements"
        title="Les rendez-vous"
        accent={<LogoDeMarque />}
        /* ORDRE DU 2026-10-28 — « la façon dont tu as fais pour La carte, fais
           le pour À la une », puis « retire la barre avec togbin et tout », puis
           « sur a la une et gallerie aussi ». Le fronton se compose comme celui
           de `/carte` : écriture centrée sur son axe, calée en haut sur sa
           réserve. « centre un peu plus » a été fait puis REMIS TEL QUE C'ÉTAIT
           le même jour (ordre « non met ca tel que c'etait ») : le bloc reste
           donc en `"haut"`. SA LIGNE DE PIED EST RETIRÉE : la file des prochains
           soirs y vivait (quantième, heure, titre, « Cotonou ») ; elle se lit dès
           la première bande de la page, « À la une », et dans la liste qui la
           suit — un avant-goût au pied d'un fronton ne faisait que doubler ce que
           la page annonce trois rangs plus bas. */
        texte="haut"
        /* ORDRE DU 2026-10-28 (« rajoute un petit cta sur la page blog au niveau
           du hero ») : le fronton reprend la porte que `/carte` et `/galerie`
           portent déjà — `md`, le petit des deux pas de `Cta`, centré sous le
           titre par la portée `"haut"`. Elle se nomme du geste d'un agenda :
           après avoir vu les soirs, on en réserve un. */
        cta="Réserver pour un soir"
        ctaHref="/book"
      />

      {/* ORDRE DU 2026-10-30 — « retire les lignes séparatrices des sections
          sur la page "à la une" » : les bandes ne portent plus de filet bas
          (`border-b`). L'air de `py-20` / `py-28` les détache, et le noir du
          fronton fait la couture du haut. Les filets internes aux cartes
          (la ligne de lieu et l'horaires de la une) restent, eux : ils
          séparent deux informations dans un même cadre, pas deux sections. */}

      {!eventItems && !error && <EventsSkeleton />}

      {error && <EventsError message={error} />}

      {eventItems &&
        !error && (
          <>
            {featuredEvent && (
              <section className="nubi-shell py-20 md:py-28">
                {/* ORDRE DU 2026-10-30 (« légers soucis d'espacements entre
                    les sections ») : la respiration sous le titre était de
                    48 px ici et de 56 px sur les deux sections suivantes.
                    Elle passe à 56 partout — c'est le seul écart mesuré, et
                    les surtitres numérotés (01 / 02 / 03) suffisent à dire la
                    section sans qu'on remette un filet. */}
                <div className="mb-14">
                  <SectionHeading
                    eyebrow="01 / Sélection"
                    title="À la une"
                    accent="."
                  />
                </div>

                <FeaturedEvent event={featuredEvent} />
              </section>
            )}

            {liste.length === 0 && (
              <section className="nubi-shell py-28 text-center md:py-36">
                <Eyebrow className="justify-center">Aucun rendez-vous</Eyebrow>

                <Display className="mt-6 text-[clamp(2.4rem,6vw,4.5rem)]">
                  L&apos;agenda est
                  <br />
                  <span className="text-or">vide.</span>
                </Display>

                <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-ivoire/60">
                  Aucune soirée n&apos;est publiée pour l&apos;instant. La
                  programmation du NUBI se lit aussi sur la page
                  d&apos;accueil et au bandeau du haut.
                </p>
              </section>
            )}

            {groupesAVenir.length > 0 && (
              <section className="nubi-shell py-20 md:py-28">
                <div className="mb-14 flex items-end justify-between gap-8">
                  <SectionHeading
                    eyebrow="02 / Calendrier"
                    title="À venir"
                    accent="."
                  />

                  <span className="hidden text-[10px] uppercase tracking-[0.25em] text-ivoire/60 sm:block">
                    {aVenir.length} événement
                    {aVenir.length > 1 ? "s" : ""}
                  </span>
                </div>

                <div className="grid gap-x-7 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
                  {visiblesAVenir.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>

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

            {/* 03 — la rétrospective. Les rendez-vous donnés ne disparaissent
                pas de l'agenda : ils changent de bande et se lisent à rebours,
                du plus récent au plus ancien. */}
            {visiblesPasses.length > 0 && (
              <section className="nubi-shell py-20 md:py-28">
                <div className="mb-14 flex items-end justify-between gap-8">
                  <SectionHeading
                    eyebrow="03 / Rétrospective"
                    title="Ce qui a été"
                    accent="vécu."
                  />

                  <span className="hidden text-[10px] uppercase tracking-[0.25em] text-ivoire/60 sm:block">
                    {passes.length} événement
                    {passes.length > 1 ? "s" : ""}
                  </span>
                </div>

                <div className="grid gap-x-7 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
                  {visiblesPasses.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>

                {passes.length > visiblesPasses.length && (
                  <div className="mt-14 flex justify-center">
                    <button
                      type="button"
                      onClick={() =>
                        setVisiblePastCount((current) => current + 3)
                      }
                      className="nubi-bouton nubi-bouton-fruste group flex items-center gap-4 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em]"
                    >
                      Voir plus d&apos;événements passés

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

      {/* « 04 / Univers — Types d'événements » est retirée le 2026-10-30 avec
          les filtres qu'elle servait : ses cinq lignes (Dining, Live, Sunset,
          Private, Special) n'étaient que des raccourcis vers le sélecteur de
          rubrique, et descendaient le visiteur jusqu'à l'ancre `#filtrer`.
          Sans sélecteur, elles promettent un tri qui n'existe plus. Le
          numéro 04 reste libre : la page se ferme sur sa rétrospective. */}

      {/* =========================================================
          FILTRES — ABROGÉS LE 2026-10-30.

          « retire ça : NUBI · Filtres / Trouver sa soirée / 11 événements
          trouvés / Rechercher un événement », puis « retire ça aussi : Tous
          les lieux / Tous les mois / Tous les jours / Toutes les catégories »,
          arbitré à la question : « tout retirer, plus aucun filtre ».

          La bande sort du document entière : les quatre sélecteurs, le champ
          libre, le compte et la ligne « Filtres actifs / Réinitialiser ». Les
          états (`month`, `weekday`, `category`, `place`), leurs listes
          d'options, `SelectField` et `resetFilters` sortent avec elle — un
          reste sans porte d'appel serait du code qui ment sur ce que la page
          sait faire.

          CE QUE L'AGENDA DEVIENT : une lecture dans l'ordre où la base publie,
          la une › ce qui vient › ce qui a été. Un rendez-vous se choisit en le
          voyant, pas en le triant. Le `id="filtrer"` disparaît avec la bande,
          et les cinq rubriques de « Types d'événements » partent avec lui :
          elles n'étaient que des raccourcis vers ces sélecteurs.
      ========================================================= */}

      {/* ORDRE DU 2026-10-30 — « retire tous les final CTA sauf celui de la
          page d'accueil ». La bande « Votre prochaine expérience » est retirée :
          l'agenda se ferme sur ses rendez-vous, et la privatisation est une
          porte du bandeau du haut autant que du pied. */}
    </main>
  );
}
