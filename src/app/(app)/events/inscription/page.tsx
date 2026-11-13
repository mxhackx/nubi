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

/* -------------------------------------------------------------------------- */
/*                          L'INSCRIPTION, UNE SEULE PAGE                     */
/* -------------------------------------------------------------------------- */

/* ORDRE DU 2026-10-30 — « il est préférable de faire une unique page
   events/inscription plutôt. et là tu mets l'événement, si possible l'image et
   les inputs, tout ça dans le form ».

   Une page pour toutes les soirées qui prennent des listes, et LE FORMULAIRE
   EST LA PAGE : le rendez-vous se choisit dans la saisie, sa photographie se
   montre à côté des champs, et rien d'autre n'est posé entre les deux. Le
   formulaire de la fiche d'un seul rendez-vous est remisé avec le même ordre
   (`page.tsx.avant-page-unique-30-10`, rien n'est supprimé du disque).

   CE QUE LA BASE DÉCIDE : `surInscription` (rubrique et date) ouvre la liste
   des soirées présentées, comme sur la fiche et comme la route d'enregistrement
   la rejoue (409). Une soirée dont la jauge est atteinte reste dans le choix —
   la liste ne sait pas compter les inscrits, seul le détail d'une soirée le
   fait (`registeredGuests`, agrégé par `/api/news/[slug]`) — et c'est la route
   qui refuse, en le disant.

   POURQUOI UN BANDEAU SOMBRE AU SOMMET : `PORTEES_SUR_FRONTON` de `chrome.ts`
   est lue par préfixe, donc `/events/inscription` hérite de `/events` — le
   bandeau du haut est transparent et pose ses écritures en ivoire sur les 88
   premiers rangs du document, sans réserve dans le flux. Une page de marque
   blanche y perdrait sa navigation ; la bande ouvre donc sur la nuit, et sa
   réserve de 88 px est descendue dans son `pt` (152 px = 88 prêtés + 64 à elle). */

const instant = (news: ApiNews) =>
  new Date(news.eventStartAt ?? news.publishedAt ?? 0).getTime() || 0;

export default function InscriptionEvenementsPage() {
  /* Les soirées ouvertes à l'inscription, dans l'ordre du temps. */
  const [liste, setListe] = useState<ApiNews[] | null>(null);
  const [choix, setChoix] = useState("");
  /* Le détail de la soirée retenue : sa jauge (`registrationCapacity` +
     `registeredGuests`), son image et son lieu. Il se relit à chaque choix. */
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

        /* La fiche d'un rendez-vous ouvre cette page avec `?soiree=` ; une page
           atteinte nue prend la première soirée du temps. La lecture se fait
           ici et non par `useSearchParams`, pour que la route reste une page
           cliente simple, sans frontière de Suspense posée pour un paramètre. */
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
        /* Une soirée dont le détail ne vient pas reste inscriptible : la jauge
           se tait (`null` = pas de limite, la règle de `placesRestantes`), et
           la route garde le dernier mot. */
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

  /* La jauge du choix, lue sur son détail : le compteur du formulaire et la
     butée du stepper de convives viennent d'ici. */
  const places = placesRestantes(
    detail?.registrationCapacity ?? null,
    detail?.registeredGuests ?? 0,
  );

  return (
    <main className="nubi-agenda nubi-jour min-h-screen bg-blanc text-encre">
      {/* LE BANDEAU — la photo du lieu, une écriture et une porte de retour.

          ORDRE DU 2026-10-30 — « il faut mettre une photo de fond pour la page
          d'inscription … pour le hero bien sur », et la photo est la sienne :
          `IMG_6582`, deux convives à une table de la terrasse, les fourchettes
          levées. Elle entre dans le catalogue par `prepare-images.py` sous le
          slug `nuit-table-convives`, rendue entière — le fichier n'est jamais
          retouché, c'est le cadre qui rogne.

          Le cadre ne prend pas les 92 `vh` d'un hero de lieu : cette page est
          un formulaire, et un fronton d'un écran entier reculerait la saisie
          sous le bord du bas. Il tient 58 `vh` plus les 88 px prêtés au
          bandeau, et le rognage se règle à `center 25 %` : à 1 440, la fenêtre
          garde le ciel noir et les têtes, et rend les verres au bord du bas.

          La bande de dégradé est RETIRÉE le même jour (ordre « ne met pas le
          fond en noir ») : ni nappe sur la photographie, ni fond noir sous
          elle. Le cadre prend la photo telle quelle, et son ciel de nuit —
          le tiers haut du fichier — tient l'écriture sans voile ajouté. */}
      <section
        data-nubi-chrome="fronton"
        className="nubi-nuit relative flex min-h-[68svh] items-end overflow-hidden bg-noir text-ivoire"
      >
        <img
          src={fiche?.heroImage ?? NUBI_IMAGES.nuitTableConvives}
          alt={fiche ? `L'image de « ${fiche.title} » au NUBI` : "Deux convives à une table de la terrasse, sous les lumières de nuit"}
          className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-noir/60 via-noir/20 to-transparent" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-noir/45 to-transparent" />

        {/* 2026-11-13 — « revois le hero de la page d'inscription » : le titre
            se lit à gauche, la soirée choisie en est la photo, et sa date est
            dite d'emblée. Le bandeau ne prend plus l'écran entier : c'est un
            formulaire, il doit apparaître sous le pli. */}
        <div className="nubi-shell relative z-10 w-full pb-14 pt-[140px] md:pb-20">
          <div className="max-w-2xl">
            <Eyebrow>Inscription</Eyebrow>

            <h1 className="mt-5 font-revolve text-[min(clamp(2.6rem,6.5vw,5rem),var(--nubi-plainte))] leading-[0.95] tracking-[-0.03em]">
              Rejoignez
              <br />
              <span className="text-or">la soirée.</span>
            </h1>

            {fiche ? (
              <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] uppercase tracking-[0.22em] text-ivoire/85">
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

      {/* LE FORMULAIRE — la soirée, son image et les saisies, dans un seul
          `<form>`. Rien n'est monté autour : ni bande de faits redite, ni
          rappel de politique, la ligne de pied du bouton le dit déjà.

          ORDRE DU 2026-10-30 — « met aussi le form dans un cadre ou un fond »,
          puis « ne met pas le fond en noir ». Le cadre reste, le sol noir
          tombe : la feuille d'inscription se cerne d'un filet d'encre à 15 % —
          le même que ses champs — et se pose sur le blanc de la page, sans
          changer de surface. Une saisie n'a pas de fond : la maison la cerne,
          elle ne la peint pas ; le cadre, lui, se lit à sa ligne. */}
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
                className="mt-8 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-ivoire/70 transition-colors hover:text-or"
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
              /* Le cadre de la soirée retenue : son image éditoriale, sa date,
                 son lieu — les trois faits que la page ne redit pas ailleurs.
                 Une soirée sans image en base rend son cadre de galerie
                 (`toEventDetail` pourvoit), jamais un cadre vide. */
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
            /* Le détail du choix n'est pas encore rendu : la colonne de droite
               est vide plutôt que de montrer une soirée qu'on ne connaît pas
               encore. Le compteur, lui, se tait — `places.restantes` est `null`
               sans jauge lue, et une jauge devinée serait un mensonge. */
            <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
              <span className="h-px w-10 bg-ivoire/20" />
              La soirée se relit
            </div>
          )}
        </div>
      </section>

      {/* La porte du haut est dans le bandeau, celle de la fiche est ailleurs :
          cette page ne rend donc qu'une ligne de pied, sans plaque. */}
      {!erreur && soirees.length > 0 && places.capacite !== null && (
        <section className="nubi-shell py-10">
          <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
            {`Jauge de « ${fiche?.title ?? ""} » : ${places.capacite} places, ${places.inscrits} déjà inscrites`}
          </p>
        </section>
      )}
    </main>
  );
}
