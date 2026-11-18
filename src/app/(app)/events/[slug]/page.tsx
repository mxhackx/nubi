"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  ApiError,
  fetchNews,
  fetchNewsBySlug,
  type ApiNews,
} from "@/lib/nubi/api";
import {
  phraseDesPlaces,
  placesRestantes,
  surInscription,
} from "@/lib/nubi/inscriptions";
import { toEventDetail, type EventDetail } from "@/lib/nubi/rendez-vous";
import {
  Cta,
  Display,
  Eyebrow,
  PageHero,
} from "../../components/nubi-ui";

import { Photo } from "@/components/photo";
/*                              EVENT DETAIL                                  */

/*                              ÉTATS ATTENDUS                                */

function EventSkeleton() {
  return (
    <main className="nubi-agenda nubi-jour min-h-screen bg-blanc text-encre">
      <section
        data-nubi-chrome="fronton"
        aria-busy="true"
        aria-label="Chargement du rendez-vous"
        className="nubi-fronton-blanc nubi-nuit min-h-dvh bg-brun-noir"
      />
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

/*                              EVENT PAGE                                    */

export default function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  const [event, setEvent] = useState<EventDetail | null>(null);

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
        <section className="nubi-shell py-24 max-md:!px-5">
          <Eyebrow className="mb-8">À la une</Eyebrow>

          <h1 className="font-revolve text-[min(clamp(2.6rem,7vw,5.5rem),var(--nubi-plainte))] leading-[0.9] tracking-[-0.03em]">
            Ce rendez-vous est <span className="text-or">passé.</span>
          </h1>

          <p className="mt-6 max-w-md text-sm leading-7 text-ivoire/50">
            Cette actualité n&apos;est plus publiée. Tous les rendez-vous du
            NUBI restent visibles sur la page à la une.
          </p>

          <Link
            href="/blog"
            className="nubi-bouton nubi-bouton-fruste mt-10 inline-flex items-center gap-3 px-7 py-4 text-[12px] font-medium uppercase tracking-[0.14em]"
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

  const inscriptionOuverte = source ? surInscription(source) : false;

  const places = placesRestantes(
    source?.registrationCapacity ?? null,
    source?.registeredGuests ?? 0,
  );

  const compteDesPlaces = phraseDesPlaces(places);

  const porteInscription = inscriptionOuverte && !places.complet;

  const currentIndex = related.findIndex((item) => item.slug === event.slug);

  const autresEvenements = related.filter((item) => item.slug !== event.slug);

  const previousEvent =
    autresEvenements.length > 1 && currentIndex >= 0
      ? related[(currentIndex - 1 + related.length) % related.length]
      : null;

  const nextEvent =
    autresEvenements.length > 1 && currentIndex >= 0
      ? related[(currentIndex + 1) % related.length]
      : null;

  const seulAutre = autresEvenements.length === 1 ? autresEvenements[0] : null;

  return (
    <main className="nubi-agenda nubi-jour min-h-screen bg-blanc text-encre">
      <PageHero
        image={event.heroImage}
        alt={`L'image de l'événement « ${event.title} » au NUBI`}
        eyebrow={`${event.category} · ${event.date}`}
        title={event.title}
        lead={event.subtitle}
        cta={porteInscription ? "S'inscrire" : "Nous trouver"}
        ctaHref={
          porteInscription
            ? `/events/inscription?soiree=${event.slug}`
            : "/contact"
        }
        cta2="Tous les rendez-vous"
        cta2Href="/events"
      />

      <section className="nubi-shell py-20 md:py-28">
        <div className="grid items-start gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div className="max-w-2xl">
            <Eyebrow>À propos</Eyebrow>
            <h2 className="mt-4 font-revolve uppercase leading-[1.05] text-encre">
              {event.subtitle || event.title}
            </h2>

            <div className="mt-8 space-y-5">
              {event.description.map((paragraph) => (
                <p key={paragraph} className="leading-8 text-encre/70">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <aside className="bg-sable-clair p-7 md:p-9">
            <dl className="divide-y divide-encre/10">
              <div className="pb-5">
                <dt className="text-[12px] uppercase tracking-[0.14em] text-brun-clair">Date</dt>
                <dd className="mt-2 text-lg text-encre">{event.date}</dd>
              </div>
              <div className="py-5">
                <dt className="text-[12px] uppercase tracking-[0.14em] text-brun-clair">Horaires</dt>
                <dd className="mt-2 text-lg tabular-nums text-encre">
                  {event.time}
                  {event.duration ? (
                    <span className="ml-3 text-[13px] text-encre/70">{event.duration}</span>
                  ) : null}
                </dd>
              </div>
              <div className="pt-5">
                <dt className="text-[12px] uppercase tracking-[0.14em] text-brun-clair">Lieu</dt>
                <dd className="mt-2 text-lg text-encre">
                  {event.spaceName || "NUBI"}
                  {event.location ? (
                    <span className="mt-1 block text-[13px] leading-6 text-encre/70">{event.location}</span>
                  ) : null}
                </dd>
              </div>
            </dl>

            {inscriptionOuverte ? (
              <div className="mt-8 border-t border-encre/10 pt-7">
                {porteInscription ? (
                  <>
                    {compteDesPlaces ? (
                      <p className="mb-4 text-[12px] uppercase tracking-[0.14em] text-encre/70">{compteDesPlaces}</p>
                    ) : null}
                    <Cta href={`/events/inscription?soiree=${event.slug}`} variant="pleine">
                      S&apos;inscrire
                    </Cta>
                    <p className="mt-4 text-[12px] leading-5 text-encre/70">
                      L&apos;inscription n&apos;est pas un paiement : l&apos;équipe vous rappelle pour confirmer.
                    </p>
                  </>
                ) : (
                  <p className="text-[14px] leading-6 text-encre/70">
                    Ce rendez-vous a reçu autant de noms qu&apos;il avait de places.
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-8 border-t border-encre/10 pt-7">
                <Cta href="/book" variant="pleine">
                  Réserver une table
                </Cta>
              </div>
            )}
          </aside>
        </div>
      </section>

      {event.spaceName && event.spaceDescription && event.spaceHref && (
        <section className="nubi-shell pb-20 md:pb-28">
          <div className="grid items-stretch gap-0 bg-sable-clair md:grid-cols-2">
            <div className="relative aspect-[16/10] overflow-hidden bg-noir-profond md:aspect-auto md:min-h-[360px]">
              <Photo
                src={event.sideImageSpace}
                alt={`Le lieu de « ${event.title} » au NUBI`}
                className="absolute inset-0 h-full w-full object-cover"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>

            <div className="flex flex-col justify-center p-8 md:p-12">
              <Eyebrow>Le lieu</Eyebrow>
              <h2 className="mt-4 font-revolve uppercase leading-[1.05] text-encre">{event.spaceName}</h2>
              <p className="mt-5 max-w-md leading-8 text-encre/70">{event.spaceDescription}</p>
              <Link
                href={event.spaceHref}
                className="group mt-8 inline-flex items-center gap-3 text-[13px] font-medium uppercase tracking-[0.14em] text-brun"
              >
                Découvrir le lieu
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {seulAutre && (
        <section className="nubi-shell py-10">
          <Link href={`/events/${seulAutre.slug}`} className="group flex items-center justify-between gap-6">
            <div className="min-w-0">
              <p className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70">À voir aussi</p>

              <Display as="h3" className="mt-1 text-xl leading-tight">
                {seulAutre.title}
              </Display>
            </div>

            <ArrowRight className="h-4 w-4 shrink-0 text-ivoire/60 transition-all duration-500 group-hover:translate-x-1 group-hover:text-or" />
          </Link>
        </section>
      )}

      {previousEvent && nextEvent && (
        <section className="nubi-shell py-10">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <Link href={`/events/${previousEvent.slug}`} className="group flex min-w-0 items-center gap-4">
              <ArrowLeft className="h-4 w-4 shrink-0 text-ivoire/60 transition-all duration-500 group-hover:-translate-x-1 group-hover:text-or" />

              <div className="min-w-0">
                <p className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70">Précédent</p>

                <Display as="h3" className="mt-1 text-xl leading-tight">
                  {previousEvent.title}
                </Display>
              </div>
            </Link>

            <Link
              href="/events"
              className="hidden items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-ivoire/70 transition-colors hover:text-or sm:flex"
            >
              Tous les événements
            </Link>

            <Link href={`/events/${nextEvent.slug}`} className="group flex min-w-0 items-center gap-4 sm:text-right">
              <div className="min-w-0 flex-1">
                <p className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70">Suivant</p>

                <Display as="h3" className="mt-1 text-xl leading-tight">
                  {nextEvent.title}
                </Display>
              </div>

              <ArrowRight className="h-4 w-4 shrink-0 text-ivoire/60 transition-all duration-500 group-hover:translate-x-1 group-hover:text-or" />
            </Link>
          </div>
        </section>
      )}

    </main>
  );
}
