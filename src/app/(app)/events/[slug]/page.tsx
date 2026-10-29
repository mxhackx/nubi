"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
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
import { surInscription } from "@/lib/nubi/inscriptions";
import { InscriptionEvenement } from "../../components/inscription-evenement";
import {
  Display,
  Eyebrow,
  LogoDeMarque,
  PageHero,
  ReserveBanner,
  SectionHeading,
} from "../../components/nubi-ui";

/* -------------------------------------------------------------------------- */
/*                              EVENT DETAIL                                  */
/* -------------------------------------------------------------------------- */

const TIME_ZONE = "Africa/Porto-Novo";

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dayFormat = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  day: "numeric",
});

const shortMonthFormat = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  month: "short",
});

const timeFormat = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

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

function toEventDetail(news: ApiNews): EventDetail {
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
    date: date ? dateFormat.format(date) : "",
    day: date ? dayFormat.format(date) : "",
    month: date
      ? shortMonthFormat.format(date).replace(".", "").toUpperCase()
      : "",
    time: startsAt
      ? endsAt
        ? `${timeFormat.format(startsAt)} — ${timeFormat.format(endsAt)}`
        : timeFormat.format(startsAt)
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
    <main className="nubi-agenda nubi-jour min-h-screen bg-blanc text-encre">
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
    <main className="nubi-agenda nubi-jour min-h-screen bg-blanc text-encre">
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

  const [event, setEvent] = useState<EventDetail | null>(null);
  /* La donnée brute de la soirée, gardée à côté du détail mis en forme :
     l'inscription se juge sur la rubrique et la date (`surInscription`),
     pas sur les chaînes déjà formatées. */
  const [source, setSource] = useState<ApiNews | null>(null);
  const [related, setRelated] = useState<ApiNews[]>([]);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchNewsBySlug(slug)
      .then((news) => {
        if (!cancelled) {
          setSource(news);
          setEvent(toEventDetail(news));
        }
      })
      .catch((reason: unknown) => {
        if (cancelled) return;

        const message =
          reason instanceof Error ? reason.message : "Erreur inattendue.";

        if (reason instanceof ApiError && message.includes("introuvable")) {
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
  }, [slug]);

  if (missing) {
    return (
      <main className="nubi-agenda nubi-jour min-h-screen bg-blanc text-encre">
        <section className="nubi-shell py-24">
          <Eyebrow className="mb-8">À la une</Eyebrow>

          <h1 className="font-revolve text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.9] tracking-[-0.03em]">
            Ce rendez-vous est <span className="text-or">passé.</span>
          </h1>

          <p className="mt-6 max-w-md text-sm leading-7 text-ivoire/50">
            Cette actualité n&apos;est plus publiée. Tous les rendez-vous du
            NUBI restent visibles sur la page à la une.
          </p>

          <Link
            href="/blog"
            className="nubi-bouton nubi-bouton-fruste mt-10 inline-flex items-center gap-3 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em]"
          >
            <ArrowLeft size={14} />
            Toutes les actualités
          </Link>
        </section>
      </main>
    );
  }

  if (error) return <EventError message={error} />;
  if (!event) return <EventSkeleton />;

  /* « Certains événements » : la règle est celle de `surInscription`, et
     la route d'inscription la rejoue de son côté. Le fronton ne propose
     donc l'inscription que là où elle existe vraiment. */
  const inscriptionOuverte = source ? surInscription(source) : false;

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
    <main className="nubi-agenda nubi-jour min-h-screen bg-blanc text-encre">
      <PageHero
        image={event.heroImage}
        alt={`L'image de l'événement « ${event.title} » au NUBI`}
        eyebrow={`${event.category} · ${event.date}`}
        title={event.title}
        lead={event.subtitle}
        cta={inscriptionOuverte ? "S'inscrire" : "Nous trouver"}
        ctaHref={inscriptionOuverte ? "#inscription" : "/contact"}
        footer={
          <>
            <Link
              href="/events"
              className="flex items-center gap-2 transition-colors hover:text-or"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Tous les événements
            </Link>

            <span>{event.time}</span>
          </>
        }
      />

      <section className="nubi-shell border-b border-ivoire/10 py-24 md:py-32">
        <div className="mb-16">
          <SectionHeading
            eyebrow={`${event.day} ${event.month} · ${event.category}`}
            title="L'expérience"
            accent={<LogoDeMarque />}
          />
        </div>

        <div className="grid items-center gap-10 md:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden bg-noir-profond md:aspect-auto md:h-[430px]">
            <img
              src={event.sideImageLeft}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>

          <div className="max-w-2xl">
            <Eyebrow className="mb-8">
              Le moment
            </Eyebrow>

            <p className="text-sm leading-7 text-ivoire/50">
              {event.description[0]}
            </p>
          </div>
        </div>

        <div className="mt-16 grid items-center gap-10 md:mt-20 md:grid-cols-[1.28fr_0.72fr] lg:gap-16">
          <div className="order-2 max-w-2xl md:order-1">
            <Eyebrow className="mb-8">
              L&apos;ambiance
            </Eyebrow>

            <p className="text-sm leading-7 text-ivoire/50">
              {event.description[1]}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-ivoire/10 pt-6 text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
              <span className="flex items-center gap-3 text-metal">
                <MapPin size={14} />
                {event.location}
              </span>

              <span className="flex items-center gap-3 text-metal">
                <CalendarDays size={14} />
                {event.date}
              </span>
            </div>
          </div>

          <div className="relative order-1 aspect-[4/5] overflow-hidden bg-noir-profond md:order-2 md:aspect-auto md:h-[430px]">
            <img
              src={event.sideImageRight}
              alt=""
              className="h-full w-full object-cover"
            />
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
            <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
              Date
            </p>

            <div className="mt-3 flex items-center gap-3">
              <CalendarDays className="h-4 w-4 text-metal" />

              <span className="text-sm text-ivoire">{event.date}</span>
            </div>
          </div>

          <div className="p-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
              Horaires
            </p>

            <div className="mt-3 flex items-center gap-3">
              <Clock3 className="h-4 w-4 text-metal" />

              <span className="text-sm text-ivoire">{event.time}</span>
            </div>
          </div>

          <div className="p-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
              Lieu
            </p>

            <div className="mt-3 flex items-center gap-3">
              <MapPin className="h-4 w-4 text-metal" />

              <span className="text-sm text-ivoire">{event.location}</span>
            </div>
          </div>
        </div>
      </section>

      {/* L'INSCRIPTION — une soirée qui prend des noms ouvre son formulaire
          ici, après les faits et avant la navigation. Rien ne se paie : la
          ligne part dans la boîte de l'équipe, qui rappelle pour
          confirmer. */}
      {inscriptionOuverte && source && (
        <section
          id="inscription"
          className="nubi-shell scroll-mt-24 border-b border-ivoire/10 py-24 md:py-32"
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex flex-col items-center text-center">
              <Eyebrow className="justify-center">Inscription</Eyebrow>

              <h2 className="mt-6 font-revolve text-[clamp(2.1rem,4.6vw,4rem)] leading-[0.9] tracking-[-0.02em]">
                Posez
                <br />
                <span className="text-or">un nom.</span>
              </h2>

              <p className="mt-7 max-w-md text-sm leading-7 text-ivoire/60">
                Le nombre de convives nous suffit pour tenir la table.
                L&apos;équipe vous rappelle sur le numéro laissé pour
                confirmer la soirée.
              </p>
            </div>

            <div className="mt-14 border-t border-ivoire/10 pt-10">
              <InscriptionEvenement slug={source.slug} avecNote />
            </div>
          </div>
        </section>
      )}

      {previousEvent && nextEvent && (
        <section className="nubi-shell border-b border-ivoire/10 py-10">
          <div className="flex items-center justify-between gap-6">
            <Link
              href={`/events/${previousEvent.slug}`}
              className="group flex min-w-0 items-center gap-4"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-ivoire/60 transition-all duration-500 group-hover:-translate-x-1 group-hover:text-or" />

              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-[0.25em] text-ivoire/60">
                  Précédent
                </p>

                <Display as="h3" className="mt-1 truncate text-xl leading-tight">
                  {previousEvent.title}
                </Display>
              </div>
            </Link>

            <Link
              href="/events"
              className="hidden items-center gap-2 text-[9px] uppercase tracking-[0.25em] text-ivoire/60 transition-colors hover:text-or sm:flex"
            >
              Tous les événements
            </Link>

            <Link
              href={`/events/${nextEvent.slug}`}
              className="group flex min-w-0 items-center gap-4 text-right"
            >
              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-[0.25em] text-ivoire/60">
                  Suivant
                </p>

                <Display as="h3" className="mt-1 truncate text-xl leading-tight">
                  {nextEvent.title}
                </Display>
              </div>

              <ArrowRight className="h-4 w-4 shrink-0 text-ivoire/60 transition-all duration-500 group-hover:translate-x-1 group-hover:text-or" />
            </Link>
          </div>
        </section>
      )}

      {/* La sortie d'une soirée mène aux suivantes : la réservation est
          déjà dans le header et dans le pied. */}
      <ReserveBanner
        eyebrow={`NUBI · ${event.date}`}
        title="On se retrouve"
        accent="chez NUBI."
        lead={event.subtitle}
        cta="Les autres soirées"
        ctaHref="/blog"
      />
    </main>
  );
}
