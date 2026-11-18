"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { fetchNews, fetchNewsBySlug, type ApiNews } from "@/lib/nubi/api";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { placesRestantes, surInscription } from "@/lib/nubi/inscriptions";
import { toEventDetail } from "@/lib/nubi/rendez-vous";
import { InscriptionEvenement } from "../../components/inscription-evenement";
import { Cta, Display, Eyebrow } from "../../components/nubi-ui";

import { Photo } from "@/components/photo";
/*                          L'INSCRIPTION, UNE SEULE PAGE                     */

const instant = (news: ApiNews) =>
  new Date(news.eventStartAt ?? news.publishedAt ?? 0).getTime() || 0;

export default function InscriptionEvenementsPage() {
  const [liste, setListe] = useState<ApiNews[] | null>(null);
  const [choix, setChoix] = useState("");

  const [detail, setDetail] = useState<ApiNews | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let annule = false;

    fetchNews()
      .then((news) => {
        if (annule) return;

        const ouvertes = news
          .filter((item) => surInscription(item))
          .sort((gauche, droite) => instant(gauche) - instant(droite));

        setListe(ouvertes);

        const demande = new URLSearchParams(window.location.search).get(
          "soiree",
        );

        setChoix(
          ouvertes.find((item) => item.slug === demande)?.slug ??
            ouvertes[0]?.slug ??
            "",
        );
      })
      .catch((reason: unknown) => {
        if (!annule) {
          setErreur(
            reason instanceof Error
              ? reason.message
              : "Impossible de charger les soirées ouvertes à l'inscription.",
          );
        }
      });

    return () => {
      annule = true;
    };
  }, []);

  useEffect(() => {
    if (!choix) return;

    let annule = false;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- remet à zéro la fiche pendant le chargement de la suivante
    setDetail(null);

    fetchNewsBySlug(choix)
      .then((news) => {
        if (!annule) setDetail(news);
      })
      .catch(() => {
        if (!annule) setDetail(null);
      });

    return () => {
      annule = true;
    };
  }, [choix]);

  const soirees = (liste ?? []).map((news) => {
    const fiche = toEventDetail(news);

    return { slug: fiche.slug, titre: fiche.title, date: fiche.date };
  });

  const fiche = detail ? toEventDetail(detail) : null;

  const places = placesRestantes(
    detail?.registrationCapacity ?? null,
    detail?.registeredGuests ?? 0,
  );

  return (
    <main className="nubi-agenda nubi-jour min-h-screen bg-blanc text-encre">

      <section
        data-nubi-chrome="fronton"
        className="nubi-nuit relative flex min-h-[68svh] items-end overflow-hidden bg-noir text-ivoire"
      >
        <Photo
          src={fiche?.heroImage ?? NUBI_IMAGES.nuitTableConvives}
          alt={fiche ? `L'image de « ${fiche.title} » au NUBI` :"Deux convives à une table de la terrasse, sous les lumières de nuit"}
          className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
          fill
          sizes="100vw"
          priority
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-noir/60 via-noir/20 to-transparent" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-noir/45 to-transparent" />

        <div className="nubi-shell relative z-10 w-full pb-14 pt-[140px] max-md:!px-5 md:pb-20">
          <div className="max-w-2xl">
            <Eyebrow>Inscription</Eyebrow>

            <h1 className="mt-5 font-revolve text-[min(clamp(2.6rem,6.5vw,5rem),var(--nubi-plainte))] leading-[0.95] tracking-[-0.03em]">
              Rejoignez
              <br />
              <span className="text-or">la soirée.</span>
            </h1>

            {fiche ? (
              <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] uppercase tracking-[0.14em] text-ivoire/85">
                <span className="font-revolve text-2xl normal-case tracking-normal text-ivoire">{fiche.title}</span>
                <span>{fiche.time ? `${fiche.date} · ${fiche.time}` : fiche.date}</span>
              </p>
            ) : null}

            <p className="mt-5 max-w-md text-[15px] leading-7 text-ivoire/75">
              Choisissez votre soirée, laissez un nom, un numéro et le nombre de convives :
              l&apos;équipe vous rappelle pour confirmer.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Cta href="#formulaire" variant="pleine">S&apos;inscrire</Cta>
              <Cta href="/events" variant="outline">Tous les rendez-vous</Cta>
            </div>
          </div>
        </div>
      </section>

      <section
        id="formulaire"
        className="nubi-shell scroll-mt-24 py-20 md:py-24"
      >
        <div className="mx-auto max-w-5xl border border-ivoire/15 px-6 py-10 md:px-12 md:py-14">
          {erreur && (
            <div className="border border-ivoire/15 px-6 py-5 text-sm text-ivoire/60">
              {erreur}
            </div>
          )}

          {!erreur && liste === null && (
            <div className="animate-pulse space-y-8">
              <div className="h-3 w-32 bg-ivoire/10" />
              <div className="h-12 w-full bg-ivoire/10" />
              <div className="h-12 w-full bg-ivoire/10" />
              <div className="aspect-[16/10] w-full bg-noir-profond" />
            </div>
          )}

          {!erreur && liste !== null && soirees.length === 0 && (
            <div className="mx-auto max-w-md py-10 text-center">
              <Eyebrow className="justify-center">Inscription</Eyebrow>

              <Display
                className="mt-6 text-[min(clamp(1.9rem,4.2vw,3rem),var(--nubi-plainte))]"
              >
                Aucune liste
                <br />
                <span className="text-or">ouverte.</span>
              </Display>

              <p className="mt-6 text-sm leading-7 text-ivoire/60">
                Les rendez-vous du moment entrent sans liste : on y vient, on
                n&apos;y pose pas de nom. Les soirées à inscription se lisent
                sur l&apos;agenda.
              </p>

              <Link
                href="/events"
                className="mt-8 inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-ivoire/70 transition-colors hover:text-or"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Tous les rendez-vous
              </Link>
            </div>
          )}

          {!erreur && soirees.length > 0 && fiche && (
            <InscriptionEvenement
              slug={fiche.slug}
              avecNote
              capacite={detail?.registrationCapacity ?? null}
              inscrits={detail?.registeredGuests ?? 0}
              soirees={soirees}
              soiree={fiche.slug}
              surSoiree={setChoix}

              visuel={{
                src: fiche.heroImage,
                alt: `L'image de « ${fiche.title} » au NUBI`,
                titre: fiche.title,
                date: fiche.time
                  ? `${fiche.date} · ${fiche.time}`
                  : fiche.date,
                lieu: fiche.spaceName || undefined,
              }}
            />
          )}

          {!erreur && soirees.length > 0 && !fiche && (
            <div className="flex items-center gap-4 text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
              <span className="h-px w-10 bg-ivoire/20" />
              La soirée se relit
            </div>
          )}
        </div>
      </section>

      {!erreur && soirees.length > 0 && places.capacite !== null && (
        <section className="nubi-shell py-10">
          <p className="text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
            {`Jauge de « ${fiche?.title ?? ""} » : ${places.capacite} places, ${places.inscrits} déjà inscrites`}
          </p>
        </section>
      )}
    </main>
  );
}
