"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { fetchMenu, fetchNews, type ApiNews, type SpaceType } from "@/lib/nubi/api";
import { itemHref, type MenuItem, type MenuSection } from "@/lib/nubi/menu";

/* =========================================================
   LES EXTRAITS DU LIEU — deux bandes partagées par les pages
   d'univers, posées le 2026-10-27 sur la demande du brief :
   « Les Terrasses : présente 3 plats et 3 cocktails avec photos »
   et « ajoute les événements des Terrasses en bas de page ».

   Elles sont écrites UNE fois parce que la demande se répète d'un
   univers à l'autre : la terrasse veut sa carte et ses rendez-vous, la
   boîte veut son prochain soir. Un second gabarit par page serait deux
   files de cartes à entretenir pour un seul dessin.

   CE QUE CES BANDES NE FONT PAS — les trois lois de la maison :
   · aucun voile, aucune nappe, aucun `brightness` sur les photographies ;
     les cartes se montrent à leur valeur mesurée ;
   · aucun écrit posé sur une image : le nom du plat et le rendez-vous
     se lisent SOUS leur cadre ;
   · angle droit, filet `border-ivoire/15`, jamais de rayon.

   LES ÉCRITURES VIENNENT DES RÔLES, jamais d'un hex ni d'une opacité
   brute : `text-ivoire` se rend encre sous une portée de jour et reste
   ivoire la nuit, `text-metal` rend l'argent profond le jour et l'argent
   la nuit. Une bande peut donc descendre sur le blanc des terrasses comme
   sur le noir de la boîte sans que rien ne soit retouché ici — c'est la
   page qui porte la surface, pas l'extrait.
========================================================= */

/* Les trois sections de la maison ont une porte de suite : `/carte`.
   Le nombre n'est pas un ornement — la grille est en trois colonnes,
   trois cartes tiennent la rangée, la quatrième ferait un orphelin. */
const LIMITE = 3;

const FUSEAU = "Africa/Porto-Novo";

const quantieme = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  day: "2-digit",
});

const mois = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  month: "short",
});

const heure = new Intl.DateTimeFormat("fr-FR", {
  timeZone: FUSEAU,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/* --- La carte du lieu : trois plats, puis trois cocktails --- */

export function CarteDuLieu({
  plats = LIMITE,
  cocktails = LIMITE,
}: {
  plats?: number;
  cocktails?: number;
}) {
  const [sections, setSections] = useState<MenuSection[] | null>(null);

  useEffect(() => {
    let annule = false;

    fetchMenu()
      .then((result) => {
        if (!annule) setSections(result);
      })
      .catch(() => {
        if (!annule) setSections([]);
      });

    return () => {
      annule = true;
    };
  }, []);

  /* Les deux familles porteuses de visuels, dans l'ordre du brief
     (« l'ordre : plats d'abord, puis cocktails »). La donnée est la même
     que sur `/carte` : `/api/menu`, aucune ligne de carte n'est écrite
     ici. */
  const rangee = (sections ?? []).flatMap((section) =>
    section.slug === "la-table"
      ? section.items.slice(0, plats)
      : section.slug === "cocktails"
        ? section.items.slice(0, cocktails)
        : []
  );

  /* Les deux familles ne sont pas dans le même rang de `/api/menu` : la
     table d'abord, le bar ensuite, quel que soit l'ordre rendu par la
     route. */
  const triee = [
    ...rangee.filter((item) => item.sectionSlug === "la-table"),
    ...rangee.filter((item) => item.sectionSlug === "cocktails"),
  ];

  /* Rien n'est encore arrivé : la bande ne se montre pas à moitié —
     six cadres vides seraient pire que aucun. */
  if (triee.length === 0) return null;

  return (
    <ul
      className="
        grid gap-x-8 gap-y-12
        sm:grid-cols-2 lg:grid-cols-3
      "
    >
      {triee.map((item) => (
        <li key={`${item.sectionSlug}-${item.slug}`}>
          <CarteDeCarte item={item} />
        </li>
      ))}
    </ul>
  );
}

function CarteDeCarte({ item }: { item: MenuItem }) {
  return (
    <Link href={itemHref(item)} className="group block">
      {/* Le cadre 3/4 : le même que la carte, où il tient 292 px de large
          pour 389 de haut à 1 440 — un plat se lit à la verticale. */}
      <div className="relative block aspect-[3/4] w-full overflow-hidden border border-ivoire/15">
        {/* À ne pas faire, la loi du 22-10 : le cadre n'est pas assombri,
            pas lavé, pas voilé. La photographie arrive telle que mesurée. */}
        <img
          src={item.image}
          alt={item.name}
          className="
            h-full w-full object-cover
            transition-transform duration-700
            group-hover:scale-[1.03]
          "
        />
      </div>

      <p className="mt-5 text-[10px] uppercase tracking-[0.25em] text-metal">
        {item.categoryLabel}
      </p>

      <h3 className="mt-2 font-revolve text-xl leading-tight text-ivoire">
        {item.name}
      </h3>

      {item.description && (
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-metal">
          {item.description}
        </p>
      )}
    </Link>
  );
}

/* --- Les rendez-vous du lieu --- */

/* Un rendez-vous est passé dès que sa fin est derrière nous ; sans heure de
   fin, son heure de début suffit. `Date.now()` est lu au rendu : ces bandes
   sont des composants client, et l'agenda d'un lieu se juge au moment où on
   le regarde. */
const estVenue = (news: ApiNews) => {
  const fin = news.eventEndAt ?? news.eventStartAt;

  if (!fin) return false;

  return new Date(fin).getTime() < Date.now();
};

const dateDuRendezVous = (news: ApiNews) => {
  const instant = news.eventStartAt ?? news.publishedAt;

  if (!instant) return "";

  const date = new Date(instant);

  /* ORDRE DU 2026-10-28 : l'heure se lit ENTIÈRE. Elle était rognée à deux
     caractères (`slice(0, 2)` sur « 20:00 »), ce qui rendait
     « 31 OCT · 20 » — un nombre nu, qu'on prend pour une troncature. La
     minute est ce qui distingue « 20 » de « 20:30 », donc elle reste. */
  const debut = news.eventStartAt ? heure.format(date) : "";

  return [
    `${quantieme.format(date)} ${mois.format(date).replace(".", "").toUpperCase()}`,
    debut,
  ]
    .filter(Boolean)
    .join(" · ");
};

export function RendezVousDuLieu({
  space,
  limit = LIMITE,
  enTraversee = false,
}: {
  space: SpaceType;
  limit?: number;
  /* Le gabarit de rangée : trois cartes côte à côte, un rendez-vous parmi
     d'autres. `enTraversee` pose LE rendez-vous seul, en deux volets —
     l'image à gauche, l'écriture à droite — la mise en avant demandée pour
     la boîte : « mets en avant le prochain événement ». */
  enTraversee?: boolean;
}) {
  const [news, setNews] = useState<ApiNews[] | null>(null);

  useEffect(() => {
    let annule = false;

    fetchNews(space)
      .then((result) => {
        if (!annule) setNews(result);
      })
      .catch(() => {
        if (!annule) setNews([]);
      });

    return () => {
      annule = true;
    };
  }, [space]);

  /* Les soirées à venir ouvrent la rangée — c'est elles qu'on réserve —,
     puis les plus récentes d'entre elles. Le lieu est déjà trié par la
     route (`?space=`), il ne reste que le temps. */
  const rangee = [...(news ?? [])]
    .sort((left, right) => {
      const gauche = estVenue(left);
      const droite = estVenue(right);

      if (gauche !== droite) return gauche ? 1 : -1;

      const temps =
        time(right.eventStartAt ?? right.publishedAt) -
        time(left.eventStartAt ?? left.publishedAt);

      return temps;
    })
    .slice(0, limit);

  if (rangee.length === 0) return null;

  return (
    <ul
      className={
        enTraversee
          ? "grid gap-y-10"
          : "grid gap-x-8 gap-y-12 md:grid-cols-3"
      }
    >
      {rangee.map((item) => (
        <li key={item.slug}>
          <Link
            href={`/events/${item.slug}`}
            className={`group block ${
              enTraversee ? "md:grid md:grid-cols-2 md:items-start md:gap-12" : ""
            }`}
          >
            <div
              className={`relative block w-full overflow-hidden border border-ivoire/15 ${
                enTraversee ? "aspect-[16/10] md:aspect-[4/3]" : "aspect-[16/10]"
              }`}
            >
              {item.image?.url && (
                <img
                  src={item.image.url}
                  alt={item.title}
                  className="
                    h-full w-full object-cover
                    transition-transform duration-700
                    group-hover:scale-[1.03]
                  "
                />
              )}
            </div>

            {/* ORDRE DU 2026-10-28 (« la section Le prochain soir sur la page
                boîte de nuit, revoie un peu, il a des trucs invisibles ») : le
                texte entre dans UNE seule colonne de grille.

                Avant : la grille `md:grid-cols-2` était portée par le `<a>`,
                qui a CINQ enfants (cadre, date, titre, extrait, porte). Le
                placement automatique les distribue deux par deux, donc la
                date tombait en colonne 2, le TITRE en colonne 1 rangée 2 —
                sous la photographie — et la porte en colonne 1 rangée 3.
                Mesuré à 1 440 : date y=6665, titre y=6953, porte y=7047, soit
                288 px de vide entre la date et son titre, et deux lignes
                écrites dans le noir de la marge sous l'image. `md:items-center`
                centrait chaque rangée et creusait encore l'écart.

                Maintenant : deux enfants exactement — le cadre, puis ce bloc —
                et la colonne de lecture tient la date, le titre, l'extrait et
                sa porte dans cet ordre, calée en haut (`md:items-start`). */}
            <div className={enTraversee ? "md:-mt-5" : ""}>
              <p className="mt-5 text-[10px] uppercase tracking-[0.25em] text-ivoire/70">
                {dateDuRendezVous(item)}
              </p>

              <h3 className="mt-2 font-revolve text-2xl leading-tight text-ivoire">
                {item.title}
              </h3>

              {item.excerpt && (
                <p className="mt-2 line-clamp-2 max-w-[460px] text-sm leading-6 text-metal">
                  {item.excerpt}
                </p>
              )}

              <span className="mt-4 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.25em] text-ivoire/70 transition-colors group-hover:text-or">
                Le rendez-vous

                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const time = (iso: string | null) => (iso ? new Date(iso).getTime() : 0);
