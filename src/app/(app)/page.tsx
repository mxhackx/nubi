"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight, ArrowRight, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { Cta } from "./components/nubi-ui";
import {
  fetchNews,
  fetchReviews,
  fetchSpaces,
  type ApiNews,
  type ApiReview,
  type ApiSpace,
  type SpaceType,
} from "@/lib/nubi/api";

/* =========================================================
   WORLDS — libellés locaux, description et image depuis la base
========================================================= */

/* Chaque univers a sa propre couleur de lieu : le bleu de la mer, le rouge
   des tables, le violet de la piste. Elle ne se montre que sur la reponse au
   survol de « Decouvrir », jamais a l'etat repose.

   L'ordre de visite est celui du lieu : on commence dehors. Les trois
   largeurs (`col-span-4`, `-3`, `-5`) restent attachees au emplacement dans
   la rangee, pas a l'univers — la silhouette de la bande ne bouge pas quand
   le contenu tourne, seule la tete de liste change. */

const worldLabels: {
  number: string;
  type: SpaceType;
  title: string;
  subtitle: string;
  href: string;
  className: string;
  tone: string;
  fallbackImage: string;
}[] = [
  {
    number: "01",
    type: "TERRASSE",
    title: "LES TERRASSES",
    subtitle: "AIR · LUMIÈRE · COCKTAILS",
    href: "/terrasse",
    className: "md:col-span-4",
    tone: "group-hover:text-ciel-clair",
    fallbackImage: NUBI_IMAGES.terrasseCabanesAlignees,
  },
  {
    number: "02",
    type: "RESTAURANT",
    title: "LE RESTAURANT GASTRONOMIQUE",
    subtitle: "GASTRONOMIE",
    href: "/restaurant",
    className: "md:col-span-3",
    tone: "group-hover:text-rouge-clair",
    fallbackImage: NUBI_IMAGES.evenementGrandeTable,
  },
  {
    number: "03",
    type: "BOITE",
    title: "LA BOÎTE DE NUIT",
    subtitle: "MUSIC · ENERGY · MOVEMENT",
    href: "/club",
    className: "md:col-span-5",
    tone: "group-hover:text-violet-clair",
    fallbackImage: NUBI_IMAGES.salleNeonEscaliers,
  },
];

/* =========================================================
   RENDEZ-VOUS — les libellés de date suivent le fuseau du lieu
========================================================= */

const TIME_ZONE = "Africa/Porto-Novo";

const dayFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  day: "numeric",
});

const shortMonthFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  month: "short",
});

const publishedTime = (news: ApiNews) =>
  news.publishedAt ? new Date(news.publishedAt).getTime() : 0;

function toHomeEvent(news: ApiNews) {
  const datedAt = news.eventStartAt ?? news.publishedAt;
  const date = datedAt ? new Date(datedAt) : null;

  return {
    slug: news.slug,
    date: date ? dayFormatter.format(date) : "",
    month: date
      ? shortMonthFormatter.format(date).replace(".", "").toUpperCase()
      : "",
    title: news.title.toUpperCase(),
    category: (news.category ?? "").toUpperCase(),
    description: news.excerpt ?? "",
    image: news.image?.url ?? "",
  };
}

/* =========================================================
   EVENTS SECTION
========================================================= */

export function EventsSection() {
  const [news, setNews] = useState<ApiNews[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchNews()
      .then((result) => {
        if (!cancelled) setNews(result);
      })
      .catch(() => {
        if (!cancelled) setNews([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* Les vedettes ouvrent le bal, puis les rendez-vous les plus récents. */
  const upcomingEvents = useMemo(() => {
    const sorted = [...(news ?? [])].sort(
      (left, right) => publishedTime(right) - publishedTime(left)
    );

    return [
      ...sorted.filter((item) => item.featured),
      ...sorted.filter((item) => !item.featured),
    ]
      .slice(0, 3)
      .map(toHomeEvent);
  }, [news]);

  return (
    <section
      id="events"
      className="
        nubi-jour
        nubi-bleu
        relative overflow-hidden
        bg-blanc
        px-6 py-28
        md:px-12 md:py-40
        lg:px-20
      "
    >
      {/* ATMOSPHERE — la bande est de jour, ses nappes prennent donc les
          valeurs de jour. Le bleu profond y répond toujours, et la seconde
          nappe n'est plus le violet du néon en pleine puissance mais son
          alliage avec l'argent : sur le marbre, une vapeur de métal se lit
          mieux qu'une nappe pourpre. C'est la couleur secondaire du lieu,
          pas sa griffe — les surtitres et les liens gardent le néon. */}

      <div
        className="
          pointer-events-none absolute
          -left-40 top-1/3
          h-[500px] w-[500px]
          rounded-full
          bg-lumiere/[0.09]
          blur-[160px]
        "
      />

      <div
        className="
          pointer-events-none absolute
          right-[-20%] bottom-[-30%]
          h-[600px] w-[600px]
          rounded-full
          bg-argent-violet-profond/[0.1]
          blur-[180px]
        "
      />

      {/* `text-noir` est le déclencheur : c'est lui qui rend les rôles `or` et
          `lumiere` à leur valeur de jour dans toute la bande. */}

      <div className="relative mx-auto max-w-[1500px] text-noir">

        {/* HEADER */}

        <div className="mb-20 grid gap-10 md:grid-cols-12 md:items-end">

          <div className="md:col-span-7">

            <span className="text-[10px] uppercase tracking-[0.4em] text-or">
              01 / Events
            </span>

            <h2
              className="
                mt-7 font-revolve
                text-5xl leading-[0.85]
                md:text-7xl
                lg:text-[8rem]
              "
            >
              WHAT&apos;S
              <br />
              <span className="text-ivoire/45">
                HAPPENING.
              </span>
            </h2>

          </div>

          <div className="md:col-span-4 md:col-start-9">

            <p className="max-w-sm text-sm leading-7 text-encre/70">
              Des nuits particulières, des artistes, des performances
              et des rendez-vous qui donnent un autre rythme à <span className="font-revolve">NUBI</span>.
            </p>

            <Link
              href="/blog"
              className="
                mt-7 inline-flex items-center gap-3
                text-[10px] uppercase
                tracking-[0.25em]
                text-encre/75
                transition-colors
                hover:text-or
              "
            >
              Tous les événements

              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

          </div>
        </div>

        {/* EVENTS */}

        <div className="divide-y divide-ivoire/[0.08] border-y border-ivoire/[0.08]">

          {upcomingEvents.map((event, index) => {
            /* Sur mobile, le visuel est montré — il ne se cache plus — et il
               passe tour à tour à droite puis à gauche : la liste respire au
               lieu de défiler en pile identique. Sur PC, l'ordre reste
               date · image · texte · flèche, image à gauche comme avant. */
            const imageADroite = index % 2 === 0;
            const colonneImage = imageADroite ? "col-start-2" : "col-start-1";
            const colonneTexte = imageADroite ? "col-start-1" : "col-start-2";

            return (
            <Link
              href={`/events/${event.slug}`}
              key={event.slug}
              className="group block"
            >
              <article
                className="
                  grid grid-cols-2 gap-x-6 gap-y-5 py-8
                  transition-all duration-500
                  md:grid-cols-[110px_1fr_1.2fr_auto]
                  md:items-center
                  md:gap-8
                  md:py-10
                "
              >

                {/* DATE */}

                <div
                  className={`
                    flex items-end gap-2
                    ${colonneTexte} row-start-1
                    md:col-start-auto md:block md:row-start-auto
                  `}
                >

                  <span
                    className="
                      font-revolve
                      text-5xl leading-none
                      text-ivoire
                      md:text-6xl
                    "
                  >
                    {event.date}
                  </span>

                  <span className="text-[10px] tracking-[0.25em] text-or md:mt-2 md:block">
                    {event.month}
                  </span>

                </div>

                {/* IMAGE */}

                {event.image && (
                <div
                  className={`
                    relative row-start-1 row-span-3 ${colonneImage}
                    block min-h-[124px] overflow-hidden
                    md:col-start-auto md:aspect-[16/9]
                    md:min-h-0 md:row-span-1 md:row-start-auto
                  `}
                >

                  <img
                    src={event.image}
                    alt={event.title}
                    className="
                      h-full w-full object-cover
                      saturate-[0.8]
                      brightness-[0.8]
                      transition-all duration-700
                      group-hover:scale-105
                      group-hover:saturate-100
                      group-hover:brightness-100
                    "
                  />

                  <div className="absolute inset-0 bg-noir/20 transition-colors duration-500 group-hover:bg-noir/5" />

                </div>
                )}

                {/* TEXT */}

                <div
                  className={`${colonneTexte} row-start-2 md:col-start-auto md:row-start-auto`}
                >

                  <span className="text-[9px] uppercase tracking-[0.3em] text-or">
                    {event.category}
                  </span>

                  <h3
                    className="
                      mt-3 font-revolve
                      text-3xl leading-none
                      md:text-4xl
                    "
                  >
                    {event.title}
                  </h3>

                  <p className="mt-4 max-w-md text-xs leading-6 text-encre/70">
                    {event.description}
                  </p>

                </div>

                {/* ARROW */}

                <div
                  className={`
                    flex h-11 w-11
                    items-center justify-center
                    border border-encre/15
                    text-encre/60
                    transition-all duration-500
                    group-hover:border-or
                    group-hover:bg-or
                    group-hover:text-blanc
                    ${colonneTexte} row-start-3
                    md:col-start-auto md:row-start-auto
                  `}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </div>

              </article>
            </Link>
            );
          })}

        </div>
      </div>
    </section>
  );
}

/* =========================================================
   AVIS
========================================================= */

function toTestimonial(review: ApiReview) {
  return {
    id: review.id,
    quote: review.content,
    author: review.name,
    type: review.space?.name ? `Visite · ${review.space.name}` : "Visite",

    /* Les avis de la maison se notent quatre ou cinq : en dessous, ce
       n'est pas un avis que l'on affiche, c'est une réserve. */
    stars: Math.min(5, Math.max(4, Math.round(review.rating ?? 5))),
  };
}

export function ReviewsSection() {
  const [testimonials, setTestimonials] = useState<
    ReturnType<typeof toTestimonial>[] | null
  >(null);

  const [activeReview, setActiveReview] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchReviews()
      .then((reviews) => {
        if (!cancelled) setTestimonials(reviews.map(toTestimonial));
      })
      .catch(() => {
        if (!cancelled) setTestimonials([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const total = testimonials?.length ?? 0;

  /* La loi est nette : pas d'avis, pas de bande. Un « THEY FELT IT. »
     posé au-dessus du vide serait une promesse sans réponse. */
  if (testimonials !== null && total === 0) {
    return null;
  }

  /* Le reste n'est pas un affichage : une fenêtre qui glisse. Le modulo
    tient le doigt juste — si la base rendait moins d'avis qu'on en a
    parcourus, on repart au premier plutôt que dans le vide. */
  const active = total > 0 ? activeReview % total : 0;

  const slide = (step: number) => {
    if (total < 2) {
      return;
    }

    setActiveReview((current) => (current + step + total) % total);
  };

  return (
    <section
      id="reviews"
      className="
        relative overflow-hidden
        bg-nuit
        px-6 py-32
        text-ivoire
        md:px-12 md:py-44
        lg:px-20
      "
    >

      {/* SOFT LIGHT */}

      <div
        className="
          pointer-events-none absolute
          left-1/2 top-1/2
          h-[600px] w-[600px]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-lumiere/[0.035]
          blur-[140px]
        "
      />

      {/* BOTANICAL SHAPE */}

      <div
        className="
          pointer-events-none absolute
          right-[8%] top-[12%]
          h-[420px] w-[220px]
          rotate-[28deg]
          rounded-[50%]
          border border-ivoire/[0.04]
          bg-ivoire/[0.01]
        "
      />

      <div
        className="
          pointer-events-none absolute
          right-[14%] top-[18%]
          h-[330px] w-[160px]
          rotate-[28deg]
          rounded-[50%]
          border border-metal/[0.1]
        "
      />

      <div className="relative mx-auto max-w-[1300px]">

        {/* HEADER */}

        <div className="text-center">

          <span className="text-[10px] uppercase tracking-[0.4em] text-lumiere">
            05 / Avis
          </span>

          <h2
            className="
              mt-7 font-revolve
              text-5xl leading-[0.85]
              md:text-7xl
              lg:text-[8rem]
            "
          >
            THEY
            <br />
            <span className="text-metal/40">
              FELT IT.
            </span>
          </h2>

        </div>

        {/* LA GLISSIÈRE

           Un avis à la fois, mais tous à portée : les vignettes restent dans
           le document et dans l'ordre du rail, seule la fenêtre glisse. La
           hauteur du rail suit la vignette la plus longue, donc rien ne saute
           sous le lecteur quand on passe d'une phrase de deux lignes à une
           phrase de cinq. Le rognage est porté par le parent, jamais par le
           rail : rogné sur lui-même, il ne resterait rien à faire glisser. */}

        {testimonials === null && (
          <div className="mx-auto mt-20 max-w-3xl animate-pulse space-y-5 md:mt-28">
            <div className="mx-auto h-7 w-full bg-ivoire/10" />
            <div className="mx-auto h-7 w-4/5 bg-ivoire/10" />
            <div className="mx-auto h-3 w-28 bg-ivoire/10" />
          </div>
        )}

        {total > 0 && (
          <div
            className="mx-auto mt-20 max-w-5xl overflow-hidden md:mt-28"
            aria-live="polite"
          >
            <div
              className="nubi-glisse"
              style={{ translate: `${-active * 100}% 0` }}
            >
              {(testimonials ?? []).map((item, index) => (
                <figure
                  key={item.id}
                  className="w-full flex-none px-2 text-center md:px-8"
                  aria-hidden={index !== active}
                >
                  <div className="mb-10 font-serif text-7xl leading-none text-metal/60">
                    “
                  </div>

                  <blockquote
                    className="
                      font-revolve
                      text-3xl leading-[1.1]
                      md:text-5xl
                      lg:text-6xl
                    "
                  >
                    {item.quote}
                  </blockquote>

                  <figcaption className="mt-10">

                    <p className="text-xs uppercase tracking-[0.25em] text-ivoire/80">
                      {item.author}
                    </p>

                    <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                      {item.type}
                    </p>

                    {/* Les étoiles de l'avis, dans la couleur du lieu. */}

                    <div className="mt-6 flex items-center justify-center gap-2">
                      {Array.from({ length: 5 }, (_, starIndex) => {
                        const filled = starIndex < item.stars;

                        return (
                          <Star
                            key={starIndex}
                            aria-hidden="true"
                            fill={filled ? "currentColor" : "none"}
                            strokeWidth={1.2}
                            className={`h-3.5 w-3.5 ${
                              filled ? "text-or" : "text-ivoire/25"
                            }`}
                          />
                        );
                      })}

                      <span className="ml-3 text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
                        {item.stars},0 / 5
                      </span>

                      <span className="sr-only">
                        {`Note : ${item.stars} sur 5`}
                      </span>
                    </div>

                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        {/* NAVIGATION

           Deux glyphes de chaque côté des traits, et rien d'autre : ils
           répondent par la couleur seule, jamais par un fond ni un cercle.
           Les traits restent le index direct -- une vignette cachée par la
           glissière ne doit pas devenir inaccessible. Un tour sur soi-même :
           après le dernier avis vient le premier, donc aucun des deux boutons
           n'a jamais besoin d'être grisé. */}

        {total > 1 && (
          <div className="mt-16 flex items-center justify-center gap-6 md:gap-10">

            <button
              type="button"
              onClick={() => slide(-1)}
              aria-label="Avis précédent"
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                font-revolve text-xl leading-none
                text-ivoire/60
                transition-colors duration-500
                hover:text-or
                focus-visible:text-or
              "
            >
              <span aria-hidden="true">&lt;</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-3">

              {(testimonials ?? []).map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveReview(index)}
                  aria-label={`Avis ${index + 1} sur ${total}`}
                  aria-current={index === active ? "true" : undefined}
                  className={`
                    h-px transition-all duration-500
                    ${
                      index === active
                        ? "w-16 bg-or"
                        : "w-8 bg-ivoire/20 hover:bg-ivoire/40"
                    }
                  `}
                />
              ))}

            </div>

            <button
              type="button"
              onClick={() => slide(1)}
              aria-label="Avis suivant"
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                font-revolve text-xl leading-none
                text-ivoire/60
                transition-colors duration-500
                hover:text-or
                focus-visible:text-or
              "
            >
              <span aria-hidden="true">&gt;</span>
            </button>

          </div>
        )}

        {/* BOTTOM TEXT */}

        <div className="mt-20 flex justify-center">

          <p className="max-w-md text-center text-xs leading-6 text-ivoire/60">
            Une expérience se raconte rarement en quelques mots.
            Merci à celles et ceux qui viennent vivre <span className="font-revolve">NUBI</span>.
          </p>

        </div>

      </div>
    </section>
  );
}

/* =========================================================
   HOME
========================================================= */

export default function NubiHome() {
  const [spaces, setSpaces] = useState<ApiSpace[]>([]);

  useEffect(() => {
    let cancelled = false;

    fetchSpaces()
      .then((result) => {
        if (!cancelled) setSpaces(result);
      })
      .catch(() => {
        if (!cancelled) setSpaces([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const worldCards = useMemo(
    () =>
      worldLabels.map((label) => {
        const space = spaces.find((item) => item.type === label.type);

        return {
          ...label,
          description: space?.shortDescription ?? "",
          image: space?.image?.url ?? label.fallbackImage,
        };
      }),
    [spaces]
  );

  return (
    <main className="overflow-x-hidden bg-noir text-ivoire">

      {/* =========================================================
          GLOBAL ATMOSPHERE
      ========================================================= */}

      <div className="pointer-events-none fixed inset-0 z-[60] opacity-[0.025] mix-blend-screen">
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.7'/%3E%3C/svg%3E\")",
          }}
        />
      </div>


      {/* =========================================================
          HERO
      ========================================================= */}

      <section className="relative min-h-screen overflow-hidden bg-noir">

        {/* BACKGROUND IMAGE */}

        <div className="absolute inset-0">

          <img
            src={NUBI_IMAGES.facadeNuitLarge}
            alt=""
            className="
              h-full w-full object-cover
              scale-[1.08]
              opacity-40
              saturate-[0.75]
            "
          />

          {/* CINEMATIC GRADIENT */}

          <div className="absolute inset-0 bg-gradient-to-b from-noir/90 via-noir/35 to-noir" />

          {/* BOTANICAL GREEN */}

          <div
            className="
              absolute
              -left-[15%] top-[25%]
              h-[550px] w-[550px]
              rounded-full
              bg-metal-violet/25
              blur-[170px]
            "
          />

          {/* AMBER LIGHT */}

          <div
            className="
              absolute
              -right-[10%] top-[20%]
              h-[500px] w-[500px]
              rounded-full
              bg-metal-violet/[0.13]
              blur-[170px]
            "
          />

          {/* WARM FOG */}

          <div
            className="
              absolute bottom-0 left-[-10%]
              h-[35%] w-[120%]
              bg-ivoire/[0.035]
              blur-[90px]
            "
          />

        </div>

        {/* THIN VERTICAL LINE */}

        <div className="absolute bottom-0 left-1/2 hidden h-28 w-px bg-ivoire/15 md:block" />

        <div
          className="
            relative z-10
            flex min-h-screen
            flex-col justify-between
            px-6 pb-10 pt-36
            md:px-12 md:pt-44
            lg:px-20
          "
        >

          {/* Le bloc de tete prend toute la hauteur restante : c'est ce qui
              fait descendre les deux portes en bas de scene tant que la largeur
              ne permet pas de les caler contre le mot. A partir de 1280 px la
              colonne droite s'ouvre — 19 rem au minimum, 18 vw ensuite, 24 rem
              au plafond : le mot l'occupe presque tout entier avant 1280, et un
              bouton pose sur une lettre n'est plus un bouton. Les deux y
              tiennent, empilees et egales de largeur, a mi-hauteur du bloc, et
              la colonne grandit avec l'ecran au lieu de rester a sa taille
              minimale sur un moniteur. */}
          <div className="flex flex-1 flex-col xl:grid xl:grid-cols-[minmax(0,1fr)_clamp(19rem,18vw,24rem)] xl:content-start xl:items-start xl:gap-x-16">

            <div className="mb-8 flex items-center gap-4 xl:col-span-2 xl:row-start-1">

              <span className="h-px w-12 bg-metal" />

              <span className="text-[10px] uppercase tracking-[0.35em] text-metal/70">
                Cotonou · Route des Pêches · Bénin
              </span>

            </div>

            <h1
              className="
                font-revolve
                text-[26vw]
                leading-[0.68]
                tracking-[-0.045em]
                text-ivoire
                md:text-[22vw]
                xl:col-start-1
                xl:row-start-2
              "
            >
              NUBI
            </h1>

            <div className="mt-12 max-w-xl md:ml-[8vw] xl:col-start-1 xl:row-start-3">

              <p className="text-[11px] uppercase tracking-[0.3em] text-or">
                Urban · Gastronomy · Nightlife
              </p>

              <p className="mt-6 text-base leading-8 text-ivoire-eteint/70 md:text-lg">
                Un lieu qui change avec la lumière.
                <br />
                Trois univers, une même expérience.
              </p>

            </div>

            {/* Les deux portes prennent toute la place qu'on leur offre, à
                toutes les largeurs : `w-full` dans le pas `lg`, donc empilées
                elles remplissent la gouttière, et de côté à partir de 640 px
                elles se la partagent exactement à moitié (deux enfants en
                `width:100%` dans une rangée flex se réduisent également). La
                différence entre elles se fait par la MATIÈRE, jamais par une
                couleur de plus — « réserver » est posé en pleine couleur,
                exactement l'état que le survol accorde à l'autre ; « voir la
                carte » reste en glace frugale et monte vers ce même plein sous
                la main. Une teinte de plus ici serait une quatrième matière,
                pas une hiérarchie. */}
            <div className="mt-auto flex w-full flex-col gap-4 pt-12 sm:flex-row sm:gap-5 xl:col-start-2 xl:row-span-2 xl:row-start-2 xl:mt-0 xl:flex-col xl:self-center xl:pt-0">
              <Cta href="/book" variant="pleine" size="lg">
                Réserver une table
              </Cta>

              <Cta href="/carte" variant="outline" size="lg">
                Voir la carte
              </Cta>
            </div>
          </div>

          {/* `mt-10` : sur mobile, les deux portes sont poussees en bas du bloc
              par `mt-auto` et colleraient au lien « Explorer » sans ce souffle. */}
          <div className="mt-10 flex items-end justify-between">

            <div
              className="
                hidden max-w-xs
                text-[11px] uppercase
                leading-6 tracking-[0.18em]
                text-ivoire-eteint/45
                md:block
              "
            >
              Terrasses
              <br />
              Gastronomie
              <br />
              Nightlife
            </div>

            <a
              href="#worlds"
              className="
                group flex items-center gap-4
                text-[10px] uppercase
                tracking-[0.28em]
                text-ivoire-eteint
              "
            >
              Explorer

              <span
                className="
                  flex h-11 w-11
                  items-center justify-center
                  border border-ivoire/20
                  transition-all duration-500
                  group-hover:border-or
                  group-hover:bg-or
                  group-hover:text-noir
                "
              >
                <ArrowDown size={15} />
              </span>
            </a>

          </div>
        </div>
      </section>

      {/* =========================================================
          EVENTS — le premier rendez-vous, pas le dernier mot
      ========================================================= */}

      <EventsSection />

      {/* =========================================================
          INTRO
      ========================================================= */}

      <section
        id="nubi"
        className="
          relative overflow-hidden
          nubi-couture
          bg-ivoire
          px-6 py-32
          text-noir
          md:px-12 md:py-48
          lg:px-20
        "
      >

        {/* BOTANICAL SHAPE */}

        <div
          className="
            pointer-events-none absolute
            -right-20 top-1/2
            h-[450px] w-[300px]
            rotate-[25deg]
            rounded-[50%]
            border border-metal/[0.1]
            bg-metal/[0.03]
          "
        />

        <div
          className="
            pointer-events-none absolute
            -right-40 top-[35%]
            h-[350px] w-[350px]
            rounded-full
            bg-metal-violet/[0.08]
            blur-[120px]
          "
        />

        <div className="mx-auto max-w-[1400px]">

          <div className="grid gap-20 md:grid-cols-12">

            <div className="md:col-span-3">

              <span className="text-[10px] uppercase tracking-[0.35em] text-or">
                02 / NUBI
              </span>

            </div>

            <div className="md:col-span-8 md:col-start-5">

              <h2
                className="
                  font-revolve
                  text-5xl leading-[0.9]
                  text-noir
                  md:text-7xl
                  lg:text-[7rem]
                "
              >
                THREE WORLDS.
                <br />
                <span className="text-noir/55">
                  ONE EXPERIENCE.
                </span>
              </h2>

              <p
                className="
                  mt-12 max-w-2xl
                  text-base leading-8
                  text-noir/60
                  md:text-lg
                "
              >
                NUBI est un espace qui refuse de rester immobile.
                La table, la terrasse et la nuit possèdent chacun leur
                propre rythme. Trois expériences différentes réunies
                par une même identité.
              </p>

            </div>

          </div>
        </div>
      </section>

      {/* =========================================================
          WORLDS
      ========================================================= */}

      {/* La bande des espaces n'est plus un bloc de nuit pose entre deux
          jours : elle est le passage lui-meme. `.nubi-voile-descente` s'ouvre
          sur le blanc exact de la page du dessus -- la couture devient
          invisible --, y laisse arriver le bleu par une touche, puis descend
          sans palier jusqu'a l'encre de la bande du dessous. Le surtitrage
          est ecrit sur ce jour : `nubi-jour` rend l'ivoire a l'encre et
          `text-noir` donne a l'accent sa valeur profonde. Plus bas, sur la
          nuit, les cartes reprennent d'elles-memes les valeurs de l'encre. */}

      <section
        id="worlds"
        className="
          relative
          overflow-hidden
          nubi-couture
          nubi-voile-descente
          px-6 py-28
          md:px-12 md:py-40
          lg:px-20
        "
      >

        <div className="relative mx-auto max-w-[1500px]">

          <div
            className="
              nubi-jour text-noir
              mb-24 flex flex-col gap-6
              md:flex-row md:items-end md:justify-between
            "
          >

            <div>

              <span className="text-[10px] uppercase tracking-[0.35em] text-or">
                The experiences
              </span>

              <h2
                className="
                  mt-6 font-revolve
                  text-5xl leading-[0.9]
                  text-ivoire
                  md:text-7xl
                "
              >
                ENTER
                <br />
                <span className="text-ivoire/60">
                  NUBI.
                </span>
              </h2>

            </div>

            <p className="max-w-sm text-xs leading-7 text-ivoire/75">
              Trois espaces. Trois atmosphères.
              Une destination qui ne ressemble à aucune autre.
            </p>

          </div>

          {/* Trois planches inegales, comme les trois temps du lieu, mais
            calees sur une seule rangee et boutees au meme pied : le
            decalage se fait par la taille, plus par la marge. La
            variante précédente — 7 puis 5 décalé de 128 px puis 8 poussé
            à droite — laissait deux trouées vides, une sous la terrasse
            et une a gauche de la boite. Leurs pieds alignés, les trois
            cadres montent en cascade du dehors vers la piste sans jamais
            ouvrir de blanc. */}

          <div className="grid gap-6 md:grid-cols-12 md:items-end md:gap-8">

            {worldCards.map((world) => (
              <Link
                href={world.href}
                key={world.title}
                className={`group block ${world.className}`}
              >
                <article>

                  <div className="relative aspect-[4/5] overflow-hidden md:aspect-[4/5]">

                    <img
                      src={world.image}
                      alt={world.title}
                      className="
                        h-full w-full object-cover
                        saturate-[0.8]
                        brightness-[0.8]
                        transition-all duration-[1200ms]
                        group-hover:scale-[1.06]
                        group-hover:saturate-100
                        group-hover:brightness-100
                      "
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-noir via-transparent to-noir/10" />

                    {/* GOLD TOP DETAIL */}

                    <div className="absolute left-5 top-5 flex items-center gap-3 md:left-7 md:top-7">

                      <span className="text-[10px] tracking-[0.25em] text-metal/70">
                        {world.number}
                      </span>

                      <span className="h-px w-8 bg-metal" />

                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">

                      <span className="text-[9px] uppercase tracking-[0.28em] text-ivoire/55">
                        {world.subtitle}
                      </span>

                      {/* Les noms des trois univers sont longs : l'echelle du
                          titre se regle donc au viseur plutot qu'a deux
                          crans fixes, pour que « LE RESTAURANT
                          GASTRONOMIQUE » tienne sans manger la photo. */}

                      <h3
                        className="
                          mt-4 font-revolve
                          text-[clamp(1.9rem,3.4vw,3.4rem)]
                          leading-[0.94]
                          tracking-[-0.02em]
                        "
                      >
                        {world.title}
                      </h3>

                      {world.description && (
                      <p className="mt-5 max-w-md text-xs leading-6 text-ivoire-eteint/60">
                        {world.description}
                      </p>
                      )}

                      {/* « Decouvrir » prend la couleur du lieu survole : le
                          bleu de la mer, le rouge des tables, le violet de la
                          piste. Au repose, la ligne reste ivoire. */}

                      <div
                        className={`
                          mt-7 flex items-center gap-3
                          text-[9px] uppercase
                          tracking-[0.25em]
                          text-ivoire-eteint/65
                          transition-colors
                          ${world.tone}
                        `}
                      >
                        Découvrir

                        <ArrowUpRight
                          size={14}
                          className="
                            transition-transform duration-500
                            group-hover:translate-x-1
                            group-hover:-translate-y-1
                          "
                        />
                      </div>

                    </div>

                  </div>

                </article>
              </Link>
            ))}

          </div>
        </div>
      </section>

      {/* =========================================================
          CRYSTAL / STATEMENT
      ========================================================= */}

      <section className="relative min-h-[90vh] overflow-hidden bg-noir">

        {/* ABSTRACT BOTANICAL FORM */}

        <div
          className="
            absolute left-1/2 top-1/2
            h-[500px] w-[280px]
            -translate-x-1/2
            -translate-y-1/2
            rotate-[25deg]
            rounded-[50%]
            border border-ivoire/[0.07]
            bg-gradient-to-br
            from-ivoire/[0.05]
            via-transparent
            to-or/[0.08]
            shadow-[0_0_120px_rgba(212,164,75,0.04)]
          "
        />

        <div
          className="
            absolute left-1/2 top-1/2
            h-[350px] w-[120px]
            -translate-x-1/2
            -translate-y-1/2
            rotate-[25deg]
            rounded-[50%]
            border border-ivoire/[0.07]
          "
        />

        {/* WARM GLOW */}

        <div
          className="
            absolute left-1/2 top-1/2
            h-[700px] w-[700px]
            -translate-x-1/2
            -translate-y-1/2
            rounded-full
            bg-metal-violet/[0.07]
            blur-[160px]
          "
        />

        {/* GREEN GLOW */}

        <div
          className="
            absolute left-[15%] top-[25%]
            h-[400px] w-[400px]
            rounded-full
            bg-metal-violet/25
            blur-[150px]
          "
        />

        <div className="relative z-10 flex min-h-[90vh] items-center justify-center px-6 text-center">

          <div>

            <span className="text-[10px] uppercase tracking-[0.4em] text-or">
              04 / Nuit
            </span>

            <h2
              className="
                mt-8 font-revolve
                text-6xl leading-[0.82]
                md:text-8xl
                lg:text-[10rem]
              "
            >
              FEEL
              <br />
              <span className="text-metal/40">
                THE
              </span>
              <br />
              NIGHT.
            </h2>

          </div>

        </div>
      </section>

      {/* =========================================================
          REVIEWS
      ========================================================= */}

      <ReviewsSection />

      {/* =========================================================
          FINAL CTA
      ========================================================= */}

      <section
        id="contact"
        className="
          bg-noir
          px-6 py-32
          md:px-12 md:py-44
          lg:px-20
        "
      >

        <div className="mx-auto max-w-[1400px]">

          <div className="border-t border-ivoire/[0.08] pt-12 md:pt-16">

            <span className="text-[10px] uppercase tracking-[0.4em] text-or">
              Your next experience
            </span>

            <div className="mt-10 flex flex-col justify-between gap-14 md:flex-row md:items-end">

              <h2
                className="
                  font-revolve
                  text-6xl leading-[0.82]
                  text-ivoire
                  md:text-8xl
                  lg:text-[9rem]
                "
              >
                ENTER
                <br />
                <span className="text-metal/40">
                  NUBI.
                </span>
              </h2>

              <div>

                <p className="mb-7 max-w-sm text-sm leading-7 text-ivoire-eteint/50">
                  Choisissez votre univers.
                  Les terrasses, le restaurant gastronomique ou la boîte de
                  nuit.
                </p>

                <Link
                  href="/book"
                  className="
                    nubi-bouton
                    group inline-flex items-center gap-5
                    px-7 py-5
                    text-[10px] uppercase
                    tracking-[0.25em]
                  "
                >
                  Réserver

                  <ArrowUpRight
                    size={16}
                    className="
                      transition-transform
                      group-hover:translate-x-1
                      group-hover:-translate-y-1
                    "
                  />
                </Link>

              </div>

            </div>
          </div>
        </div>
      </section>

    </main>
  );
}