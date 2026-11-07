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
import { FaitsDuRendezVous, RendezVousDuLieu } from "../../components/lieu-extraits";
import {
  Cta,
  Display,
  Eyebrow,
  LogoDeMarque,
  PageHero,
  SectionHeading,
} from "../../components/nubi-ui";

/* -------------------------------------------------------------------------- */
/*                              EVENT DETAIL                                  */
/* -------------------------------------------------------------------------- */

/* La mise en forme d'un rendez-vous — dates, heures, durée, lieu, paragraphes
   — est sortie du fichier le 2026-10-30, quand l'inscription est devenue une
   page unique (`/events/inscription`). Les deux pages lisent `toEventDetail` :
   la même soirée ne peut plus dire deux heures différentes. */

/* -------------------------------------------------------------------------- */
/*                              ÉTATS ATTENDUS                                */
/* -------------------------------------------------------------------------- */

function EventSkeleton() {
  return (
    <main className="nubi-agenda nubi-jour min-h-screen bg-blanc text-encre">
      <section className="nubi-shell animate-pulse py-36 md:py-44">
        <div className="h-3 w-32 bg-ivoire/10" />
        <div className="mt-8 h-16 w-2/3 bg-ivoire/10" />
        <div className="mt-6 h-3 w-1/2 bg-ivoire/10" />
        <div className="mt-16 aspect-[16/9] w-full bg-noir-profond" />
      </section>

      <section className="nubi-shell animate-pulse space-y-6 py-24 md:py-32">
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

          <h1 className="font-revolve text-[min(clamp(2.6rem,7vw,5.5rem),var(--nubi-plainte))] leading-[0.9] tracking-[-0.03em]">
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
     donc l'inscription que là où elle existe vraiment.

     ORDRE DU 2026-10-30 — « pour l'inscription je préfère une page distincte
     d'inscription » : la fiche ne tient plus le formulaire, elle en ouvre la
     porte. La jauge se lit ici, parce que c'est ici qu'on décide s'il reste
     une porte à ouvrir : une soirée complète n'a plus de page d'inscription à
     montrer, elle le dit et rend la main au rendez-vous d'après. */
  const inscriptionOuverte = source ? surInscription(source) : false;

  const places = placesRestantes(
    source?.registrationCapacity ?? null,
    source?.registeredGuests ?? 0,
  );

  const compteDesPlaces = phraseDesPlaces(places);

  const porteInscription = inscriptionOuverte && !places.complet;

  /* Le compte des autres soirées du même lieu, lu sur la liste déjà descendue :
     la bande ne se pose pas sous son titre si la rangée n'a rien à montrer.
     `/api/news` rend TOUTES les actualités publiées avec leur espace, sans
     pagination — le compte est donc le même que celui de la rangée. */
  const autresRendezVous = event.spaceName
    ? related.filter(
        (item) =>
          item.slug !== event.slug &&
          item.space?.type === event.spaceType,
      ).length
    : 0;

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
        cta={porteInscription ? "S'inscrire" : "Nous trouver"}
        ctaHref={
          porteInscription
            ? `/events/inscription?soiree=${event.slug}`
            : "/contact"
        }
        cta2="Tous les rendez-vous"
        cta2Href="/events"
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

      <section className="nubi-shell py-24 md:py-32">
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

            {/* La ligne d'adresse et de date qui fermait ce volet est retirée
                le 2026-10-30 : la bande de faits, trois rangées plus bas, dit
                la même date et la même adresse, avec les mêmes icônes. Deux
                écritures d'un même fait sur une page n'est pas du corps, c'est
                du doublon. */}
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

      {/* LES FAITS — la bande à trois carreaux est écrite une fois, dans
          `lieu-extraits.tsx`, parce que la page d'inscription du même
          rendez-vous les montre tels quels. Elle gagne deux colonnes que la
          fiche ne rendait pas : la durée de la soirée et le nom de l'espace
          (`Space.name`), tous deux lus en base. */}
      <FaitsDuRendezVous
        date={event.date}
        time={event.time}
        duration={event.duration}
        location={event.location}
        space={event.spaceName}
      />

      {/* LE LIEU — ordre du 2026-10-30, « donne un peu plus de corps aux pages
           des événements ». Un rendez-vous se déroule quelque part, et la base
           le dit : le nom de l'espace, sa phrase (`Space.description`, à défaut
           son raccourci), et sa porte. Rien n'est écrit ici : sans colonne, la
           bande se retire plutôt que d'inventer une description du lieu.

           La composition reprend celle des deux volets du haut — l'écriture en
           colonne large, le cadre en colonne étroite — et le cadre prend une
           photographie que la page n'a pas encore montrée. */}
      {event.spaceName && event.spaceDescription && event.spaceHref && (
        <section className="nubi-shell py-24 md:py-32">
          <div className="grid items-center gap-10 md:grid-cols-[1.28fr_0.72fr] lg:gap-16">
            <div className="order-2 max-w-2xl md:order-1">
              <Eyebrow className="mb-8">Le lieu</Eyebrow>

              <Display
                as="h2"
                className="text-[min(clamp(1.9rem,3.6vw,2.9rem),var(--nubi-plainte))]"
              >
                {event.spaceName}
              </Display>

              <p className="mt-6 text-sm leading-7 text-ivoire/50">
                {event.spaceDescription}
              </p>

              <Link
                href={event.spaceHref}
                className="mt-8 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.25em] text-ivoire/70 transition-colors hover:text-or"
              >
                Découvrir le lieu
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="relative order-1 aspect-[4/5] overflow-hidden border border-ivoire/15 bg-noir-profond md:order-2 md:aspect-auto md:h-[430px]">
              <img
                src={event.sideImageSpace}
                alt={`Le lieu de « ${event.title} » au NUBI`}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* LES AUTRES RENDEZ-VOUS DU LIEU — ordre du 2026-10-30, « donne un peu
           plus de corps aux pages des événements ». La rangée est la primitive
           de `/terrasse` et `/club`, et elle reçoit `horsSlug` : la soirée qu'on
           lit ne se montre pas elle-même dans sa propre rangée.

           La bande est comptée ICI plutôt que de laisser la rangée seule avec
           son titre : `RendezVousDuLieu` rend `null` sur une sélection vide, et
           un titre sans carte sous lui est une porte fermée. */}
      {event.spaceType && autresRendezVous > 0 && (
        <section className="nubi-shell py-24 md:py-32">
          <div className="mb-16">
            <SectionHeading
              eyebrow="Agenda du lieu"
              title="Les autres rendez-vous"
            />
          </div>

          <RendezVousDuLieu space={event.spaceType} horsSlug={event.slug} />
        </section>
      )}

      {/* L'INSCRIPTION — ORDRE DU 2026-10-30, « pour l'inscription je préfère
           une page distincte d'inscription », repris le même jour : « il est
           préférable de faire une unique page events/inscription ». La fiche ne
           tient plus le formulaire : elle en ouvre la porte, et `/events/
           inscription` le tient, la soirée tenant son rang dans le sélecteur.

           CE QUE LA FICHE GARDE : la jauge. C'est ici qu'on décide s'il reste
           une porte à ouvrir, donc c'est ici qu'elle se lit — « 12 places
           restantes sur 40 ». Une soirée complète n'a pas de porte à montrer :
           elle le dit, n'en pose aucune, et rend la main aux rendez-vous du
           lieu et à la navigation du bas.

           La porte nomme sa destination — la fiche offre le chemin, le
           formulaire est de l'autre côté — et la ligne qui la suit reste la
           promesse du lieu : rien ne se paie à l'inscription. */}
      {inscriptionOuverte && (
        <section className="nubi-shell py-24 md:py-32">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <Eyebrow className="justify-center">Inscription</Eyebrow>

            {porteInscription ? (
              <>
                <h2 className="mt-6 font-revolve text-[min(clamp(2.1rem,4.6vw,4rem),var(--nubi-plainte))] leading-[0.9] tracking-[-0.02em]">
                  Posez
                  <br />
                  <span className="text-or">un nom.</span>
                </h2>

                <p className="mt-7 max-w-md text-sm leading-7 text-ivoire/60">
                  Un nom, un numéro et le nombre de convives suffisent à tenir
                  la table. Le formulaire est une page à part, ouverte depuis
                  ici.
                </p>

                {compteDesPlaces && (
                  <p className="mt-6 text-[10px] uppercase tracking-[0.25em] text-metal">
                    {compteDesPlaces}
                  </p>
                )}

                {/* La porte mène à la page unique d'inscription et lui laisse
                    le nom de la soirée dans l'URL (`?soiree=`) : le sélecteur
                    s'ouvre déjà dessus, le visiteur n'a rien à rechoisir. */}
                <Cta
                  href={`/events/inscription?soiree=${event.slug}`}
                  className="mt-10"
                >
                  {`S'inscrire à ${event.title}`}
                </Cta>

                <p className="mt-8 max-w-md text-xs leading-6 text-ivoire/40">
                  L&apos;inscription n&apos;est pas un paiement : l&apos;équipe
                  vous rappelle sur le numéro laissé pour confirmer la soirée.
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-6 font-revolve text-[min(clamp(2.1rem,4.6vw,4rem),var(--nubi-plainte))] leading-[0.9] tracking-[-0.02em]">
                  La table
                  <br />
                  <span className="text-or">est prise.</span>
                </h2>

                <p className="mt-7 max-w-md text-sm leading-7 text-ivoire/60">
                  Ce rendez-vous a reçu autant de noms qu&apos;il avait de
                  places. Les autres soirées du lieu se lisent juste au-dessus.
                </p>
              </>
            )}
          </div>
        </section>
      )}

      {previousEvent && nextEvent && (
        <section className="nubi-shell py-10">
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

      {/* ORDRE DU 2026-10-30 — « retire tous les final CTA sauf celui de la
          page d'accueil ». La bande de sortie « On se retrouve chez NUBI » est
          retirée, et la fiche se ferme sur la soirée suivante quand il en reste
          une. Les portes sont ailleurs : la réservation est dans le bandeau du
          haut, la reprise rapide sous sa bande, et l'agenda au pied. Rien n'est
          supprimé du disque — `ReserveBanner` reste la primitive, sans appel. */}
    </main>
  );
}
