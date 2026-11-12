"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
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

/* La ligne d'édition de la manchette : le journal dit le jour où il paraît,
   comme la date en marge dit le jour de chaque article. */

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
/*                              LE JOURNAL — 2026-11-10                       */
/*                                                                            */
/* « On va faire le blog dans ce style finalement : le journal »              */
/* (maquette `public/blog_html/blog-01-journal.html`, retenue parmi quatre).  */
/*                                                                            */
/* La page se lit comme un journal papier :                                   */
/*   · LA MANCHETTE — la une n'est plus une carte fermée. La photographie     */
/*     tient la colonne large, le texte se pose à sa droite sur le blanc de   */
/*     la page, et un seul filet les ouvre tous les deux, tendu au-dessus     */
/*     de l'article. Le quantième vit sur la photographie, en tampon.         */
/*   · LE FIL — les rendez-vous ne sont plus des cartes cadrees : chaque      */
/*     article se pose sur un filet, la date en marge à gauche (chiffre en    */
/*     Revolve, mois et jour en capitales dessous), le titre, deux lignes     */
/*     de récit, puis le lieu et l'heure alignés à droite.                    */
/*   · LA RÉTROSPECTIVE — le même fil, lu à rebours, posé sur le noir de      */
/*     la nuit : la bande prend toute la largeur et l'ivoire y retrouve      */
/*     sa lumière.                                                            */
/*                                                                            */
/* Ce qui ne change pas : les données (`fetchNews`), le découpage en trois    */
/* bandes numérotées, la une jamais redite dans les fils, les compteurs      */
/* « voir plus » qui ouvrent le fil entier.                                   */
/* -------------------------------------------------------------------------- */

/* -------------------------------------------------------------------------- */
/*                         LES UNES, DANS LE FRONTON                          */
/*                                                                            */
/* 2026-11-10 — « au lieu de mettre un hero stupide, on met les events dans   */
/* la section de hero : on retire À la une de la page pour le mettre à la     */
/* place du hero, avec un défilement pour voir les autres events ».           */
/*                                                                            */
/* Le fronton de l'agenda n'est plus une photographie de la maison : c'est la */
/* une elle-même. Chaque rendez-vous prend toute la hauteur de l'écran avec   */
/* son affiche, son tampon de date, son titre et ses portes ; on passe de l'un */
/* à l'autre en faisant défiler (doigt, trackpad, molette horizontale), avec  */
/* les flèches ou les segments du bas. La première est la une de la base,     */
/* les suivantes sont les prochains soirs.                                    */
/* -------------------------------------------------------------------------- */

function UnesDuFronton({ events }: { events: EventItem[] }) {
  const [rang, setRang] = useState(0);
  const total = events.length;
  const event = events[Math.min(rang, total - 1)];

  function aller(index: number) {
    setRang((index + total) % total);
  }

  const cadreFleche =
    "grid h-10 w-10 place-items-center border border-[#3b2117]/25 bg-white text-[#3b2117] transition-colors hover:border-[#8f5530] hover:bg-[#f6efe8]";

  return (
    <section
      aria-roledescription="carousel"
      aria-label="À la une"
      data-nubi-chrome="fronton"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") aller(rang + 1);
        if (e.key === "ArrowLeft") aller(rang - 1);
      }}
      className="nubi-fronton-blanc nubi-nuit relative flex min-h-dvh flex-col overflow-hidden bg-[#120a06] text-[#f4ece3]"
    >
      <h1 className="sr-only">Les rendez-vous du NUBI</h1>

      {/* LE FOND — ORDRE DU 2026-11-11 : « mettre le event en fond du header et
          mettre le texte par dessus ». La photographie du rendez-vous tient
          tout le cadre ; les autres affiches sont posées dessous et se
          relaient en fondu quand on change de une. */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {events.map((item, index) =>
          item.image ? (
            <img
              key={item.id}
              src={item.image}
              alt=""
              loading={index === 0 ? "eager" : "lazy"}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out ${
                index === rang ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : null,
        )}

        {/* Le voile reste directionnel — il protège l'écriture à gauche — mais
            il laisse respirer la photographie : plus de 95 % d'opacité, c'était
            éteindre l'affiche. */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#120a06]/80 via-[#1d0f09]/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#120a06]/85 via-[#120a06]/35 to-transparent" />
      </div>

      {/* L'ÉCRITURE SUR L'IMAGE — la une, sa date, son récit et ses portes. */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center px-6 pb-12 pt-[120px] md:px-12 md:pb-16">
        <div key={event.id} className="max-w-[760px] [animation:nubi-fondu_.5s_ease]">
          <div className="flex items-center gap-4">
            <Eyebrow tone="ivoire">
              {["À la une", event.categoryLabel, event.placeLabel].filter(Boolean).join(" · ")}
            </Eyebrow>

            <span className="whitespace-nowrap text-[11px] tabular-nums tracking-[0.25em] text-[#e8d8c8]/55">
              {String(rang + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>

          <div className="mt-6 flex items-end gap-4 md:gap-6">
            <span className="font-revolve leading-[0.8] text-[#f4ece3]" style={{ fontSize: "clamp(4rem, 9vw, 8.5rem)" }}>
              {event.day}
            </span>
            <span className="flex flex-col gap-1 pb-1 text-[10px] uppercase leading-tight tracking-[0.22em] text-[#e8d8c8]/75 md:text-[11px]">
              <span>{event.monthLabel}</span>
              <span>{[event.weekday, event.time].filter(Boolean).join(" · ")}</span>
            </span>
          </div>

          <h2 className="mt-5 max-w-2xl font-revolve uppercase tracking-[0.04em] text-[#f4ece3]">
            <span className="block text-[calc(var(--nubi-plainte)+3px)] leading-[1.02]">{event.title}</span>
          </h2>

          {event.description ? (
            <p className="mt-5 max-w-lg text-[15px] leading-7 text-[#e8d8c8]/80 md:text-base">
              {event.description}
            </p>
          ) : null}

          <div className="mt-7 flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <Cta href={`/events/${event.slug}`} variant="pleine" size="lg" className="whitespace-nowrap">
              Voir l&apos;événement
            </Cta>
            {event.canRegister ? (
              <Cta
                href={`/events/inscription?soiree=${event.slug}`}
                variant="outline"
                size="lg"
                className="whitespace-nowrap"
              >
                S&apos;inscrire
              </Cta>
            ) : null}
          </div>
        </div>
      </div>

      {/* LES RENDEZ-VOUS QUI DÉFILENT — la bande sous l'image : chaque tuile
          ramène sa une au premier plan. Elle se fait glisser au doigt et au
          trackpad ; les flèches la commandent aussi. */}
      {total > 1 ? (
        <div className="relative z-20 border-t border-[#3b2117]/15 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto w-full max-w-[1400px] px-6 py-4 md:px-12 md:py-5">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#6b4a38]/80">
                Les rendez-vous
              </p>

              <span className="flex gap-2">
                <button type="button" aria-label="Rendez-vous précédent" onClick={() => aller(rang - 1)} className={cadreFleche}>
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button type="button" aria-label="Rendez-vous suivant" onClick={() => aller(rang + 1)} className={cadreFleche}>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </span>
            </div>

            <ul className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {events.map((item, index) => (
                <li key={item.id} className="shrink-0 snap-start">
                  <button
                    type="button"
                    onClick={() => setRang(index)}
                    aria-label={`Voir le rendez-vous ${index + 1} : ${item.title}`}
                    aria-current={index === rang}
                    className={`group flex w-[250px] items-center gap-3 border p-2 text-left transition-colors md:w-[300px] ${
                      index === rang
                        ? "border-[#8f5530]/70 bg-[#f6efe8]"
                        : "border-[#3b2117]/15 hover:border-[#8f5530]/50"
                    }`}
                  >
                    <span className="relative block h-14 w-20 shrink-0 overflow-hidden bg-[#f6efe8]">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt=""
                          loading="lazy"
                          className={`h-full w-full object-cover transition-opacity duration-300 ${
                            index === rang ? "opacity-100" : "opacity-65 group-hover:opacity-90"
                          }`}
                        />
                      ) : null}
                    </span>

                    <span className="min-w-0">
                      <span className="block text-[9px] uppercase tracking-[0.2em] text-[#8f5530]">
                        {item.day} {item.monthLabel}
                      </span>
                      <span className="mt-1 line-clamp-2 block text-[11px] uppercase leading-4 tracking-[0.08em] text-[#2a1710]">
                        {item.title}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </section>
  );
}

/* Quand la une n'est pas encore là (chargement, erreur, agenda vide), la
   page garde une bande sombre sous le bandeau : le chrome y est écrit en
   blanc, il lui faut un fond qui le porte. */
function BandeSombre() {
  return <div data-nubi-chrome="fronton" aria-hidden="true" className="nubi-nuit h-[120px] bg-noir" />;
}

/* -------------------------------------------------------------------------- */
/*                              L'ARTICLE DU FIL                              */
/*                                                                            */
/* Une ligne du journal : pas de cadre, un filet au-dessous. La marge gauche  */
/* porte le quantième, la marge droite le lieu et l'heure — le corps dit le   */
/* reste. Sur la rétrospective (`passe`), la même ligne se lit sur le noir de */
/* la nuit : les teintes suivent l'ivoire, les filets s'adoucissent.         */
/*                                                                            */
/* LA VIGNETTE — 2026-11-10, ordre « je veux voir une image à côté de chaque  */
/* event dans la mini-section de chaque event ». Le fil du journal n'en avait */
/* pas : la maquette ne montrait que la manchette. La photo du rendez-vous    */
/* prend donc sa place entre le quantième et le titre, à la mesure d'une       */
/* vignette de journal — jamais une seconde manchette. Elle suit le motif de  */
/* `lieu-extraits` : 16/10, filet de la surface, léger grossissement au       */
/* survol. La ligne se resserre en marge (`210` → `130` / `160`) pour que le  */
/* titre garde sa largeur de lecture.                                        */
/* -------------------------------------------------------------------------- */

function ArticleFil({
  event,
  passe = false,
}: {
  event: EventItem;
  passe?: boolean;
}) {
  const teinteQuand = passe ? "text-[#6b4a38]/65" : "text-[#6b4a38]/80";
  const teinteResume = passe ? "text-[#4a3024]/70" : "text-[#4a3024]/80";
  const teinteOu = passe ? "text-[#6b4a38]/65" : "text-[#6b4a38]/80";

  return (
    <li
      className={`
        group grid grid-cols-1 gap-3.5 border-b py-8 transition-colors duration-300
        md:grid-cols-[130px_1fr_150px] md:items-start md:gap-6
        lg:grid-cols-[160px_1fr_190px] lg:gap-8
        ${
          passe
            ? "border-[#8f5530]/15 hover:bg-[rgb(143_85_48/0.04)]"
            : "border-[#8f5530]/20 hover:bg-[rgb(143_85_48/0.06)]"
        }
      `}
    >
      {/* LA MARGE GAUCHE — le quantième. */}
      <div>
        <span
          className={`block font-revolve text-[1.6rem] leading-none text-or`}
        >
          {event.day}
        </span>

        <p
          className={`mt-2.5 text-[10px] uppercase tracking-[0.22em] ${teinteQuand}`}
        >
          {[event.monthLabel, event.weekday].filter(Boolean).join(" · ")}
        </p>
      </div>

      {/* LE CORPS — la vignette, le titre, puis le récit. */}
      <div className="flex items-start gap-4 lg:gap-6">
        {event.image && (
          <Link
            href={`/events/${event.slug}`}
            className={`
              relative block aspect-[16/10] w-24 shrink-0 overflow-hidden border
              sm:w-32 lg:w-44
              border-[#8f5530]/15
            `}
          >
            <img
              src={event.image}
              alt={event.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          </Link>
        )}

        <div className="min-w-0">
          <Link href={`/events/${event.slug}`} className="block">
            <Display
              as="h3"
              className="transition-colors duration-300 group-hover:text-or"
            >
              {event.title}
            </Display>
          </Link>

          {event.description && (
            <Link href={`/events/${event.slug}`} className="block">
              <p className={`mt-2.5 line-clamp-2 max-w-[560px] ${teinteResume}`}>
                {event.description}
              </p>
            </Link>
          )}
        </div>
      </div>

      {/* LA MARGE DROITE — le lieu et l'heure, alignés au bord. À la main
          (sous `md`), la marge redevient une ligne de texte : une colonne
          étroite ne tient pas deux capitales alignées à droite. */}
      <div
        className={`text-[10px] uppercase leading-[1.9] tracking-[0.2em] ${teinteOu} md:text-right`}
      >
        {event.placeLabel && <p>{event.placeLabel}</p>}

        {event.time && <p className="mt-1.5">{event.time}</p>}
      </div>
    </li>
  );
}

/* -------------------------------------------------------------------------- */
/*                              CHARGEMENT / ERREUR                           */
/* -------------------------------------------------------------------------- */

function EventsSkeleton() {
  return (
    <section className="nubi-shell animate-pulse py-20 md:py-28">
      <div className="mb-14">
        <div className="h-3 w-28 bg-[#3b2117]/10" />
        <div className="mt-6 h-10 w-56 bg-[#3b2117]/10" />
      </div>

      <div className="grid border-t border-[#3b2117]/15 lg:grid-cols-[1.35fr_1fr]">
        <div className="min-h-[300px] bg-[#f4efe9] sm:min-h-[340px] lg:min-h-[420px]" />

        <div className="space-y-4 p-6 pt-8 sm:p-8 lg:py-9 lg:pl-11 lg:pr-9">
          <div className="h-3 w-24 bg-[#3b2117]/10" />
          <div className="h-10 w-3/4 bg-[#3b2117]/10" />
          <div className="h-3 w-full bg-[#3b2117]/10" />
          <div className="h-3 w-2/3 bg-[#3b2117]/10" />
        </div>
      </div>

      <div className="mt-20 md:mt-28">
        <div className="mb-14">
          <div className="h-3 w-28 bg-[#3b2117]/10" />
          <div className="mt-6 h-10 w-40 bg-[#3b2117]/10" />
        </div>

        <div className="border-t border-[#3b2117]/15">
          {[0, 1, 2].map((slot) => (
            <div
              key={slot}
              className="grid grid-cols-1 gap-3.5 border-b border-[#3b2117]/15 py-8 md:grid-cols-[130px_1fr_150px] md:gap-6 lg:grid-cols-[160px_1fr_190px] lg:gap-8"
            >
              <div className="space-y-3">
                <div className="h-6 w-10 bg-[#3b2117]/10" />
                <div className="h-3 w-24 bg-[#3b2117]/10" />
              </div>

              <div className="flex items-start gap-4 lg:gap-6">
                <div className="aspect-[16/10] w-24 shrink-0 bg-[#3b2117]/10 sm:w-32 lg:w-44" />

                <div className="flex-1 space-y-3">
                  <div className="h-6 w-2/3 bg-[#3b2117]/10" />
                  <div className="h-3 w-full max-w-[560px] bg-[#3b2117]/10" />
                </div>
              </div>

              <div className="hidden space-y-3 md:block">
                <div className="ml-auto h-3 w-32 bg-[#3b2117]/10" />
                <div className="ml-auto h-3 w-20 bg-[#3b2117]/10" />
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
      <p className="border border-[#3b2117]/20 px-6 py-5 text-sm text-[#6b4a38]">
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

  /* LOI DU 2026-10-27 (« section dédiée aux événements passés, distincte des
     à venir ») : le calendrier ne se découpe plus par mois codés en dur — il
     se découpe par temps. Ce qui vient de passer ferme la page en
     rétrospective ; ce qui reste à venir garde son fil chronologique. La une
     reste la une et ne se redit dans aucune des deux files.

     LE FIL DU JOURNAL, 2026-11-10 : le groupement par mois de la bande « À
     venir » part avec les cartes. Dans un journal, la date se lit dans la
     marge de chaque article — un sous-titre de mois entre les lignes ne
     ferait que couper le fil. La page garde trois comptes : la une, ce qui
     vient, ce qui a été vécu. */

  /* L'agenda n'est plus filtré (ordre du 2026-10-30) : `liste` est la liste
     telle que la base la publie. Le nom court, parce que « filteredEvents »
     promettait un tri qui n'existe plus. */
  const liste = eventItems ?? [];

  const featuredEvent =
    liste.find((event) => event.featured) ??
    liste[0];

  /* LES UNES — la une de la base d'abord (si elle est encore à venir), puis les
     prochains soirs dans l'ordre du calendrier : six au plus, qui défilent dans
     le fronton. Ce qui s'y lit ne se redit pas dans « À venir ». Si la une est
     déjà passée et que rien ne vient, elle reste seule en fronton. */
  const prochains = liste
    .filter((event) => !event.passed && event.id !== featuredEvent?.id)
    .sort((gauche, droite) => gauche.startsAt - droite.startsAt);

  const unes = [
    ...(featuredEvent && (!featuredEvent.passed || prochains.length === 0)
      ? [featuredEvent]
      : []),
    ...prochains,
  ].slice(0, 6);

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
    <main className="nubi-agenda nubi-journal nubi-jour min-h-screen bg-white text-[#2a1a12]">

      {/* ORDRE DU 2026-10-30 — « retire les lignes séparatrices des sections
          sur la page "à la une" » : les bandes ne portent pas de filet bas
          (`border-b`) et restent détachées par l'air de `py-20` / `py-28`, le
          noir du fronton et de la rétrospective faisant la couture.

          LE JOURNAL, 2026-11-10 : les filets REVIVENT, mais dedans — un filet
          ouvre et ferme chaque article du fil, comme les règles d'un journal
          papier. Ce ne sont plus des séparateurs de sections : les trois
          bandes restent tenues par l'air et leurs surtitres numérotés. */}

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

                <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-[#6b4a38]">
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
                    eyebrow="01 / Calendrier"
                    title="À venir"
                  />

                  <span className="hidden text-[10px] uppercase tracking-[0.25em] text-[#6b4a38]/80 sm:block">
                    {aVenir.length} événement
                    {aVenir.length > 1 ? "s" : ""}
                  </span>
                </div>

                <ol className="border-t border-[#8f5530]/25">
                  {visiblesAVenir.map((event) => (
                    <ArticleFil key={event.id} event={event} />
                  ))}
                </ol>

                {/* Le « voir plus » ouvre le fil entier : un rendez-vous
                    caché derrière un plafond de trois serait sinon
                    injoignable. */}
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
                du plus récent au plus ancien. Le journal du lieu se ferme sur
                son noir de nuit, pleine largeur — l'ivoire y reprend sa
                lumière et les filets s'adoucissent, la même mise en page
                lue sur l'encre. */}
            {visiblesPasses.length > 0 && (
              <section className="nubi-fil-jour bg-white text-[#2a1a12]">
                <div className="nubi-shell py-20 md:py-28">
                  <div className="mb-14 flex items-end justify-between gap-8">
                    <SectionHeading
                      eyebrow="02 / Rétrospective"
                      title="Ce qui a été"
                      accent="vécu"
                    />

                    <span className="hidden text-[10px] uppercase tracking-[0.25em] text-[#6b4a38]/80 sm:block">
                      {passes.length} événement
                      {passes.length > 1 ? "s" : ""}
                    </span>
                  </div>

                  <ol className="border-t border-[#8f5530]/25">
                    {visiblesPasses.map((event) => (
                      <ArticleFil key={event.id} event={event} passe />
                    ))}
                  </ol>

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
                </div>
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
