"use client";

import { useEffect, useMemo, useState } from "react";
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
  fetchNews,
  type ApiNews,
  type SpaceType,
} from "@/lib/nubi/api";
import {
  Display,
  Eyebrow,
  LogoDeMarque,
  PageHero,
  ReserveBanner,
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
  };
}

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

const placeFilters: { value: string; label: string }[] = [
  { value: "all", label: "Tous les lieux" },
  ...(Object.keys(PLACE_LABELS) as SpaceType[]).map((place) => ({
    value: place,
    label: PLACE_LABELS[place],
  })),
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
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />

          {/* La date se suffit de la bande du bas : le `brightness-[0.8]` +
              `saturate-[0.8]` et le voile plein cadre éteignaient l'affiche
              d'une soirée sur une page de jour. */}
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
        </div>

        <div className="border-b border-ivoire/10 py-6">
          <div className="mb-3 flex items-center justify-between gap-4 text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
            <span>{event.date}</span>
            <span>{event.time}</span>
          </div>

          <Display className="text-3xl leading-none md:text-4xl">
            {event.title}
          </Display>

          <p className="mt-4 max-w-md text-sm leading-7 text-ivoire/60">
            {event.description}
          </p>

          {/* Le lieu se lit sur la carte : c'est la première question d'une
              soirée (« dehors, à table ou en boîte »). */}
          {event.placeLabel && (
            <p className="mt-5 text-[9px] uppercase tracking-[0.25em] text-metal">
              {event.placeLabel}
            </p>
          )}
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
      <article className="grid overflow-hidden border border-ivoire/10 bg-blanc lg:grid-cols-[1.35fr_1fr]">
        {/* LOI DU 2026-10-21 : « réduis un peu la taille de l'événement à la
            une ». La carte commandait la page : 420 px de photo, un titre à
            73 px (`6vw`), 48 px de respiration — elle pesait plus que deux
            cartes ordinaires empilées, et le fil des rendez-vous ne
            commençait qu'après un écran. Trois dimensions rendues, mesurées
            sur la carte ordinaire (`EventCard`, 344 px de photo en
            `aspect-[4/3]`, titre en `text-3xl`/`md:text-4xl`) :
            — la photo à 300 px, entre la carte ordinaire et son excès ;
            — le titre à `clamp(2.1rem,4.2vw,3.2rem)`, soit 39 px à 1440 là
              où il en faisait 73 : l'écart avec une carte de `text-4xl`
              (36 px) reste d'un cran, pas d'un facteur deux ;
            — les respirations à 32/40 px au lieu de 40/48. La carte garde
            donc sa place de une, sans occuper la page.

            ROGNÉE LE 2026-10-28 (« diminue la hauteur de l'événement à la une,
            c'est surtout sur PC »). La mesure a d'abord dit que la passe du 21
            n'avait jamais porté, et où elle avait raté. Lus dans le DOM, carte
            rendue (`getBoundingClientRect`, `tmp-check/mesure.mjs`) :
            — à 1 440 : la carte à 1 118 px, et ses DEUX colonnes à 1 116 ;
            — à 496 : la carte à 977 px, dont 647 pour la seule photo.
            La cause est une ligne, et elle est la même des deux côtés : le
            `<img>` était en `h-full w-full` dans un parent dont la hauteur
            n'était bornée que par un `min-h`. `h-full` sur une hauteur
            indéfinie ne se résout pas — l'image reprend son ratio à la largeur
            du pan, 810 px de large en 3/4 font 1 080 px de haut, et c'est ELLE
            qui décide de la hauteur de la ligne. Le texte, lui, s'étire pour
            suivre. La carte de une mesurait donc la photo, pas son propos.
            Deux corrections, et elles ne sont pas de la même nature :
            — l'image se pose en `absolute inset-0` : elle ne dicte plus rien,
            elle remplit ce que la ligne lui donne, et le plancher redevient un
            plancher (`lg:min-h-[240px]`) ;
            — la colonne de texte, qui devient enfin la mesure de la carte, se
            resserre de 40/32/24 à 32/20/16. Le titre garde son `clamp` : c'est
            ce qui fait une une, et ce n'est pas lui qui débordait. */}
        <div className="relative h-[220px] overflow-hidden bg-noir-profond sm:h-[280px] lg:h-auto lg:min-h-[240px]">
          <img
            src={event.image}
            alt={event.title}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
          />

          {/* La pastille du bas porte son propre fond opaque : le voile
              n'avait plus rien à tenir sur les trois quarts de l'image. */}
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
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-8">
          <div>
            <div className="mb-5 flex items-center justify-between">
              <Eyebrow>À la une</Eyebrow>

              <span className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
                {event.categoryLabel}
              </span>
            </div>

            <Display className="text-[clamp(2.1rem,4.2vw,3.2rem)]">
              {event.title}
            </Display>

            <p className="mt-4 max-w-md text-sm leading-7 text-ivoire/60">
              {event.description}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-ivoire/10 pt-5">
            <div>
              <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
                <Clock3 size={13} className="text-metal" />
                Horaires
              </p>

              <p className="mt-2 text-sm text-ivoire">{event.time}</p>
            </div>

            <span className="flex h-11 w-11 items-center justify-center border border-ivoire/10 text-ivoire/60 transition-all duration-500 group-hover:border-or group-hover:bg-or group-hover:text-blanc">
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
        className="nubi-saisie h-12 w-full appearance-none px-4 pr-10 text-sm lg:min-w-[190px]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-white text-encre">
            {option.label}
          </option>
        ))}
      </select>

      <ChevronDown
        size={16}
        strokeWidth={1.4}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-metal"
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
  const [eventItems, setEventItems] = useState<EventItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("all");
  const [weekday, setWeekday] = useState("all");
  const [category, setCategory] = useState("all");
  const [place, setPlace] = useState("all");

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

  /* LOI DU 2026-10-27 : le mois ne se durcit plus. Deux options figées
     (« Septembre 2026 », « Octobre 2026 ») survivaient à la base et
     disparaissaient dès qu'un rendez-vous d'un autre mois était publié ;
     l'agenda propose maintenant les mois qu'il contient vraiment, du plus
     proche au plus ancien. */
  const monthFilters = useMemo(() => {
    const mois = new Map<string, { cle: string; label: string; annee: number; mois: number }>();

    (eventItems ?? []).forEach((event) => {
      if (!event.month || !event.year) return;

      const cle = `${event.year}-${event.month}`;

      if (!mois.has(cle)) {
        mois.set(cle, {
          cle,
          label: `${event.monthLabel} ${event.year}`,
          annee: event.year,
          mois: event.month,
        });
      }
    });

    return [
      { value: "all", label: "Tous les mois" },
      ...[...mois.values()]
        .sort((gauche, droite) => {
          if (droite.annee !== gauche.annee) {
            return droite.annee - gauche.annee;
          }

          return droite.mois - gauche.mois;
        })
        .map(({ cle, label }) => ({ value: cle, label })),
    ];
  }, [eventItems]);

  const filteredEvents = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return (eventItems ?? []).filter((event) => {
      const matchesSearch =
        !normalizedSearch ||
        event.title.toLowerCase().includes(normalizedSearch) ||
        event.description.toLowerCase().includes(normalizedSearch) ||
        event.categoryLabel.toLowerCase().includes(normalizedSearch) ||
        event.placeLabel.toLowerCase().includes(normalizedSearch);

      const matchesMonth =
        month === "all" || `${event.year}-${event.month}` === month;

      const matchesWeekday =
        weekday === "all" || event.weekday === weekday;

      const matchesCategory =
        category === "all" || event.category === category;

      const matchesPlace = place === "all" || event.place === place;

      return (
        matchesSearch &&
        matchesMonth &&
        matchesWeekday &&
        matchesCategory &&
        matchesPlace
      );
    });
  }, [eventItems, search, month, weekday, category, place]);

  const featuredEvent =
    filteredEvents.find((event) => event.featured) ??
    filteredEvents[0];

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
  const reste = filteredEvents.filter(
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

  const hasActiveFilters =
    search !== "" ||
    month !== "all" ||
    weekday !== "all" ||
    category !== "all" ||
    place !== "all";

  const resetFilters = () => {
    setSearch("");
    setMonth("all");
    setWeekday("all");
    setCategory("all");
    setPlace("all");
    setVisibleCount(3);
    setVisiblePastCount(3);
  };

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

      {!eventItems && !error && <EventsSkeleton />}

      {error && <EventsError message={error} />}

      {eventItems &&
        !error && (
          <>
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

            {filteredEvents.length === 0 && (
              <section className="nubi-shell border-b border-ivoire/10 py-28 text-center md:py-36">
                <Eyebrow className="justify-center">Aucun résultat</Eyebrow>

                <Display className="mt-6 text-[clamp(2.4rem,6vw,4.5rem)]">
                  Aucun événement
                  <br />
                  <span className="text-or">trouvé.</span>
                </Display>

                <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-ivoire/60">
                  Essayez de modifier vos filtres ou votre recherche
                  pour découvrir d&apos;autres événements.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="nubi-bouton nubi-bouton-fruste mt-10 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em]"
                >
                  Réinitialiser les filtres
                </button>
              </section>
            )}

            {groupesAVenir.length > 0 && (
              <section className="nubi-shell border-b border-ivoire/10 py-20 md:py-28">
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

                {groupesAVenir.map((groupe, index) => (
                  <div key={groupe.cle} className={index > 0 ? "mt-20" : ""}>
                    <div className="mb-10 flex items-center gap-6">
                      <h3 className="font-revolve text-2xl leading-none tracking-[-0.02em] text-ivoire sm:text-3xl">
                        {groupe.titre}
                      </h3>

                      <span className="hidden font-revolve text-2xl leading-none tracking-[-0.02em] text-ivoire/45 sm:block">
                        {groupe.annee}
                      </span>

                      <span className="h-px flex-1 bg-ivoire/10" />
                    </div>

                    <div className="grid gap-x-7 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
                      {groupe.events.map((event) => (
                        <EventCard key={event.id} event={event} />
                      ))}
                    </div>
                  </div>
                ))}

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
              <section className="nubi-shell border-b border-ivoire/10 py-20 md:py-28">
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

                  document
                    .getElementById("filtrer")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="group relative flex items-center justify-between border-b border-ivoire/10 py-6 text-left transition-all duration-500 hover:px-4"
              >
                <div className="flex items-center gap-5">
                  <span className="text-[10px] tracking-[0.25em] text-metal">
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

      {/* =========================================================
          FILTRES — la bande de fin de parcours : choisir un genre de
          soirée se fait après avoir vu la programmation.
      ========================================================= */}

      <section id="filtrer" className="scroll-mt-32 border-t border-ivoire/10 bg-white">
        <div className="nubi-shell py-14 md:py-16">
          <div className="mb-9 flex flex-col gap-4 border-b border-ivoire/10 pb-7 md:flex-row md:items-end md:justify-between">
            <div>
              <Eyebrow>NUBI · Filtres</Eyebrow>

              <h2 className="mt-5 font-revolve text-[clamp(1.8rem,3.2vw,2.6rem)] leading-none tracking-[-0.02em] text-ivoire">
                Trouver sa soirée
              </h2>
            </div>

            <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
              {filteredEvents.length} événement
              {filteredEvents.length > 1 ? "s" : ""} trouvé
              {filteredEvents.length > 1 ? "s" : ""}
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap">
            <div className="relative min-w-[220px] flex-1">
              <Search
                size={17}
                strokeWidth={1.4}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-metal"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(3);
                  setVisiblePastCount(3);
                }}
                placeholder="Rechercher un événement"
                className="nubi-saisie h-12 w-full pl-11 pr-11 text-sm"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Effacer la recherche"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-ivoire/60 transition-colors hover:text-lumiere"
                >
                  <X size={15} strokeWidth={1.4} />
                </button>
              )}
            </div>

            {/* LOI DU 2026-10-27 (« filtre par lieu ») : le premier filtre de
                l'agenda est le lieu, pas le genre de soirée. Un rendez-vous
                se choisit d'abord dehors, à table ou en boîte. */}
            <SelectField
              value={place}
              onChange={(value) => {
                setPlace(value);
                setVisibleCount(3);
                setVisiblePastCount(3);
              }}
              options={placeFilters}
            />

            <SelectField
              value={month}
              onChange={(value) => {
                setMonth(value);
                setVisibleCount(3);
                setVisiblePastCount(3);
              }}
              options={monthFilters}
            />

            <SelectField
              value={weekday}
              onChange={(value) => {
                setWeekday(value);
                setVisibleCount(3);
                setVisiblePastCount(3);
              }}
              options={weekdayFilters}
            />

            <SelectField
              value={category}
              onChange={(value) => {
                setCategory(value);
                setVisibleCount(3);
                setVisiblePastCount(3);
              }}
              options={categoryFilters}
            />
          </div>

          {hasActiveFilters && (
            <div className="mt-7 flex items-center justify-between border-t border-ivoire/10 pt-6">
              <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
                Filtres actifs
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
        </div>
      </section>

      {/* Sa sortie n'est pas « Réserver » — le header et le pied le disent
          déjà. Sur la page des rendez-vous, la porte qui tient au sujet,
          c'est la salle entière : la privatisation. */}
      <ReserveBanner
        eyebrow="NUBI · Événements"
        title="Votre prochaine"
        accent="expérience."
        lead="Passé la table, il y a la soirée à organiser : la salle, une terrasse ou la boîte s'ouvrent en exclusivité."
        cta="Privatiser une soirée"
        ctaHref="/privatisation"
      />
    </main>
  );
}
