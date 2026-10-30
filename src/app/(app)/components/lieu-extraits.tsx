"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
} from "lucide-react";
import { fetchMenu, fetchNews, type ApiNews, type SpaceType } from "@/lib/nubi/api";
import { itemHref, type MenuItem, type MenuSection } from "@/lib/nubi/menu";

/* =========================================================
   LES EXTRAITS DU LIEU — les bandes partagées par les pages d'univers.

   `ServiceDeCarte` est née le 2026-10-29 avec la refonte de /terrasse
   (« revois la disposition des sections restantes ainsi que les plats et
   les images »). La page ne montre plus six extraits en une rangée, mais
   DEUX SERVICES — la table, puis le bar — chacun avec ses trois visuels :
   le gabarit de la carte ne change pas de langage, c'est son service qui
   se demande, et la sélection qui se fait par identité (le slug) plutôt
   que par les trois premiers rangs.

   `RendezVousDuLieu` reste la bande des rendez-vous. La terrasse l'a
   rendue le 2026-10-29 avec sa section « 06 / Les rendez-vous du
   dehors » ; la boîte de nuit la garde pour son prochain soir, dans la
   section « 03 / Réservez votre nuit », en CARTE depuis le 2026-10-30.

   Ces bandes sont écrites UNE fois parce que la demande se répète d'un
   univers à l'autre : une carte, un rendez-vous. Un second gabarit par
   page serait deux files de cartes à entretenir pour un seul dessin.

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

/* --- Un service de la carte : la table, ou le bar --- */

/* LA SÉLECTION SE FAIT PAR IDENTITÉ, jamais par rang : `choix` nomme des
   slugs, et l'ordre de `choix` est celui du rendu. Les trois premiers rangs
   de `/api/menu` ne sont pas une sélection — ils changent dès qu'une ligne
   de carte est ajoutée ou retirée, et la page se retrouve à montrer trois
   plats qui se ressemblent. Un slug absent (la ligne a été retirée de la
   base) ne laisse pas de trou : le service se complète avec les autres
   lignes de sa section, dans l'ordre de la carte, jusqu'à `limite`. */
function choisir(
  items: MenuItem[],
  choix: readonly string[],
  limite: number,
): MenuItem[] {
  const parSlug = new Map(items.map((item) => [item.slug, item]));

  const demandes = choix
    .map((slug) => parSlug.get(slug))
    .filter((item): item is MenuItem => Boolean(item));

  const reste = items.filter((item) => !choix.includes(item.slug));

  return [...demandes, ...reste].slice(0, limite);
}

export function ServiceDeCarte({
  section,
  choix = [],
  limite = LIMITE,
  cadrage = "centre",
}: {
  section: "la-table" | "cocktails";
  choix?: readonly string[];
  limite?: number;
  /* Le cadrage du cadre 4/5. Les visuels de studio sont des 9:16 dont le
     sujet occupe le bas de l'image (l'assiette vers 44-92 %, le verre vers
     23-80 %) : un plat se recadre par le bas, un verre se centre. Un
     `object-center` sur une assiette ne montre que le fond noir du studio,
     et c'est ce qui faisait trois grands blocs noirs. */
  cadrage?: "centre" | "bas";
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

  /* La donnée est celle de `/carte` : `/api/menu`, aucune ligne de carte
     n'est écrite ici. */
  const source = (sections ?? []).find((item) => item.slug === section);

  const items = source ? choisir(source.items, choix, limite) : [];

  /* Rien n'est encore arrivé : la bande ne se montre pas à moitié — des
     cadres vides seraient pire que aucun. */
  if (items.length === 0) return null;

  return (
    <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.slug}>
          <CarteDeCarte item={item} cadrage={cadrage} />
        </li>
      ))}
    </ul>
  );
}

function CarteDeCarte({
  item,
  cadrage,
}: {
  item: MenuItem;
  cadrage: "centre" | "bas";
}) {
  return (
    <Link href={itemHref(item)} className="group block">
      {/* Le cadre 4/5 — un peu moins haut que le 3/4 d'avant, pour que la
          rangée de trois garde ses assiettes dans le champ visible à 1 440
          comme à 390. Pas de filet autour : la photographie de studio porte
          déjà son fond noir, un cadre par-dessus ferait une boîte dans la
          boîte. */}
      <div className="relative block aspect-[4/5] w-full overflow-hidden">
        {/* À ne pas faire, la loi du 22-10 : le cadre n'est pas assombri,
            pas lavé, pas voilé. La photographie arrive telle que mesurée.
            Le fond noir du studio reste donc visible — c'est lui qui laisse
            les verres flotter sur la bande de nuit du bar. */}
        <img
          src={item.image}
          alt={item.name}
          className={`h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
            cadrage === "bas" ? "object-bottom" : "object-center"
          }`}
        />
      </div>

      {/* Le filet est celui des autres rangées de la page ; l'écriture du
          plat se lit SOUS son cadre, jamais dessus.

          ORDRE DU 2026-10-29 (« revoie un peu … les cartes de repas de la
          page terrasse ») : la flèche quitte la ligne de la catégorie — elle
          y partageait une ligne de 10 px et se lisait comme un ornement —
          et vient fermer celle du NOM. La carte se lit alors en trois temps
          nets : la catégorie, le nom avec sa porte, la description. */}
      <div className="mt-6 border-t border-ivoire/10 pt-5">
        <p className="text-[10px] uppercase tracking-[0.28em] text-metal">
          {item.categoryLabel}
        </p>

        <div className="mt-3 flex items-baseline justify-between gap-4">
          <h3 className="font-revolve text-[1.6rem] leading-[1.05] tracking-[-0.01em] text-ivoire">
            {item.name}
          </h3>

          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-metal transition-transform duration-300 group-hover:translate-x-1" />
        </div>

        {item.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-ivoire/70">
            {item.description}
          </p>
        )}
      </div>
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
  enCarte = false,
  horsSlug,
}: {
  space: SpaceType;
  limit?: number;
  /* Le gabarit de rangée : trois cartes côte à côte, un rendez-vous parmi
     d'autres. `enTraversee` pose LE rendez-vous seul, en deux volets —
     l'image à gauche, l'écriture à droite — la mise en avant demandée pour
     la boîte : « mets en avant le prochain événement ». */
  enTraversee?: boolean;
  /* ORDRE DU 2026-10-30 — « page /boite : mets l'event qui se situe en bas
     de [la section 03] dans la section et redessine-le en style carte ».
     Le rendez-vous n'est plus une traversée ouverte sur la page : il devient
     une CARTE fermée, un cadre `bg-noir-profond` bordé, l'image d'un côté,
     l'écriture de l'autre. Le gabarit ne sert qu'à `/club`. */
  enCarte?: boolean;
  /* Ordre du 2026-10-30 : la fiche d'un rendez-vous demande les AUTRES
     soirées du même lieu. Le rendez-vous qu'on lit ne se redit pas lui-même
     dans sa propre rangée — `horsSlug` le retire de la sélection. */
  horsSlug?: string;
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
    .filter((item) => item.slug !== horsSlug)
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

  /* LA CARTE DE LA BOÎTE — un cadre fermé, deux volets.

     Ce qui fait la carte et non la traversée : le filet fait le tour, le fond
     `bg-noir-profond` décolle le rendez-vous du vert de la section, et les
     deux volets sont DANS le cadre. L'écriture ne se pose toujours pas sur la
     photographie (loi du 2026-10-06) : la date, le titre et l'extrait vivent
     dans la colonne de droite, et la porte ferme la carte sur son filet.

     `mt-16` / `md:mt-20` : l'air entre les mots de « 03 / Réservez votre
     nuit » et la carte. La marge vit ici parce que le composant rend `null`
     quand la sélection est vide — une enveloppe de page laisserait alors un
     vide de 80 px sous le texte. */
  if (enCarte) {
    return (
      <ul className="mt-16 grid gap-y-10 md:mt-20">
        {rangee.map((item) => (
          <li key={item.slug}>
            <Link
              href={`/events/${item.slug}`}
              className="
                group grid overflow-hidden border border-ivoire/15
                bg-noir-profond transition-colors duration-500
                hover:border-or/60 md:grid-cols-[1.1fr_1fr]
              "
            >
              <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[340px]">
                {item.image?.url && (
                  <img
                    src={item.image.url}
                    alt={item.image.alt ?? item.title}
                    className="
                      absolute inset-0 h-full w-full object-cover
                      transition-transform duration-700
                      group-hover:scale-[1.03]
                    "
                  />
                )}
              </div>

              <div className="flex flex-col justify-between p-7 sm:p-9 lg:p-10">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-[10px] uppercase tracking-[0.28em] text-metal">
                      {dateDuRendezVous(item)}
                    </p>

                    {item.category && (
                      <span className="text-[9px] uppercase tracking-[0.3em] text-ivoire/50">
                        {item.category}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-6 font-revolve text-[clamp(1.9rem,4vw,2.9rem)] leading-[0.95] text-ivoire">
                    {item.title}
                  </h3>

                  {item.excerpt && (
                    <p className="mt-4 line-clamp-3 max-w-[480px] text-sm leading-7 text-metal">
                      {item.excerpt}
                    </p>
                  )}
                </div>

                <div className="mt-8 flex items-center justify-between gap-4 border-t border-ivoire/10 pt-5">
                  <span className="text-[10px] uppercase tracking-[0.25em] text-ivoire/70 transition-colors group-hover:text-or">
                    Le rendez-vous
                  </span>

                  <span className="flex h-9 w-9 items-center justify-center border border-ivoire/20 transition-colors duration-300 group-hover:border-or group-hover:text-or">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  /* UNE SEULE CARTE NE SE POSE PAS DANS LE TIERS D'UNE RANGÉE DE TROIS : la
     maison ne laisse pas un orphelin contre de la pierre vide (loi de la carte
     du 2026-10-17). Quand la sélection ne tient qu'un rendez-vous, la rangée
     prend donc la traversée — l'image et son écriture côte à côte. Les deux
     appels qui précèdent l'ordre du 2026-10-30 (`/terrasse`, `/club`) ont
     trois cartes ou demandent déjà la traversée : leur dessin ne bouge pas. */
  const traverse = enTraversee || rangee.length === 1;

  return (
    <ul
      className={
        traverse
          ? "grid gap-y-10"
          : "grid gap-x-8 gap-y-12 md:grid-cols-3"
      }
    >
      {rangee.map((item) => (
        <li key={item.slug}>
          <Link
            href={`/events/${item.slug}`}
            className={`group block ${
              traverse ? "md:grid md:grid-cols-2 md:items-start md:gap-12" : ""
            }`}
          >
            <div
              className={`relative block w-full overflow-hidden border border-ivoire/15 ${
                traverse ? "aspect-[16/10] md:aspect-[4/3]" : "aspect-[16/10]"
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
            <div className={traverse ? "md:-mt-5" : ""}>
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

/* =========================================================
   LES FAITS D'UN RENDEZ-VOUS — la bande à trois carreaux
========================================================= */

/* ORDRE DU 2026-10-30 — « donne un peu plus de corps aux pages des
   événements », et l'inscription devient une page à part. La fiche et sa page
   d'inscription montrent les mêmes faits de la même soirée : si la bande est
   écrite deux fois, l'heure d'un même rendez-vous peut se mettre à différer
   d'une page à l'autre.

   Les valeurs viennent toutes des colonnes de la base (`toEventDetail`), et
   chaque ligne se retire quand sa colonne est vide : une durée non posée ne
   s'invente pas, un lieu sans nom ne se devine pas. `space` et `duration` ne
   sont donc pas des ornements de la rangée du bas — ce sont les deux colonnes
   que la console peut laisser vides.

   La rangée reste à trois carreaux (`sm:grid-cols-3`) et non quatre : le
   quatrième serait une ligne bancale sous 640, et le compte des places se lit
   déjà dans le formulaire, en une ligne écrite. */
export function FaitsDuRendezVous({
  date,
  time,
  duration,
  location,
  space,
}: {
  date: string;
  time: string;
  duration: string;
  location: string;
  space?: string;
}) {
  return (
    <section className="nubi-shell py-16">
      <div className="grid divide-y divide-ivoire/10 border border-ivoire/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="p-6">
          <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
            Date
          </p>

          <div className="mt-3 flex items-start gap-3">
            <CalendarDays className="mt-0.5 h-4 w-4 text-metal" />

            <span className="text-sm capitalize text-ivoire">{date}</span>
          </div>
        </div>

        <div className="p-6">
          <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
            Horaires
          </p>

          <div className="mt-3 flex items-start gap-3">
            <Clock3 className="mt-0.5 h-4 w-4 text-metal" />

            <span className="text-sm text-ivoire">
              {time}

              {duration && (
                <span className="mt-1 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
                  {duration} de rendez-vous
                </span>
              )}
            </span>
          </div>
        </div>

        <div className="p-6">
          <p className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
            Lieu
          </p>

          <div className="mt-3 flex items-start gap-3">
            <MapPin className="mt-0.5 h-4 w-4 text-metal" />

            <span className="text-sm text-ivoire">
              {space && (
                <span className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-metal">
                  {space}
                </span>
              )}

              {location}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
