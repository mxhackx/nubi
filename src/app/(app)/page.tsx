"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight, ArrowRight, ChevronLeft, ChevronRight, Send, Star } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { NUBI_VIDEO_HERO } from "@/lib/nubi/media";
import { surInscription } from "@/lib/nubi/inscriptions";
import { Cta } from "./components/nubi-ui";
import {
  fetchGallery,
  fetchNews,
  fetchReviews,
  fetchSpaces,
  sendReviewMessage,
  type ApiGalleryAlbum,
  type ApiGalleryImage,
  type ApiNews,
  type ApiReview,
  type ApiSpace,
  type SpaceType,
} from "@/lib/nubi/api";

/* =========================================================
   WORLDS — libellés locaux, description et image depuis la base
========================================================= */

/* Chaque univers a sa couleur de lieu, mais elle ne se montre que sur la
   reponse au survol de « Decouvrir », jamais a l'etat repose. Sur l'accueil,
   la regle du 2026-10-06 s'applique : le dehors y rend son bleu de mer a
   l'argent (`lumiere`, que la surface assombrit ou eclaire selon son fond),
   et ne garde que le rouge des tables et le neon de la piste — la signature
   de la boite est preservee, elle. Les trois pages des espaces reprennent
   chacune leur couleur pleine chez elles.

   LOI DU 2026-10-21 — les faces de survol changent avec le deplacement de
   l'ecriture SOUS la photo. Les carreaux n'etaient plus qu'un tapis d'encre
   sous leurs mots : ils portent desormais le blanc de la page. Or
   `rouge-clair` (#d9614f) et `violet-clair` (#b155dd) sont les faces mesurees
   pour un fond SOMBRE — 3,6 et 4,0 sur le blanc de la marque, sous le plancher
   de la maison. Le rouge prend donc sa face de jour (`table`, le rouge-vin a
   9,2 deja valide sur la pierre) et la piste rend son neon a l'accent
   d'ecriture du jour (`or`, rendu violet par la portee `nubi-jour`, 6,6) : le
   violet plein ne redescend pas sur le blanc, il reste dans sa page et dans
   son halo. L'argent de la terrasse, lui, n'avait rien a changer — la portee
   du jour le rendait deja profond.

   L'ordre de visite est celui du lieu : on commence dehors. Les carreaux
   n'ont plus de largeur attachee a leur rang — la composition du 2026-10-16
   les veut egaux —, donc la silhouette de la bande ne bouge pas quand le
   contenu tourne : seule la tete de liste change. */

const worldLabels: {
  type: SpaceType;
  title: string;
  subtitle: string;
  href: string;
  fallbackImage: string;
}[] = [
  {
    type: "TERRASSE",
    title: "LES TERRASSES",
    subtitle: "AIR · LUMIÈRE · COCKTAILS",
    href: "/terrasse",
    fallbackImage: NUBI_IMAGES.terrasseCabanesAlignees,
  },
  {
    type: "RESTAURANT",
    title: "LE RESTAURANT GASTRONOMIQUE",
    subtitle: "GASTRONOMIE",
    href: "/restaurant",
    fallbackImage: NUBI_IMAGES.evenementGrandeTable,
  },
  {
    type: "BOITE",
    title: "LA BOÎTE DE NUIT",
    subtitle: "MUSIQUE · ÉNERGIE · MOUVEMENT",
    href: "/club",
    fallbackImage: NUBI_IMAGES.salleNeonEscaliers,
  },
];

/* L'ordre de visite, en une seule fois pour toute la page : les carreaux des
   univers le portent, la bande des rendez-vous s'y range. Le puiser dans
   `worldLabels` plutôt que d'écrire un second tableau évite qu'un jour les
   deux listes se contredisent sur lequel des trois lieux ouvre la rangée. */

const ORDRE_DE_VISITE: SpaceType[] = worldLabels.map((world) => world.type);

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

/* Les deux libellés longs que la carte de rendez-vous porte sur sa photo et
   sous elle : le mois entier sous le quantième, la date entière sous l'image.
   Ils sortent du fuseau du lieu comme le reste, jamais de celui du serveur —
   une soirée cotée autour de minuit basculerait sinon d'un jour selon la
   machine qui la rend. */
const monthFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  month: "long",
});

const yearFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  year: "numeric",
});

const publishedTime = (news: ApiNews) =>
  news.publishedAt ? new Date(news.publishedAt).getTime() : 0;

/* --- Le rang d'un rendez-vous dans la bande de l'accueil -----------------
   ORDRE DU 2026-10-30 — « les événements à venir doivent être prioritaires
   sur la page d'accueil … les événements proches puis les à la une puis les
   autres s'il reste une place ». La bande ne se lit donc plus à l'ancienneté
   de publication : elle se lit au temps qui reste.

   Quatre étages, du plus digne d'une place au moins digne :
     0 · il approche   — `eventStartAt` est maintenant ou plus tard ; le plus
                         proche passe devant.
     1 · il est à la une — `featured`, mais la soirée est déjà tenue.
     2 · il est passé   — daté, ni à venir ni à la une.
     3 · il n'a pas de date — il ne peut promettre aucun rendez-vous.

   Un rendez-vous sans heure de fin est jugé sur sa seule heure de début. */
const ETAGE_A_VENIR = 0;

const debutDe = (news: ApiNews) =>
  news.eventStartAt ? new Date(news.eventStartAt).getTime() : null;

const finDe = (news: ApiNews) => {
  const debut = debutDe(news);

  if (debut === null) return null;

  return news.eventEndAt ? new Date(news.eventEndAt).getTime() : debut;
};

function etageDuRendezVous(news: ApiNews, maintenant: number) {
  const fin = finDe(news);

  if (fin === null) return 3;
  if (fin >= maintenant) return ETAGE_A_VENIR;
  if (news.featured) return 1;

  return 2;
}

const comparerRang =
  (maintenant: number) => (left: ApiNews, right: ApiNews) => {
    const etageGauche = etageDuRendezVous(left, maintenant);
    const etageDroit = etageDuRendezVous(right, maintenant);

    if (etageGauche !== etageDroit) return etageGauche - etageDroit;

    const debutGauche = debutDe(left);
    const debutDroit = debutDe(right);

    /* À venir : la date la plus proche ouvre la rangée. Tous les autres
       étages : la plus récente ferme la marche, à date de publication égale
       si la soirée n'en porte pas. */
    if (etageGauche === ETAGE_A_VENIR) {
      if (debutGauche !== debutDroit) {
        return (debutGauche ?? Infinity) - (debutDroit ?? Infinity);
      }
    } else if (debutGauche !== debutDroit) {
      return (debutDroit ?? 0) - (debutGauche ?? 0);
    }

    return publishedTime(right) - publishedTime(left);
  };

/* L'heure du lieu, prise à l'heure près : « 18 — 23 ». */
const hourFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const heureDuLieu = (iso: string | null) =>
  iso ? hourFormatter.format(new Date(iso)).slice(0, 2) : "";

function toHomeEvent(news: ApiNews) {
  const datedAt = news.eventStartAt ?? news.publishedAt;
  const date = datedAt ? new Date(datedAt) : null;

  /* LE RENDEZ-VOUS DEVIENT UNE LIGNE — composition de `nubi-blanc`.

     La date était un piédestal : un quantième de 52 px dans une colonne de
     110 px à gauche, le mois en étiquette au-dessous, et l'heure écrite deux
     colonnes plus loin. Le lecteur devait donc relier un chiffre isolé à un
     titre séparé par une photo. Ici tout le temps se lit d'un seul tenant,
     « 19 SEPT · 18 — 23 », dans l'étiquette posée au-dessus du titre : c'est
     le titre qui a la parole la plus forte de la ligne, maintenant que le
     chiffre n'est plus là pour crier.

     Sans heure de fin connue la ligne ne dit qu'une heure ; sans date elle se
     retire plutôt que d'inventer. */
  const debut = heureDuLieu(news.eventStartAt);
  const fin = heureDuLieu(news.eventEndAt);
  const horaires = debut ? (fin ? `${debut} — ${fin}` : debut) : "";

  const quantieme = date
    ? `${dayFormatter.format(date)} ${shortMonthFormatter
        .format(date)
        .replace(".", "")
        .toUpperCase()}`
    : "";

  /* Les trois pièces que la carte sépare — le quantième seul, posé en gros sur
     la photo ; le mois entier à son pied ; la date longue sous l'image. Elles
     viennent du gabarit de l'agenda (`EventCard` de `/blog`), où le chiffre
     doit se lire d'abord et se relire en entier ensuite. */
  const chiffre = date ? dayFormatter.format(date) : "";
  const mois = date
    ? monthFormatter.format(date).replace(".", "").toUpperCase()
    : "";
  const dateLongue = date
    ? `${dayFormatter.format(date)} ${monthFormatter
        .format(date)
        .replace(".", "")
        .toUpperCase()} ${yearFormatter.format(date)}`
    : "";

  return {
    slug: news.slug,
    rendezVous: [quantieme, horaires].filter(Boolean).join(" · "),
    chiffre,
    mois,
    dateLongue,
    horaires,
    title: news.title.toUpperCase(),
    category: (news.category ?? "").toUpperCase(),
    place: news.space?.name ?? "",
    description: news.excerpt ?? "",
    image: news.image?.url ?? "",
    peutSinscrire: surInscription(news),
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

  /* UN RENDEZ-VOUS PAR LIEU, CLASSÉ AU TEMPS QUI RESTE — le brief du
     2026-10-27 (« classez les événements par lieu ») tient : la travée montre
     les trois univers du lieu, pas trois nuits de la même boîte. Ce qui change
     le 2026-10-30, c'est QUELLE soirée représente un lieu et DANS QUEL ORDRE
     elles se suivent — voir `comparerRang` : le plus proche d'abord, puis les
     à la une, puis les autres.

     Chaque lieu engage donc son mieux classé, non son dernier publié. S'il
     reste une place libre — un lieu sans rendez-vous, ou moins de trois lieux
     servis — elle est prise par le rendez-vous suivant du même rang, quitte à
     montrer deux cartes du même univers plutôt que laisser la travée
     incomplète. Un rendez-vous sans espace attaché ne vole toujours pas une
     place à un lieu : il ne remplit qu'une place déjà libre.

     L'ordre des cartes est celui du rang, plus celui de la visite
     (`ORDRE_DE_VISITE`) : la maison a demandé « proches, puis à la une, puis
     les autres », et cette phrase est un ordre de lecture. */
  const upcomingEvents = useMemo(() => {
    const maintenant = Date.now();
    const rangés = [...(news ?? [])].sort(comparerRang(maintenant));

    const parLieu = new Map<string, ApiNews>();

    for (const item of rangés) {
      const type = item.space?.type;

      if (type && !parLieu.has(type)) parLieu.set(type, item);
    }

    const choisis = new Set<ApiNews>();

    for (const type of ORDRE_DE_VISITE) {
      const item = parLieu.get(type);

      if (item) choisis.add(item);
    }

    /* Trois places, pas une de plus : la travée de la bande est en trois
       colonnes. */
    for (const item of rangés) {
      if (choisis.size >= 3) break;

      choisis.add(item);
    }

    return rangés.filter((item) => choisis.has(item)).slice(0, 3).map(toHomeEvent);
  }, [news]);

  return (
    <section
      id="events"
      className="
        nubi-jour
        nubi-agenda
        relative overflow-clip
        bg-blanc
        px-6 py-14
        md:px-12 md:py-20
        lg:px-20
      "
    >
      {/* Le `lg:py-12` que portait cette bande est retiré (mesure du
          2026-10-27) : elle était la seule de l'accueil à resserrer son air à
          48 px au-dessus de 1 024, quand ses six voisines tiennent 80. */}

      {/* ATMOSPHERE — LES DEUX NAPPES SONT RETIRÉES LE 2026-10-30 (ordre :
          « dans au programme retire le dégradé de fond en gris »). La bande
          portait deux disques flous, `bg-lumiere/[0.09]` sous 160 px de flou à
          gauche, `bg-halo/[0.1]` sous 180 px en bas à droite. Sur le blanc de
          la marque, le rôle `lumiere` de jour rend l'argent profond (#4a5661)
          : ce que le visiteur voyait donc n'était pas une température mais une
          traînée grise sur la pierre, et la maison ne peint pas de gris sur
          son fond — loi du 23-10 sur les nappes, remise en main propre ce jour.

          `nubi-agenda` reste sur la racine : c'est lui qui tient le ciel de
          l'agenda pour les écritures d'accent, les filets et les cartes, et la
          page `/events` répond le même rôle. Ce qui tombe est la décoration
          posée par la bande, pas sa portée.

          La bande se rogne toujours en `overflow-clip` et non `overflow-hidden`
          : une boîte `hidden` est un scrollport, et `view()` y rattachait ses
          cartes, qui montaient donc sur une progression figée — voir la note
          du `<main>`. */}

      {/* LE PLAN, RETIRÉ LE 2026-10-29 (« retire les trucs bizarres qui sont
          en bas des trois espaces et en bas des 3 events »). La bande finit
          de nouveau sur son air seul ; `components/nubi-plan.tsx` et son
          `nubi-plan` de `globals.css` restent en place, sans appel. */}

      {/* `text-noir` est le déclencheur : c'est lui qui rend les rôles `or` et
          `lumiere` à leur valeur de jour dans toute la bande. */}

      <div className="relative mx-auto max-w-[1500px] text-noir">

        {/* HEADER */}

        {/* Le rang de tête se pile et se centre en portrait : le titre et sa
            note ne tenaient pas côte à côte dans 390 px. Le titre à gauche et
            la note à droite reviennent avec la place, à partir de md. */}

        <div className="mb-14 grid gap-8 text-center md:grid-cols-12 md:items-end md:text-left lg:mb-10">

          <div className="md:col-span-7">

            {/* NUMÉROS RETIRÉS LE 2026-10-28 (« les 01, 02, 03 de l'accueil,
                retire »). L'étiquette annonçait la section ; le numéro annonçait
                un rang que la page n'a jamais eu à tenir — « Événements » est
                venu avant « Les univers », puis après, et la numérotation
                restait fausse à chaque remonte. Le mot seul garde l'office. */}
            <span className="nubi-etiquette">
              Événements
            </span>

            <h2
              className="
                mt-7 font-revolve
                text-5xl leading-[0.85]
                md:text-7xl
                lg:mt-4 lg:text-[3.4rem]
              "
            >
              AU
              <br />
              <span className="text-ivoire/45">
                PROGRAMME.
              </span>
            </h2>

          </div>

          <div className="md:col-span-4 md:col-start-9">

            <p className="mx-auto max-w-sm text-base leading-8 text-encre/70 md:mx-0">
              Des nuits particulières, des artistes, des performances
              et des rendez-vous qui donnent un autre rythme à <span className="font-revolve">NUBI</span>.
            </p>

            {/* BRIEF DU 2026-10-27 — « ajoute un bouton "Tous les
                événements" », et son point général « harmoniser les boutons
                sur tout le site ». La porte quittait donc son simple filet
                souligné pour la matière du site : `Cta`, le primitif partagé
                des pages, en glace frugale. Pas de pleine plaque — le plein
                reste la main tendue du bandeau, « Réserver », et la
                réservation se porte déjà dans le chrome. */}
            <Cta href="/blog" variant="outline" className="mt-7">
              Tous les événements
            </Cta>

          </div>
        </div>

        {/* LES LIGNES — composition de `nubi-blanc` : plus de rendez-vous rangés
            en quatre colonnes, mais trois lignes séparées d'un seul filet,
            image · écriture · flèche. La rangée se lève ligne par ligne par
            `nubi-cascade`, une famille déjà posée du site — pas un observateur
            inventé pour l'occasion.
            Sous 768 px la ligne ne se joue plus en colonnes : image, écriture
            et flèche s'empilent, centrés, dans l'ordre du DOM. L'alternance
            gauche-droite qui faisait respirer la liste en portrait relevait du
            quadrillage ; empilée, la photo prend toute la gouttière — elle se
            voit davantage, pas moins.

            À partir de 1024 px, la liste devient une TRAVÉE de trois cartes :
            le quai tient cette bande à hauteur d'écran, et trois lignes
            empilées mesuraient 1 237 px pour 812 disponibles — 425 px de
            rendez-vous rognés à chaque passage. Le contenu ne bouge pas, c'est
            l'axe qui tourne : la photo garde son 16/10. Les filets que ce
            paragraphe laissait — celui du bas de ligne, devenu filet de colonne
            — sont retirés le 2026-10-28, voir l'ordre sous la liste. */}

        {/* BARRES RETIRÉES LE 2026-10-28 (« les barres de séparation des
            sections, retire aussi »). Cette liste tenait trois filets : un sous
            chaque ligne et un aux deux bouts de la rangée en dessous de 1 024 px,
            et un de colonne au-dessus. Les trois rendez-vous se séparent
            désormais par leur seul `py-8` — la maison range, elle ne grille pas. */}
        {/* LA CARTE, ORDRE DU 2026-10-29 — « une sorte de carte qui contient
            l'image et les textes de l'image ». La photo et son écriture ne
            flottent plus l'une sous l'autre : elles tiennent dans une seule
            boîte au filet d'encre, l'image à l'arête, le texte à l'intérieur.
            La carte n'existe pas sur la tablette, qui garde sa LIGNE (photo de
            300 px, écriture à droite) : `md:border-0` l'éteint, `lg:border` la
            rallume. Les cartes se séparent ensuite par le `gap-y-10` de la
            liste, pas par un trait. */}
        <ul className="grid gap-y-10 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-0">

          {upcomingEvents.map((event) => (
            <li key={event.slug}>
            <div className="group block h-full">
              <article
                className="
                  flex h-full flex-col justify-between text-left
                  border border-encre/12 bg-white
                  md:grid md:grid-cols-[minmax(0,300px)_minmax(0,1fr)_auto]
                  md:items-center
                  md:gap-8
                  md:border-0
                  md:bg-transparent
                  md:py-10
                  lg:flex lg:h-full lg:flex-col lg:justify-between lg:border lg:bg-white lg:py-0
                "
              >

                {/* IMAGE */}
                {event.image && (
                <Link
                  href={`/events/${event.slug}`}
                  className="
                    relative block aspect-[4/3] w-full overflow-hidden
                    bg-noir-profond
                    md:aspect-[16/10] md:max-w-[300px]
                    lg:aspect-[4/3] lg:max-w-none
                  "
                >
                  <img
                    src={event.image}
                    alt={event.title}
                    className="
                      h-full w-full object-cover
                      transition-transform duration-700
                      group-hover:scale-[1.03]
                    "
                  />

                  <div className="
                    absolute inset-x-0 bottom-0 h-[46%]
                    bg-gradient-to-t from-noir via-noir/70 to-transparent
                    md:hidden
                    lg:block
                  " />

                  <div className="
                    absolute inset-x-0 bottom-0 flex items-end justify-between
                    p-5
                    md:hidden
                    lg:flex
                  ">
                    <div className="flex items-end gap-2">
                      <span className="font-revolve text-5xl leading-none text-metal">
                        {event.chiffre}
                      </span>

                      <span className="pb-1 text-[12px] uppercase tracking-[0.25em] text-lumiere">
                        {event.mois}
                      </span>
                    </div>

                    {event.category ? (
                      <span className="text-[11px] uppercase tracking-[0.3em] text-ivoire/60">
                        {event.category}
                      </span>
                    ) : null}
                  </div>

                  <div className="
                    absolute bottom-0 left-0 h-[2px] w-0 bg-lumiere
                    transition-all duration-700 group-hover:w-full
                    md:hidden
                    lg:block
                  " />
                </Link>
                )}

                {/* ÉCRITURE */}
                <div className="flex flex-1 flex-col justify-between w-full px-5 py-6 md:w-auto md:px-0 md:py-0 lg:px-6 lg:py-6">
                  <div>
                    <p className="
                      flex items-center justify-between gap-4
                      text-[12px] font-medium uppercase tracking-[0.2em] text-metal
                      md:block md:tracking-[0.25em]
                      lg:flex lg:items-center
                    ">
                      <span className="md:hidden lg:inline">
                        {event.dateLongue}
                      </span>
                      <span className="hidden md:inline lg:hidden">
                        {event.rendezVous}
                      </span>

                      {event.horaires ? (
                        <span className="md:hidden lg:inline">
                          {event.horaires}
                        </span>
                      ) : null}
                    </p>

                    <Link href={`/events/${event.slug}`} className="block">
                      <h3
                        className="
                          mt-3 font-revolve
                          text-3xl leading-none
                          hover:text-or transition-colors
                          md:text-4xl
                          lg:text-[1.7rem]
                        "
                      >
                        {event.title}
                      </h3>
                    </Link>

                    <Link href={`/events/${event.slug}`} className="block">
                      <p className="mt-4 max-w-lg text-base leading-8 text-encre/70 lg:line-clamp-3">
                        {event.description}
                      </p>
                    </Link>
                  </div>

                  {/* L'ESPACE MIS EN ÉVIDENCE & LE BOUTON À DROITE

                      ORDRE DU 2026-10-30 — « il a un design particulier sur le
                      premier event de la page d'accueil : espace en fond noir
                      côté gauche, s'inscrire côté droit … fais pareil pour les
                      2 autres », puis « par contre là où il n'a pas
                      d'inscription, pas besoin d'en créer ».

                      Le pied de carte ne se dessine donc plus en deux gabarits.
                      TOUTES les cartes portent la même ligne : la plaque noire
                      du lieu à gauche (le point orange ne s'allume que quand la
                      liste est ouverte) et, à droite, la porte d'inscription
                      seulement là où `surInscription` en ouvre une. Une nuit
                      ouverte garde la plaque, pas un bouton qui promettrait une
                      liste qu'elle ne tient pas.

                      LA LIGNE NE SE CASSE PLUS (`flex-nowrap`) : un nom de lieu
                      long (« Le restaurant gastronomique ») renvoyait le bouton
                      sous la plaque, à gauche. La plaque cède de la largeur
                      (`min-w-0`) et son écriture passe à la ligne dans son
                      cadre noir ; la porte, elle, garde sa taille et son arête
                      droite (`shrink-0`). */}
                  <div className="mt-6 flex flex-nowrap items-center justify-between gap-3 border-t border-encre/10 pt-4">
                    {event.place || event.category ? (
                      <span className="inline-flex min-w-0 items-center gap-2 px-3 py-1.5 text-[11px] font-semibold uppercase leading-4 tracking-[0.2em] bg-noir text-blanc shadow-xs">
                        {event.peutSinscrire && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-or animate-pulse" />
                        )}

                        <span className="min-w-0 md:hidden lg:inline">
                          {event.place || event.category}
                        </span>
                        <span className="hidden min-w-0 md:inline lg:hidden">
                          {[event.place, event.category].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                    ) : (
                      <span />
                    )}

                    {event.peutSinscrire && (
                      <Link
                        href={`/events/inscription?soiree=${event.slug}`}
                        className="inline-flex shrink-0 items-center gap-2 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] bg-or text-blanc hover:bg-noir transition-colors duration-300 shadow-sm"
                      >
                        <span>S&apos;inscrire</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </div>

                {/* ARROW TABLETTE */}
                <Link
                  href={`/events/${event.slug}`}
                  className="
                    hidden h-11 w-11 shrink-0
                    items-center justify-center
                    border border-encre/15
                    text-encre/60
                    transition-all duration-500
                    group-hover:border-lumiere
                    group-hover:bg-lumiere
                    group-hover:text-blanc
                    md:flex lg:hidden
                  "
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>

              </article>
            </div>
            </li>
          ))}

        </ul>
      </div>
    </section>
  );
}

/* =========================================================
   GALERIE — la rangée de cadres, composition de `nubi-blanc`
========================================================= */

/* La bande typographique du milieu cède sa place à une rangée d'images :
   c'est la section `Gallery` de `nubi-blanc`, peinte aux couleurs du lieu.
   Trois règles de la maison tiennent ici plus que la copie :

   · rien sur les photos — pas de voile, pas de titre posé dessus, pas de
     `brightness` au repos. La légende est dans l'`alt`, l'appel est dans la
     tête de bande ;
   · angle droit — les cadres sont bordés d'un filet, non arrondis ;
   · l'entrée est en CSS — `nubi-cascade`, déjà posée pour la liste des
     rendez-vous : les cadres montent tour à tour, aucune ligne de JS de plus
     et le total des `@keyframes` du site ne bouge pas.

   DOUZE CADRES, deux rangées de six, puisés en tournant dans les albums.
   La loi du 2026-10-21 : « douze photos sur PC, puisqu'une seule bande de
   photos s'y montre ». Le cycle suit l'ordre de visite du lieu (dehors →
   salle → piste), déjà rendu par la route, et s'arrête au douzième : la
   galerie de l'accueil est un aperçu, les six images de chaque album restent
   sur `/galerie`. Le cycle plutôt que le groupement fait le travail
   éditorial — une rangée ne se lit pas comme « la terrasse », elle se lit
   comme le lieu entier.
   Il démarre à la seconde image de chaque album, la couverture étant déjà la
   planche que le visiteur voit de monter juste au-dessus.

   La bande se rogne en `overflow-clip`, pas en `overflow-hidden` (voir la note
   du `<main>`) : tant qu'elle était un scrollport, ses cadres montaient sur
   une progression figée par leur seule position dans le document, et la
   rangée du bas restait à `opacity: 0` — quatre images vues huit, ce que la
   page rapportait comme « les 8 images ne sont pas toutes là ». */

const CADRES_D_APERCU = 12;

/* Quatre cadres en portrait — ordre du 2026-10-29 : « pour la galerie sur
   mobile mets 4-5 images ». Quatre tient la grille à deux colonnes en deux
   rangées pleines (2 × 2), sans le cadre orphelin qui prenait toute la
   largeur. Cinq aurait laissé une rangée finale dépareillée, six aurait
   doublé la bande pour ne plus rien montrer de nouveau.
   Les douze reviennent des `md` (768 px), en trois files de quatre : la fenêtre
   d'un bureau étroite est un `md`, pas un `lg`, et n'y montrer que quatre
   cadres laisserait les deux tiers de l'aperçu cachés sur un poste fixe. Les
   cadres de trop restent dans le DOM — une page d'accueil se sert au premier
   rendu, et un `matchMedia` qui les ajouterait après coup ferait sauter la
   montée de `nubi-cascade`. */
const CADRES_SUR_MOBILE = 4;

/* DIX sur le PC, en deux files de cinq — loi du 2026-10-22, qui rogne les
   douze de la loi du 2026-10-21.

   Le douze restait collectif (`CADRES_D_APERCU`) : les deux cadres de trop
   vivent dans le DOM et ne se cachent qu'en `lg`, exactement comme le trois
   en portrait se cache dès `md`. Le mobile garde trois cadres, la fenêtre
   étroite (`md`) ses douze en trois files de quatre.

   Cinq colonnes et non six avec dix cadres : à `lg:grid-cols-6`, la seconde
   file s'arrêtait à quatre et laissait deux cases vides — une dernière ligne
   bancale, ce que la carte s'était déjà vue reprocher. La grille passe donc
   à `lg:grid-cols-5`, deux files pleines. Mesure rendue sous 1 440 (quai de
   1 340 px, gouttière de 20) : le cadre passe de 206 × 258 à 252 × 315, la
   grille de 536 à 650 px. Le quai épinglé étant abrogé, la bande n'a plus de
   plafond à 812 : elle coule, ces 114 px ne rognent rien. */
const CADRES_EN_TRAVEE = 10;

function toFrame(album: ApiGalleryAlbum, photo: ApiGalleryImage, tour: number) {
  /* `||` et non `??` : la base rend des légendes vides aussi bien que
     nulles, et un `alt=""` rendrait le cadre décoratif — or ici chaque cadre
     est la seule trace écrite de ce qu'il montre, rien ne se lit dessus. */
  return {
    src: photo.media?.url ?? "",
    alt:
      photo.alt?.trim() ||
      `${album.title} — image ${tour + 1} sur ${album.images?.length ?? tour + 1}`,
  };
}

export function GallerySection() {
  const [albums, setAlbums] = useState<ApiGalleryAlbum[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchGallery()
      .then((galeries) => {
        if (!cancelled) setAlbums(galeries);
      })
      .catch(() => {
        if (!cancelled) setAlbums([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const cadres = useMemo(() => {
    if (!albums) return [];

    const rangs: ReturnType<typeof toFrame>[] = [];

    /* La couverture d'un album EST déjà la planche du dessus : la terrasse,
       le restaurant et la piste la montrent en grand dans la bande des trois
       univers. L'aperçu part donc de la seconde image de chaque album — et un
       `Set` ferme la porte à une photo qui se répéterait entre deux albums. */
    const couvertures = new Set(
      albums.map((album) => album.coverImage?.url).filter((url) => !!url)
    );

    const vus = new Set<string>();

    /* Un tour par album : la première image retenue de chacun, puis la
       seconde… Le cycle s'arrête au douzième cadre, jamais au milieu d'un tour,
       et il rend la main dès qu'aucun album n'a plus d'image à ce rang. */
    for (let tour = 0; rangs.length < CADRES_D_APERCU; tour += 1) {
      let reste = false;

      for (const album of albums) {
        const photo = album.images?.[tour];
        if (!photo) continue;
        reste = true;

        const src = photo.media?.url ?? "";
        if (!src || couvertures.has(src) || vus.has(src)) continue;

        vus.add(src);
        rangs.push(toFrame(album, photo, tour));

        if (rangs.length === CADRES_D_APERCU) break;
      }

      /* Les trois albums sont vides ou épuisés : on ne tourne pas pour rien. */
      if (!reste) break;
    }

    return rangs;
  }, [albums]);

  /* La loi des bandes nourries : la base n'a rien donné, la bande se retire.
     Un « DU JOUR AU SOIR. » au-dessus du vide serait une promesse sans réponse. */
  if (albums !== null && cadres.length === 0) return null;

  return (
    <section
      id="galerie"
      className="
        nubi-jour
        relative overflow-clip
        bg-blanc
        px-6 py-14
        md:px-12 md:py-20
        lg:px-20
      "
    >
      <div className="relative mx-auto max-w-[1500px]">
        <div className="mb-14 grid gap-8 text-center md:grid-cols-12 md:items-end md:text-left">
          <div className="md:col-span-7">
            <span className="nubi-etiquette">
              Galerie
            </span>

            <h2
              className="
                mt-7 font-revolve
                text-5xl leading-[0.85]
                text-ivoire
                md:text-7xl
                lg:mt-4 lg:text-[3.6rem]
              "
            >
              DU JOUR
              <br />
              <span className="text-ivoire/45">AU</span>
              <br />
              SOIR.
            </h2>
          </div>

          <div className="md:col-span-4 md:col-start-9">
            <p className="mx-auto max-w-sm text-base leading-8 text-encre/70 md:mx-0">
              Un aperçu du lieu, pris sur place. Les cadres tournent dans les
              trois univers, du dehors à la piste.
            </p>

            <Link
              href="/galerie"
              className="
                mt-7 inline-flex items-center gap-3
                text-[12px] uppercase
                tracking-[0.25em]
                text-ivoire/75
                transition-colors
                hover:text-metal
              "
            >
              Toute la galerie

              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <ul className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8 lg:grid-cols-5 lg:gap-5">
          {cadres.map((cadre, index) => (
            <li
              key={`${cadre.src}-${index}`}
              className={`
                group relative aspect-[4/5] overflow-hidden
                bg-noir-profond border border-ivoire/10
                transition-colors duration-500
                hover:border-metal/40
                ${index >= CADRES_SUR_MOBILE ? "hidden md:block" : ""}
                ${index >= CADRES_EN_TRAVEE ? "lg:hidden" : ""}
              `}
            >
              {/* Pas de `loading="lazy"` sur un cadre que le navigateur voit
                  au scroll : `nubi-cascade` joue à l'entrée dans le champ et
                  une image qui arrive après le montage casse la montée.

                  Le cadre porte son sol (`bg-noir-profond`, la teinte haute du
                  lieu) : une image qui n'est pas encore arrivée — ou qui
                  n'arrivera pas — laisse une plaque, jamais un trou dans la
                  grille. La photo est opaque et la couvre entièrement, donc
                  rien n'est assombri une fois le cadre rempli. */}
              <img src={cadre.src} alt={cadre.alt} className="nubi-photo nubi-crop-centre" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* =========================================================
   AVIS — le paquet de cartes, composition de `nubi-blanc`
========================================================= */

/* Une carte du dessus et deux derrière, qui montent d'un cran à chaque
   profondeur : c'est le `deck` de `nubi-blanc`, retourné aux couleurs du
   lieu, avec sa colonne de droite pour déposer un avis. Trois choses ne
   passent pas, parce qu'elles ne sont pas d'ici :

     · l'ombre portée — la profondeur se lit sur le décalage vertical, sur le
       filet et sur la plaque (papier blanc pur dessus, blanc de la page
       derrière — la perle d'argent est retirée du site), jamais sur
       une projection ;
     · la rotation des cartes de la pile — angle droit, une pile droite. La
       carte qui s'en va glisse à gauche et se ride, elle ne pivote pas ;
     · le verre du projet voisin — `.nubi-glass` EST la glace de la maison sur
       l'encre, mais elle ne porte aucune couleur de fond : posée sur trois
       cartes serrées, elle superpose leurs trois citations. Le paquet est donc
       plein, et la glace reste sur la porte d'à côté, le formulaire — qui, sur
       cette bande de jour, prend sa porcelaine (`.nubi-glass-jour`).

   Le rythme, lui, est revenu : la loi du 2026-10-21 redemande un défilement
   qui coule seul, et `TENUE_DU_PAQUET` le règle à 9 000 ms — pas aux 5 600 ms
   qui faisaient clignoter la bande. Les deux flèches du dessous le retournent
   toujours à la main, en 620 ms ; sous `prefers-reduced-motion`, la pile
   s'arrête et ne tourne plus qu'à la demande. */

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

/* Une carte se retourne sous la main, et le paquet coule seul entre deux
   mains. La loi du 2026-10-21 redemande le défilement automatique ; la mesure
   d'avant reste écrite ici pour qu'on ne le repasse pas à la vitesse qui l'a
   fait couper : à 5 600 ms, sur l'écran d'un téléphone, trois cartes qui se
   rechargent en fondu ne lisent pas un avis, elles clignotent. À 9 000 ms la
   phrase du dessus est finie avant que la suivante ne se présente, et la main
   posée sur le paquet l'arrête complètement.

   L'échange, lui, se joue en trois temps qui se chevauchent — c'est ce qui le
   distingue d'un simple affichage :

     · `SORTIE` (520 ms) : la carte du dessus se retire en accélérant
       (`ease-in`), comme un objet qu'on tire hors d'une pile — elle monte de
       22 px et se referme à 94 % pendant qu'elle glisse.
     · `BASCULE` (300 ms) : l'ordre du paquet tourne avant que la sortie soit
       finie. Les deux gestes se recouvrent, et le paquet ne reste jamais vide
       sous la main — c'est le point qui sépare une transition d'un effacement
       suivi d'un affichage.
     · `CRAN` (680 ms) : chaque profondeur remonte d'un cran, et elle le fait
       en vague — `VAGUE` (60 ms) de retard par carte, de sorte que celle qui
       arrive est déjà posée quand la dernière se décide. La courbe est une
       sortie longue (`ease-out-quint`), la seule du paquet à ralentir jusqu'à
       l'arrêt.

   Le texte, enfin, ne voyage pas collé à sa carte : il la suit de 14 px avec
   140 ms de retard, et la signature de 220 ms. Une carte qui arrive et une
   phrase qui la rattrape — c'est ce décalage qui donne au mouvement sa
   matière, et il ne peut pas se lire comme un clignotement : le texte part de
   55 %, jamais de vide. */
const SORTIE = 520;
const BASCULE = 300;
const CRAN = 680;
const VAGUE = 60;

/* La tenue du paquet, loi du 2026-10-21 : « un défilement automatique ce
   serait bien ». Elle était tombée à 5 600 ms et c'est à cette vitesse que la
   bande clignotait sur un téléphone — trois cartes qui se rechargent en fondu
   pendant qu'on en lit une. Elle revient à 9 000 ms : une citation de deux
   lignes se lit en 6 à 8 secondes, le paquet ne tourne donc plus jamais sous
   une phrase qu'on n'a pas finie. Et la reprise est gardée par trois verrous,
   pas par un seul : la main posée sur le paquet, la fenêtre passée dans une
   autre page, le réglage système du mouvement. */
const TENUE_DU_PAQUET = 9000;

/* Le réglage système du visiteur, écouté et non copié dans un état : une
   `setState` dans un effet rendrait deux fois, et le rendu serveur ne peut
   pas connaître le réglage du navigateur — `useSyncExternalStore` lui rend
   `false` au serveur, donc la page ne se décale pas à l'hydratation. */
function useMouvementReduce() {
  const subscribe = useCallback((surChangement: () => void) => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", surChangement);
    return () => media.removeEventListener("change", surChangement);
  }, []);

  const lis = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return useSyncExternalStore(subscribe, lis, () => false);
}

/* La remise au fond ne s'anime pas. Une carte qui a fini de sortir est
   replacée derrière le paquet sans traînée, puis y revient en fondu ; sinon,
   l'œil la suit traverser la bande de gauche à droite, et ce n'est plus une
   pile qui tourne mais une carte qui fait le tour.

   Un `requestAnimationFrame` ne suffirait pas : il court avant la peinture, et
   les deux états seraient recalculés ensemble — le saut serait animé quand
   même. Le second laisse passer une frame, le temps que la carte se pose. */
function useDeuxFrames(actif: boolean, surFin: () => void) {
  useEffect(() => {
    if (!actif) return;

    let second = 0;
    const premier = requestAnimationFrame(() => {
      second = requestAnimationFrame(surFin);
    });

    return () => {
      cancelAnimationFrame(premier);
      if (second) cancelAnimationFrame(second);
    };
  }, [actif, surFin]);
}

/* Les deux portées de la colonne de droite, dans l'écritures des champs du
   reste du site (`contact` pose exactement ces deux classes). */
const champAvis = "nubi-saisie w-full px-4 py-3.5 text-sm";
const etiquetteAvis = "mb-3 block text-[12px] uppercase tracking-[0.2em] text-ivoire/60";

export function ReviewsSection() {
  const [testimonials, setTestimonials] = useState<
    ReturnType<typeof toTestimonial>[] | null
  >(null);

  /* Le paquet n'est pas la liste : c'est un ordre. La base le forme, les deux
     flèches du dessous le font tourner — dans un sens comme dans l'autre. */
  const [ordre, setOrdre] = useState<string[]>([]);
  const [quittante, setQuittante] = useState<string | null>(null);
  const [revenante, setRevenante] = useState<string | null>(null);
  const [sens, setSens] = useState<1 | -1>(1);
  const [enPause, setEnPause] = useState(false);
  const mouvementReduce = useMouvementReduce();

  /* L'échange se joue en dehors du rendu : un drapeau d'occupation, pour que
     deux clics serrés ne retournent pas la même carte deux fois. */
  const ordreRef = useRef<string[]>([]);
  const echangeRef = useRef<number[]>([]);
  const occupeRef = useRef(false);

  const finirLeRetour = useCallback(() => setRevenante(null), []);
  useDeuxFrames(revenante !== null, finirLeRetour);

  useEffect(() => {
    ordreRef.current = ordre;
  }, [ordre]);

  useEffect(() => {
    let cancelled = false;

    fetchReviews()
      .then((reviews) => {
        if (cancelled) return;

        const cartes = reviews.map(toTestimonial);

        /* Le paquet se forme ici, dans l'ordre rendu par la base : rien n'est
           recopié par un effet après le rendu. */
        setTestimonials(cartes);
        setOrdre(cartes.map((carte) => carte.id));
      })
      .catch(() => {
        if (cancelled) return;

        setTestimonials([]);
        setOrdre([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* À la sortie du composant, l'échange en cours n'a plus de carte à
     retourner : les deux minuteurs se coupent, jamais ne survivent à la
     bande. */
  useEffect(
    () => () => {
      echangeRef.current.forEach((minuteur) => window.clearTimeout(minuteur));
      echangeRef.current = [];
    },
    []
  );

  /* L'échange se joue en dehors du rendu : un drapeau d'occupation, pour que
     deux clics serrés ne retournent pas la même carte deux fois. */

  const faireTourner = useCallback((sens: 1 | -1) => {
    const courant = ordreRef.current;
    if (courant.length < 2 || occupeRef.current) return;

    /* C'est toujours la carte du dessus qui quitte le paquet, dans un sens
       comme dans l'autre : ce qui change, c'est le bord où elle part. En
       arrière, la carte du fond remonte à la place — elle traverse deux
       crans, et c'est ce voyage plus long qui dit « on revient en arrière »
       sans qu'un carte ait à arriver par un côté pendant que l'autre en
       part. */
    const tete = courant[0];

    occupeRef.current = true;
    setSens(sens);
    setQuittante(tete);

    /* À 300 ms le paquet tourne alors que la partante n'a pas fini de sortir :
       les deux gestes se recouvrent, et c'est ce chevauchement qui fait une
       transition plutôt qu'un effacement suivi d'un affichage. La partante
       garde son départ jusqu'à 520 ms — remise en place dans le paquet, elle
       est déjà à zéro, et rien ne se repose brutalement sous l'œil. */
    echangeRef.current = [
      window.setTimeout(() => {
        setOrdre((current) =>
          sens === 1
            ? [...current.slice(1), current[0]]
            : [current[current.length - 1], ...current.slice(0, -1)]
        );
      }, BASCULE),

      window.setTimeout(() => {
        setQuittante(null);
        setRevenante(tete);
        occupeRef.current = false;
        echangeRef.current = [];
      }, SORTIE),
    ];
  }, []);

  const avancer = useCallback(() => faireTourner(1), [faireTourner]);
  const reculer = useCallback(() => faireTourner(-1), [faireTourner]);

  /* LE PAQUET COULE SEUL — loi du 2026-10-21 : « pour les avis, un
     défilement automatique ce serait bien ». Trois verrous, pas un seul,
     parce que c'est l'absence de verrous qui l'avait fait couper :
     le réglage système du mouvement l'éteint, la main posée sur la pile
     (survol, ou focus clavier dans une carte) le tient, et la fenêtre le
     coupe d'elle-même quand elle passe derrière une autre page — un paquet
     qui tourne dans un onglet caché arrive changé quand on y revient, sans
     qu'on ait rien lu.

     `faireTourner` garde son drapeau d'occupation : une carte en plein
     échange ne se retourne pas une seconde fois, donc le minuteur n'a pas à
     connaître la durée du geste. Et une seule carte ne se défile pas : la
     reprise à deux cartes au-dessus. */
  useEffect(() => {
    if (mouvementReduce || enPause || ordre.length < 2) return;

    const minuteur = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;

      faireTourner(1);
    }, TENUE_DU_PAQUET);

    return () => window.clearInterval(minuteur);
  }, [mouvementReduce, enPause, ordre, faireTourner]);

  const total = testimonials?.length ?? 0;

  /* La loi est nette : pas d'avis, pas de bande. Un « ILS L'ONT VÉCU. »
     posé au-dessus du vide serait une promesse sans réponse. */
  if (testimonials !== null && total === 0) {
    return null;
  }

  /* Le compteur suit la carte du dessus, pas le nombre de tours : la
     pile tourne, l'avis ne se renumérote pas. */
  const dessus = Math.max(
    0,
    (testimonials ?? []).findIndex((item) => item.id === ordre[0])
  );

  return (
    <section
      id="reviews"
      className="
        nubi-jour
        relative overflow-hidden
        bg-blanc
        px-6 py-14
        md:px-12 md:py-20
        lg:px-20
      "
    >

      {/* SOFT LIGHT

          Un halo, pas une couche compositée. La meme lumiere etait rendue par
          un disque de 600 px passe au `blur(140px)` : un `filter` de cette
          taille oblige le navigateur a tenir la bande a part, et sous le grain
          de la page — pose en `mix-blend-screen` au-dessus de tout — elle
          clignotait sur mobile. Le meme gaz, dit en `radial-gradient`, se peint
          une fois et ne se recompose plus.

          Sur le jour, la nappe s'inverse : ce n'est plus une lumiere qui monte
          du fond, c'est l'ombre du paquet qui s'y pose — 3,5 % d'encre au
          centre, evanouissement a 78 %. Une nappe claire sur `bg-blanc` ne se
          verrait pas, et le paquet de cartes a besoin de son sol. */}

      <div
        className="
          pointer-events-none absolute
          left-1/2 top-1/2
          h-[600px] w-[600px]
          -translate-x-1/2
          -translate-y-1/2
          bg-[radial-gradient(closest-side,rgb(10_10_11/0.035),transparent_78%)]
        "
      />

      <div className="relative mx-auto max-w-[1400px]">

        {/* LE PAQUET À GAUCHE, LA PORTE D'ENTRÉE À DROITE — composition de
            `nubi-blanc` : deux colonnes inégales, le récit puis la réponse.
            En portrait, la porte descend sous le paquet : on lit avant
            d'écrire. */}

        <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">

          <div className="flex flex-col">

            <div className="text-center lg:text-left">

              <span className="nubi-etiquette">
                Avis
              </span>

              <h2
                className="
                  mt-7 font-revolve
                  text-5xl leading-[0.85]
                  md:text-7xl
                "
              >
                ILS
                <br />
                <span className="text-ivoire/45">
                  L&apos;ONT VÉCU.
                </span>
              </h2>

              {/* Le propos qui fermait la bande remonte en note de tête : la
                  colonne de droite a pris la place du pied. */}
              <p className="mx-auto mt-8 max-w-md text-base leading-8 text-ivoire/70 lg:mx-0">
                Une expérience se raconte rarement en quelques mots.
                Merci à celles et ceux qui viennent vivre <span className="font-revolve">NUBI</span>.
              </p>

            </div>

            {testimonials === null && (
              <div className="mt-12 min-h-[16.5rem] animate-pulse border border-ivoire/10 bg-ivoire/[0.04] lg:mt-14" />
            )}

            {total > 0 && (
              <div className="mt-12 flex flex-1 flex-col lg:mt-14">

                {/* LE PAQUET.

                    Une seule grille, une seule case : toutes les cartes
                    tiennent en `col-start-1 row-start-1`, donc la hauteur de
                    la pile est celle de la citation la plus longue. Rien ne
                    saute sous le lecteur quand une phrase de deux lignes rend
                    la main à une phrase de cinq. */}

                {/* La main posée sur le paquet le tient : le survol comme le
                    focus clavier coupent le défilement, et le relais se
                    reprend au retrait. Sans ce verrou, la carte qu'on lit
                    partirait sous les yeux de celui qui la lit — c'est
                    exactement ce que la vitesse de 5 600 ms reprochait à la
                    bande de clignoter. */}
                <div
                  className="grid min-h-[16.5rem] flex-1"
                  aria-live="off"
                  onMouseEnter={() => setEnPause(true)}
                  onMouseLeave={() => setEnPause(false)}
                  onFocusCapture={() => setEnPause(true)}
                  onBlurCapture={() => setEnPause(false)}
                >
                  {ordre.map((id, position) => {
                    const item = (testimonials ?? []).find(
                      (testimonial) => testimonial.id === id
                    );

                    if (!item) return null;

                    const profondeur = Math.min(position, 3);
                    const duDessus = position === 0;
                    const quitte = quittante === id;
                    const revient = revenante === id;

                    return (
                      <article
                        key={id}
                        aria-hidden={!duDessus}
                        className={`
                          col-start-1 row-start-1 relative flex flex-col
                          border border-ivoire/20 p-7 sm:p-8
                          ${duDessus ? "bg-white" : "bg-blanc"}
                        `}
                        style={{
                          /* La carte qui s'en va est tirée hors du paquet : elle
                             glisse du côté où l'on tourne la page — à gauche pour
                             avancer, à droite pour revenir — en montant de 22 px
                             et en se refermant à 94 %, et elle accélère. Celles
                             qui attendent montent de 16 px et se retirent de
                             3,5 % par cran, chacune 60 ms après celle qui la
                             précède. Ni rotation, ni ombre : la pile se lit au
                             décalage, à la plaque et au filet.

                             Pas de `perspective` ni de `translateZ` : la 3D
                             promeut les cartes en couches compositées le temps
                             du mouvement, et sous le grain de la page — posé en
                             `mix-blend-screen` au-dessus de tout — c'est
                             précisément le genre de couche qui s'est mise à
                             clignoter ici. La profondeur est dite en 2D.

                             Seize pixels et non onze : le retrait de 3,5 %
                             raccourcit la carte d'environ cinq, donc le cran ne
                             laissait paraître que six pixels de la carte
                             suivante — mesurés, carte du dessus à 384, les deux
                             derrière à 378 et 371. Six pixels d'encre sur de
                             l'encre, la pile avait l'air vide. À seize, le cran
                             rendu est de onze à douze, et le décalage des bords
                             de huit : la pile se voit sans qu'un filet ait à la
                             dire.

                             `will-change: transform` est retiré, pas oublié :
                             il promouvait les trois cartes en couches séparées
                             une fois pour toutes, et ces couches se recomposent
                             sous le grain de la page. Le réglage « mouvement
                             réduit » du visiteur coupe la transition, la pile
                             reste manuelle. */
                          transform: quitte
                            ? sens === 1
                              ? "translate3d(-112%, -22px, 0) scale(0.94)"
                              : "translate3d(112%, -22px, 0) scale(0.94)"
                            : `translate3d(0, ${-profondeur * 16}px, 0) scale(${
                                1 - profondeur * 0.035
                              })`,
                          opacity:
                            quitte || revient || position > 2 ? 0 : 1,
                          zIndex: 40 - profondeur,
                          pointerEvents: duDessus && !quitte ? "auto" : "none",
                          transition: mouvementReduce
                            ? "none"
                            : revient
                              ? "none"
                              : quitte
                                ? `transform ${SORTIE}ms cubic-bezier(0.32, 0, 0.67, 0), opacity ${SORTIE}ms ease-in`
                                : `transform ${CRAN}ms cubic-bezier(0.22, 1, 0.36, 1) ${
                                    profondeur * VAGUE
                                  }ms, opacity 320ms ease-out ${
                                    profondeur * VAGUE
                                  }ms`,
                        }}
                      >
                        {/* La note et la citation forment un bloc centré dans
                            la carte, la signature reste collée au pied : une
                            carte d'un paquet a une taille à elle, et le blanc
                            qui reste se répartit autour du texte au lieu de
                            s'empiler sous lui.

                            Le texte ne voyage pas collé à sa carte : il la suit
                            de 14 px et 140 ms, la signature de 220 ms. Une carte
                            qui arrive et une phrase qui la rattrape — c'est ce
                            décalage qui donne au mouvement sa matière, et il ne
                            peut pas se lire comme un clignotement : le texte part
                            de 55 %, jamais de vide.

                            Rien ne masque le texte des cartes qui attendent, par
                            contre, et il ne le faut pas : une carte pleine est
                            opaque, et une carte opaque en cache une autre. Le
                            paquet ne montre donc que ses filets — onze à douze
                            pixels par cran, seize déclarés moins les cinq que
                            retire le recul de 3,5 %. Sur le jour, la matière
                            change : le dessus est du papier blanc pur, l'attente
                            prend le blanc de la page — la perle d'argent
                            (#d2d9dc) est retirée du site — et le cerclage d'encre
                            à 20 % fait tout le reste : les cartes qui attendent
                            ne se distinguent plus que par leur trait et leur
                            décalage. Une
                            `opacity` posée sur la pile entière avait été tentée
                            ici : elle la faisait respirer — le texte arrivait
                            vide à chaque échange, puis se remplissait sur 620 ms.
                            C'est le fond qui doit être plein, pas la lecture qui
                            doit clignoter. */}
                        <div
                          className="flex flex-1 flex-col justify-center"
                          style={{
                            transform: duDessus
                              ? "translate3d(0, 0, 0)"
                              : "translate3d(0, 14px, 0)",
                            opacity: duDessus ? 1 : 0.55,
                            transition: mouvementReduce
                              ? "none"
                              : "transform 620ms cubic-bezier(0.22, 1, 0.36, 1) 140ms, opacity 420ms ease-out 140ms",
                          }}
                        >
                          <div className="flex items-center gap-2">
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

                            <span className="ml-3 text-[12px] uppercase tracking-[0.25em] text-ivoire/60">
                              {item.stars},0 / 5
                            </span>

                            <span className="sr-only">
                              {`Note : ${item.stars} sur 5`}
                            </span>
                          </div>

                          {/* La citation ne court plus d'un filet a l'autre.
                              Sur l'ecran d'un telephone la carte ne fait que
                              342 px : a dix-huit pixels, une ligne pleine
                              touchait le cerclage droit et la phrase se lisait
                              comme un bloc pose dans le cadre, pas comme un
                              texte menage. La mesure se retient donc a trente-
                              trois caracteres en portrait — la carte n'a que
                              377 px de boite, et un `ch` a dix pixels ne se
                              devine pas : a trente-huit la retenue ne parlait
                              plus et la ligne courait jusqu'a six pixels du
                              cerclage — et a quarante-quatre des que la carte
                              s'elargit, soit dans les deux cas un gutter franc
                              a droite du texte ; et `text-balance` repartit les
                              mots, pour que la derniere ligne ne s'arrete pas
                              seule au milieu de la carte. */}
                          <p className="
                            mt-6 max-w-[33ch] text-balance
                            text-lg leading-8
                            text-ivoire
                            sm:max-w-[48ch] sm:text-xl sm:leading-9
                          ">
                            {item.quote}
                          </p>
                        </div>

                        <footer
                          className="mt-8 flex items-baseline justify-between gap-4 border-t border-ivoire/10 pt-4"
                          style={{
                            transform: duDessus
                              ? "translate3d(0, 0, 0)"
                              : "translate3d(0, 14px, 0)",
                            opacity: duDessus ? 1 : 0.55,
                            transition: mouvementReduce
                              ? "none"
                              : "transform 620ms cubic-bezier(0.22, 1, 0.36, 1) 220ms, opacity 420ms ease-out 220ms",
                          }}
                        >
                          <span className="text-[12px] uppercase tracking-[0.25em] text-ivoire/80">
                            {item.author}
                          </span>

                          <span className="text-[12px] uppercase tracking-[0.2em] text-ivoire/60">
                            {item.type}
                          </span>
                        </footer>
                      </article>
                    );
                  })}
                </div>

                {/* LES COMMANDES : deux flèches, un compteur. La pile avait
                    d'abord une glissière à deux glyphes, puis un seul bouton
                    « carte suivante » quand elle a tourné seule ; elle revient à
                    la glissière, parce qu'elle ne tourne plus seule. Une carte
                    qui se retourne d'elle-même toutes les 5,6 secondes ne laisse
                    pas lire un avis — et sur l'écran d'un téléphone, le
                    fondu de 620 ms qui vide la carte avant de la remplir se
                    voyait comme un clignotement continu. Le temps de lecture
                    appartient maintenant à celui qui lit. */}

                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                  {total > 1 && (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={reculer}
                        aria-label="Avis précédent"
                        className="
                          inline-flex h-10 w-10 items-center justify-center
                          border border-ivoire/15 text-ivoire/75
                          transition-colors duration-500
                          hover:border-metal/50 hover:text-metal
                        "
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={avancer}
                        aria-label="Avis suivant"
                        className="
                          inline-flex h-10 w-10 items-center justify-center
                          border border-ivoire/15 text-ivoire/75
                          transition-colors duration-500
                          hover:border-metal/50 hover:text-metal
                        "
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  <span className="text-[12px] uppercase tracking-[0.2em] text-ivoire/60 tabular-nums">
                    {String(dessus + 1).padStart(2, "0")} /{" "}
                    {String(total).padStart(2, "0")}
                  </span>
                </div>
              </div>
            )}

          </div>

          {/* --------- Déposer un avis --------- */}

          <ReviewForm />

        </div>
      </div>
    </section>
  );
}

/* La porte d'entrée. Ce que le visiteur écrit ne rejoint pas le paquet :
   la route publique enregistre `PENDING`, la bande n'affiche que le publié.
   Le panneau de merci le dit, et n'invente pas une carte qui n'est pas en
   ligne. */

function ReviewForm() {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  async function sendReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSending) return;

    if (name.trim().length < 2) {
      setErrorMessage("Indiquez un prénom, au minimum deux lettres.");
      return;
    }

    if (content.trim().length < 20) {
      setErrorMessage(
        "Encore quelques mots : un avis utile commence à vingt caractères."
      );
      return;
    }

    setErrorMessage("");
    setIsSending(true);

    try {
      await sendReviewMessage({
        name: name.trim(),
        rating,
        content: content.trim(),
      });

      setEnvoye(true);
      setName("");
      setContent("");
      setRating(5);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Impossible d'atteindre le serveur. Réessayez."
      );
    } finally {
      setIsSending(false);
    }
  }

  if (envoye) {
    return (
      <div className="nubi-glass-jour p-7 sm:p-8">
        <p className="text-[12px] uppercase tracking-[0.2em] text-lumiere">
          Merci
        </p>

        <h3 className="mt-4 font-revolve text-[1.75rem] leading-[1.1]">
          Votre avis rejoint la file de lecture.
        </h3>

        <p className="mt-4 text-base leading-8 text-ivoire/70">
          Il est noté, relu par l&apos;équipe, puis publié sur cette page. Rien
          n&apos;apparaît ici avant cette relecture — c&apos;est ce qui garde
          les avis du lieu crédibles.
        </p>

        <button
          type="button"
          onClick={() => setEnvoye(false)}
          className="
            mt-7 inline-flex items-center gap-3
            text-[12px] uppercase tracking-[0.25em]
            text-ivoire/75 transition-colors
            hover:text-metal
          "
        >
          Écrire un autre avis

          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={sendReview} noValidate className="nubi-glass-jour p-7 sm:p-8">
      <p className="text-[12px] uppercase tracking-[0.2em] text-lumiere">
        Vous étiez au <span className="font-revolve">NUBI</span>
      </p>

      <h3 className="mt-4 font-revolve text-[1.75rem] leading-[1.1]">
        Racontez la soirée.
      </h3>

      <div className="mt-7 space-y-5">
        <div>
          <label className={etiquetteAvis} htmlFor="avis-prenom">
            Prénom
          </label>

          <input
            id="avis-prenom"
            className={champAvis}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Aïcha"
            maxLength={40}
            autoComplete="name"
          />
        </div>

        <fieldset>
          <legend className={etiquetteAvis}>Votre note</legend>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                aria-label={`${value} sur 5`}
                aria-pressed={rating === value}
                onClick={() => setRating(value)}
                className="grid h-8 w-8 place-items-center"
              >
                <Star
                  aria-hidden="true"
                  fill={value <= rating ? "currentColor" : "none"}
                  strokeWidth={1.2}
                  className={`h-4 w-4 transition-colors duration-300 ${
                    value <= rating ? "text-or" : "text-ivoire/30"
                  }`}
                />
              </button>
            ))}

            <span className="ml-2 text-[12px] uppercase tracking-[0.2em] text-ivoire/60 tabular-nums">
              {rating} / 5
            </span>
          </div>
        </fieldset>

        <div>
          <label className={etiquetteAvis} htmlFor="avis-texte">
            Votre avis
          </label>

          <textarea
            id="avis-texte"
            className={`${champAvis} resize-none leading-7`}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="La terrasse, le service, un plat ou un cocktail qui vous ont marqué…"
            rows={4}
            maxLength={400}
          />
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-6 border border-lumiere/30 bg-lumiere/10 px-4 py-4 text-sm text-lumiere"
        >
          {errorMessage}
        </div>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button
          type="submit"
          disabled={isSending}
          className="
            nubi-bouton group inline-flex items-center justify-center gap-3
            px-8 py-4 text-[12px] uppercase tracking-[0.2em]
            disabled:cursor-not-allowed disabled:opacity-50
          "
        >
          <Send className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />

          {isSending ? "Envoi..." : "Envoyer mon avis"}
        </button>

        <span className="text-[12px] uppercase tracking-[0.2em] text-ivoire/60">
          Publication après relecture.
        </span>
      </div>
    </form>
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
    <main className="nubi-jour overflow-x-clip bg-blanc text-noir">

      {/* `overflow-x-clip` et non plus `overflow-x-hidden` — et c'est la même
          raison qui a fait passer les bandes `#events`, `#galerie` et `#worlds`
          de `overflow-hidden` à `overflow-clip`. Une boîte `overflow: hidden`
          est un **conteneur de défilement** ; une boîte `overflow: clip` rogne
          identiquement sans en être une. Or `animation-timeline: view()` se
          résout au conteneur de défilement le plus proche : tant que la bande
          l'était, ses cartes montaient sur un scrollport qui ne défile jamais,
          donc sur une progression **figée par la géométrie**. Mesuré dans le
          DOM avant la correction, à 1280 × 800, sur trois positions de
          défilement qui ne changeaient rien : la troisième ligne d'événement
          restait à `opacity: 0.72` (le blanc de la page traversait sa photo et
          son écriture — l'« effet blanc » signalé), et les quatre cadres du bas
          de la galerie à `0.00`, c'est-à-dire absents. Le garde-fou horizontal
          tient toujours : `clip` coupe le même débordement. */}

      {/* =========================================================
          COUTURE — le rythme d'une page appartient à sa couture, pas
          à ses bandes. Mesuré le 2026-10-18 à 777 px : chaque bande
          portait `py-28 md:py-40`, donc 160 + 160 = 320 px de vide à
          chaque jointure, et jusqu'à 424 px entre `05 / Avis` et le
          fronton `ENTREZ / CHEZ NUBI`. Sur 9 342 px de page, 2 232 px
          n'étaient que du vide entre deux sections — la longueur
          signalée. Les six bandes de rythme prennent `py-14 md:py-20` :
          chacune ne rend plus que la moitié de la mesure (56 / 80 px),
          la jointure ne porte donc le rythme qu'une fois. Le partage
          compte plus que le total : `#worlds` garde sa piste d'encre
          de 80 px sous les trois carreaux, et la dernière rangée de la
          galerie son sol de 80 px avant la nuit — deux vides d'un seul
          côté les collaient à la couture. Mesuré après : 161, 166,
          167, 272, 272, 264 px entre les bandes, 147 px avant le pied
          de page ; page à 8 382 px, soit 960 px de moins (−10 %). Les
          deux jointures de 272 ne sont pas du padding : ce sont les
          192 / 186 px que la bande `04 / Le lieu` peint autour de son
          titre, hors mesure, et qu'elle garde.

          NOTE DU 2026-10-27 — la bande `04 / Le lieu` est retirée (ordre du
          jour) : les deux jointures de 272 px retombent à la seule mesure des
          bandes, 56 / 80 px de part et d'autre. Ce paragraphe reste la trace
          de la mesure d'avant, plus la règle en vigueur.
      ========================================================= */}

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

      {/* LOI DU 2026-10-22 — LE FRONTON REMONTE SUR LA NUIT, SANS DÉFILEMENT.
          « L'expérience retirée, c'est naze. Remets la photo de fond qui était
          là avant pour le hero, sans défilement. » Le diaporama de quatre
          terrasses (2e ordre du 21-10) est abrogé : il ne tournait que sur lui-
          même, et la page y gagnait un fond vide en échange du lieu. Le fronton
          reprend `nubi-facade-plein-pied`, la photographie d'avant, et rien ne
          la remplace ni ne la fait glisser.

          Ce qui se règle tout seul, et c'est la raison pour laquelle le
          changement tient en une image : la portée. Le `<section>` reprend
          `bg-noir`, donc la liste auto-déclarative de nuit `[class*="bg-noir"]`
          remet `--nubi-ivoire` au blanc et `--nubi-marque` à `none`. L'ivoire
          des trois écritures remonte en blanc, le PNG de la marque se re-vire
          sans qu'on le touche — c'est ce que prévoyait la loi du 21-10 sur le
          filtre. Le `<main>` reste `nubi-jour` : la bande suivante, le chrome et
          le pied ne bougent pas d'un pixel.

          Une chose ne se règle pas toute seule et est retouchée à la main : le
          cadrage, qui reprend la coupe de la façade. Le halo blanc de jadis
          (`nubi-inscription-jour`) est retiré le 2026-10-29 avec toute ombre
          d'écriture. Ni `opacity`, ni nappe : la photographie se montre à sa
          valeur mesurée. Ce qui est
          perdu dans l'échange est dit — le fronton n'est plus de la couleur de
          la page. */}

      {/* LOI DU 2026-10-21 (2e ordre, ABROGÉ LE 22-10) — LE FRONTON EST EN JOUR. « Retire les
          assombrissements … et privilégie des photos claires pour le hero de
          l'accueil » : le clip de nuit cède à un fondu de quatre photographies
          de terrasse, et le fond n'est plus `bg-noir` mais la page elle-même
          (`nubi-jour` du `<main>`). Tout ce qui s'écrit ici se ré-encre donc
          seul, par le proxy : l'ivoire devient encre, le métal devient
          argent-profond. Ce que le proxy NE fait PAS — les trois pièges
          habituels — et qu'il faut écrire à la main : le PNG de la marque, son
          propre filtre, et l'`ivoire-eteint`, qui rendait un mauve à 3,4 sur
          une photo claire.

          Le mot se pose sur le ciel, pas sur le mobilier : `.nubi-crop-haut`
          (`center 16 %`) cadre les lignes 167-926 des 1350 × 1800, où la bande
          de lecture rend 191 à 201/255. L'encre y tient 10:1 et plus ; les
          seuls pixels sombres de la bande sont les montants de garde-corps,
          fins de quelques pixels, qui ne croisent qu'un trait de lettre.

          Au portable, ces mêmes fichiers sont portrait et tiennent sans coupe
          verticale : la photographie entière se montre derrière l'écriture, ce
          que la consigne du 2026-10-21 demandait (« sur mobile je préfère
          qu'on mette l'image en fond du hero »). Le clip, lui, ne revient pas
          dans ce cadre — 1 280 × 720, c'est la largeur du quai. */}
      <div className="nubi-quai">
      {/* ORDRE DU 2026-10-27 — `data-nubi-chrome="fronton"` : ce cadre dit au
          bandeau du haut qu'il est derrière lui. Le chrome ne devine pas une
          couleur, il lit la surface que la page déclare (loi du 2026-10-20) ;
          la valeur se lit dans `BANDE_EMPRUNTEE`, components/restaurant-ui.tsx.
          `min-h-dvh` : la photographie tient l'écran entier, y = 0 à y = 900,
          et non plus de 88 à 900. */}
      <section
        data-nubi-chrome="fronton"
        className="relative min-h-dvh overflow-hidden bg-noir"
      >

        {/* BACKGROUND — le fondu est abrogé : une seule photographie, posée
            nette, sans rotation.

            CHANGÉE LE 2026-10-28 — brief « change certaines images pour le fond
            du hero », sur le dépôt de `public/new_img/`. La porte d'entrée du
            27 cède la place à la piste : le visiteur ne voit plus le lieu de
            dehors, il le voit plein, deux convives serrés sous les tubulures.

            Le choix s'est fait à la MESURE, sur les deux bandes du fronton —
            lecture (35 → 70 % de la hauteur) et console (78 → 96 %) — rendues
            dans leurs deux cadres (1 440 × 900 et 390 × 756, `object-cover`,
            position 54/46 sous 768 px), et non à l'œil. Le probe est
            `tmp-check/new-img/hero-bandes.py`. Six cadres du dépôt y sont
            passés ; celui-ci est le SEUL à faire mieux que la photographie
            qu'il remplace sur la bande de lecture :

            · moyenne brute de la bande : 28/255 au PC et 42/255 au portable,
            contre 38 et 46 avant l'échange — la loi d'acceptation demande
            moins de ~171 ;
            · contraste de l'ivoire contre la médiane de la bande : 17,2:1 au
            PC et 16,8:1 au portable, contre 16,6 et 14,8 ;
            · pixels au-dessus de 200/255 : 0,6 % au lieu de 1,1 %, et ce sont
            encore les seules tubulures de néon, jamais une masse claire.

            Ce que les cinq autres cadres perdaient, et c'est dit pour qu'on n'y
            revienne pas à l'œil : `nuit-facade-danseurs` est le plus beau plan
            du dépôt mais sa façade blanche rend 137/255 sous le mot et
            n'y laisse que 2,98:1 au pied du portable — sous le plancher de 3 ;
            `nuit-couples-face-facade` tient le mot (14,1:1) mais porte la
            flaque de lumière au sol sous les portes (4,14:1 à 390) ;
            `nuit-piste-foule` et `nuit-terrasse-haute` montent à 74 et 66/255
            avec un grain (écart-type 54 et 53) qui mangent la lettre ;
            `table-toasts-pergola` dépasse le plafond (201/255 sous la console).

            Ce que ce cadre coûte, et il se voit : au milieu du plan, un convive
            porte un t-shirt noir imprimé de lettres blanches. Il tombe pile
            dans la bande de lecture. La loi du 21-10 (« rien n'est peint sur la
            photographie ») interdit d'aller le voiler, et la garde des visuels
            fournis interdit de le recadrer hors de l'image : il reste, et il se
            lit. À redire si le visiteur le trouve trop présent. */}

        <img
          src={NUBI_IMAGES.nuitCouplesFaceFacade}
          alt="Deux convives dansent sur la piste du NUBI, sous les tubulures de néon de la terrasse"
          className="
            absolute inset-0
            h-full w-full
            object-cover
          "
        />

        {/* LE REEL EN FOND — ORDRE DU 2026-10-28 : « met ca en fond de
            l'acceuil (hero) ». Le clip est la ligne `NUBI_VIDEO_HERO` de
            `lib/nubi/media.ts` ; le mettre ici ne se discute que sur trois
            points, et les trois sont écrits dessous.

            — IL SE POSE SUR LA PHOTOGRAPHIE, il ne la remplace pas. Le `<img>`
            du dessus reste : il est le `poster` du clip, il est ce que l'écran
            montre pendant que les premiers octets arrivent, et il est ce que
            voit un navigateur qui refuse une lecture automatique. Il se montre
            PARTOUT depuis le 2026-10-28, portable compris — la garde des 768 px
            est levée, et le cadre qu'elle protégeait est repris par le
            `object-position` noté sous la `<source>`.

            — IL EST MUET ET SANS CONTRÔLES : `muted` + `playsInline` sont la
            seule condition qu'un navigateur accepte de le démarrer seul, et
            `loop` ce que le regard verra le plus. `aria-hidden` et `tabIndex`
            le tiennent hors de la lecture et hors du tab : ce qu'il montre,
            l'`alt` de la photographie le dit déjà.

            — LA MESURE EST CELLE DE LA LOI D'ACCEPTATION (20-10) : la bande
            derrière les écritures doit rester sous ~171/255 de moyenne brute.
            Le plan pris dans le reel (12,60 → 17,76 s, le chemin éclairé et
            l'entrée) y rend 29 à 50/255 seconde par seconde, et 0 à 2 % de ses
            pixels au-dessus du plafond — les tubulures de néon et les
            lampadaires, jamais une masse claire. L'ivoire du mot, de l'accroche
            et des portes ne change donc pas d'encre : la scène reste une nuit,
            et c'est la raison pour laquelle aucun voile n'est venu s'ajouter
            pour la tenir.

            Ce que l'échange coûte, et il est dit : le clip est en 16/9 et son
            `object-cover` rogne 85 px de chaque côté sur le fronton rendu
            (1 425 × 900 mesurés dans le DOM, soit 6,7 % à droite et à gauche),
            là où la photographie se montrait en entier. */}
        {NUBI_VIDEO_HERO ? (
          <video
            className="absolute inset-0 h-full w-full object-cover object-[54%_46%] md:object-center"
            poster={NUBI_IMAGES.nuitCouplesFaceFacade}
            muted
            autoPlay
            loop
            playsInline
            aria-hidden="true"
            tabIndex={-1}
            disablePictureInPicture
          >
            {/* LA SOURCE SE DONNE PARTOUT — loi renversée le 2026-10-28 sur le
                brief « la video dois etre joue sur mobile aussi (la video de
                l'acceuil) ». Elle était sélectée par `media="(min-width:
                768px)"` parce qu'un `hidden md:block` seul cache le clip à
                l'écran sans empêcher sa descente : mesuré au portable,
                `readyState` y était déjà à 4 et les 474 ko arrivaient pour rien.
                Le `media` tombe donc avec la raison qu'il servait.

                Ce que le portable perdait à cette garde, et qu'il gagne : le
                cadre. Le clip est en 16/9 et le fronton mobile en 390 × 844,
                si bien que `object-cover` ne laisse voir que 26 % de la
                largeur de l'image — 334 px sur 1 280. Recentré, ce bandeau
                tombait sur la allée vide et le bord d'une épaule ; il est
                calé à 54 % par la classe ci-dessus pour tenir les deux
                convives qui marchent vers le néon. À 768 px et au-dessus le
                cadre est large et `md:object-center` reprend le centrage
                mesuré du PC. */}
            <source src={NUBI_VIDEO_HERO} type="video/mp4" />
          </video>
        ) : null}

        {/* LES TROIS BOUQUETS FLUS SONT RETIRÉS — c'est eux que le regard
              nommait « un blur blanc bizarre ». Les trois divs ci-dessous
              venaient APRÈS l'image dans le même `absolute inset-0` : elles se
              peignaient donc par-dessus la façade, et l'ordre de rendu l'a
              confirmé (`elementsFromPoint` sur la photo, calques
              `pointer-events:none` rendus atteignables pour la mesure) :

              — `bg-metal-violet/25` 550 px flouté à 170 px, à gauche à 25 % de
                hauteur : oklab(0,761 0,060 −0,078), soit un pervenche claire à
                un quart d'encre sur une scène de nuit ;
              — `bg-metal-violet/[0.13]` 500 px à droite ;
              — `bg-ivoire/[0.035]` 120 % × 35 % flouté à 90 px en pied : de
                l'ivoire, c'est-à-dire du blanc de la marque, en brouillard.

              La nappe du dessus porte déjà la profondeur, et elle est mesurée
              (ivoire à 18,05:1 sur le titre, 7,03:1 sur la ligne de 18 px). Un
              bouquet clair ne peut pas aider cette écriture : il la voile. Le
              décor flou reste là où le décor est un fond, pas une photo. */}

        {/* THIN VERTICAL LINE — le fil de descente est dans la gouttière, il
            prolonge la colonne de lecture ; au centre il couperait l'écran en
            deux et contredirait le geste du store, qui écrit à gauche. */}

        <div className="absolute bottom-0 left-6 hidden h-28 w-px bg-ivoire/15 md:left-12 md:block lg:left-20" />

        {/* `pt-20 md:pt-24` : l'air du haut est une mesure, pas un vide — et
            il ne doit pas se payer sur le mot. Mesuré à 777 px avant la
            correction : 88 px de réserve de chrome + 128 px de `pt`, soit 216
            px avant la première lettre (29 % de l'écran), et pendant ce temps
            l'encre de `NUBI`, qui déborde sa ligne de 37 px en haut comme en
            bas à cause de `leading-[0.68]`, chevauchait le surtitre de 5 px et
            ne laissait que 10 px à l'accroche. L'air était donc au mauvais
            endroit : 32 px sont descendus autour du mot, où ils se voient.

            ORDER DU 2026-10-27 — « mets le header en fond de l'image
            d'accueil » : la réserve de 88 px descend ICI. Le spacer du bandeau
            n'existe plus sur cette route, la photographie monte à y = 0 et le
            bandeau la traverse ; les trois `pt` reprennent donc ces 88 px au
            pixel (80 → 168, 96 → 184, 56 → 144) et `min-h-[calc(100dvh-88px)]`
            redevient `min-h-dvh`. La boîte de contenu, elle, mesure ce qu'elle
            mesurait : 88 + 80 = 168 px avant la première lettre à 777, comme
            168 px de `pt` à 777. Le bas du cadre et les portes ne bougent pas
            d'un pixel — vérifié dans le DOM, pas à l'œil. */}
        <div
          className="
            relative z-10
            flex min-h-dvh
            flex-col
            px-6 pb-10 pt-[168px]
            text-center
            md:px-12 md:pt-[184px]
            lg:px-20 lg:pt-[144px] lg:pb-6
          "
        >

          {/* Le hero dit une chose : le lieu, et l'on y entre.

              UNE SEULE COLONNE, AU CENTRE. La composition était écrite à
              gauche, dans la gouttière, avec une colonne droite qui s'ouvrait à
              partir de 1280 px pour y empiler les deux portes. Le mot est assez
              grand pour être le centre de l'écran, et il n'en a plus besoin de
              la colonne pour respirer : les blocs sont ramenés sur l'axe, à
              toutes les largeurs, et la grille `xl:` est retirée avec ses
              placements — un seul ordre de lecture au centre : où l'on est, le
              mot, ce qu'on y vit.

              LE MOT S'ARRÊTE À 17 REM. `22vw` est une mesure de largeur, et
              l'espace disponible, lui, est vertical : la bande fait `100dvh -
              88px` de haut, quelle que soit la largeur. Sans plafond, l'écriture
              suivait l'écran — 281 px à 1280, 317 à 1440, 422 à 1920, soit un
              mot de 757 px d'encre sur un 1920 × 1080, et les portes serrées
              contre le pied. 17 rem = 272 px : l'encre fait 487 px de large,
              soit la mesure des deux blocs posés sous elle (`max-w-xl`, 576),
              et le mot tient dans la colonne au lieu de la remplir. Sous 1 236
              px de large, `22vw` reste la valeur de calcul — à 777 px comme à
              390, rien ne bouge et les 24 px d'air mesurés autour de l'encre
              sont conservés.

              LES DEUX PORTES SONT EN BAS. Elles ne suivent plus le mot : elles
              ferment la scène. `mt-auto` les cloue au pied de la gouttière, à
              égal distance de l'accroche et du bord du cadre, et la mesure de
              `100dvh` est descendue de l'écran entier à `100dvh - 88px` : le
              spacer du chrome fixe commence la page à y = 88, donc un hero en
              `min-h-screen` débordait de 88 px et les portes clouées en bas
              tombaient sous la ligne de flottaison. La colonne des deux portes
              est plafonnée, elle aussi (`max-w-2xl`) : à 1 440 px la gouttière
              fait 1 280 px, et deux portes d'un hero centré qui la remplissent
              ne sont plus des portes mais un tableau de bord.

              NOTE DU 2026-10-27 — le fronton reprend `min-h-dvh`, et ce n'est
              pas un retour du débordement : la réserve de 88 px n'est plus
              devant la page, elle est DEDANS (les `pt` du cadre, ci-dessus).
              Le spacer retiré sur cette route seule, l'écran entier tient
              entre y = 0 et y = `100dvh`, et les portes restent clouées à la
              ligne de flottaison. La mesure du 21-10 garde sa raison d'être —
              un hero qui déborde de 88 px perd ses portes — elle change de
              solution, pas d'objectif.

              Le filet devant le surtitre reste retiré (convention du
              2026-10-16, « retirer les tirets devant les surtitres ») et le
              `md:ml-[8vw]` de l'accroche avec lui : il ne reculait rien d'autre
              que le texte du surtitre, à 2 px près.

              Les deux énumérations sont toujours hors jeu : « Urban · Gastronomy
              · Nightlife » et « Terrasses / Gastronomie / Nightlife » disent
              toutes deux ce que les trois cartes du bas montrent déjà, et la
              bande ne peut pas porter deux surtitres.

              L'accroche du brief de contenu (2026-10-18) est posée en option A,
              « Une table singulière, une mixologie créative et l'art des
              soirées suspendues. », et non en B : A nomme les trois portes que
              la page vend juste en dessous — la table, le comptoir, la nuit —
              quand B parle d'« une gastronomie mixte », un terme que nul cadre
              du lieu n'emploie. « Un lieu qui change avec la lumière. » cède :
              elle disait un régime d'éclairage, la nouvelle dit un programme.

              Les deux portes restent « Réserver une table » et « Voir la
              carte » : la maison dit la carte (`/carte`), jamais le menu. */}
          <div className="flex flex-1 flex-col items-center justify-center">

            <div>

              <span className="text-[12px] uppercase tracking-[0.35em] text-ivoire/70">
                Cotonou · Route des Pêches · Bénin
              </span>

            </div>

            {/* LE MOT EST LE LOGO — loi du 2026-10-21 : « le NUBI en h1 du
                hero, prends l'image ». Le mot n'est plus composé en Revolve,
                il est la marque elle-même, dessinée. Trois mesures suivent :

                — l'échelle se règle à la HAUTEUR et non plus au `vw` : le
                fichier fait 336×146 et son encre 290×129, soit un rapport de
                2,25 ; à `26vw` le mot écrasait la colonne, à `18vw` plafonné à
                208 px l'enseigne fait 184 px d'encre pour 417 de large, dans
                les mesures de l'ancien mot (196 × 487) ;
                — LE FILTRE VIENT DE LA PORTÉE, pas d'une classe : `--nubi-marque`
                est écrit à `brightness(0)` par `.nubi-jour` et à `none` par la
                nuit, exactement pour ce PNG. Le fronton étant passé du côté du
                jour, le mot se virer à l'encre — et il se re-virerait au blanc
                si la bande remontait sur une nuit, sans qu'on retouche l'image.
                L'ancien `brightness-0 invert` était écrit pour la façade noire :
                sur un ciel de jour il efface le mot.
                — `sr-only` sous l'image : le `h1` reste un titre, et un titre
                qui se lit reste un titre pour ceux qui ne le voient pas. Les
                marges ne sont plus en `em` : elles se mesuraient à une fonte
                de 272 px, et une image n'a pas de fonte.

                L'image est décorative (`alt=""`, `aria-hidden`) puisque le
                texte est déjà là, à côté d'elle, pour la lecture.

                VECTORISÉE LE 2026-10-27 — brief « corriger le logo qui
                apparaît pixelisé », et c'est ici qu'il sautait aux yeux : une
                source de 146 px de haut rendue jusqu'à 208, soit 416 px réels
                sur un écran 2× — un agrandissement de 2,85 fois. `/logo.svg`
                est le tracé de ce même PNG (recouvrement doux 0,96, masse
                d'encre 0,999), il rend la mesure à toute densité. Le filtre de
                portée n'a pas bougé : `brightness(0)` aplatit un SVG comme un
                PNG. */}
            <h1 className="my-10 flex w-full items-center justify-center md:my-12">
              <span className="sr-only">NUBI</span>

              <img
                src="/logo.svg"
                alt=""
                aria-hidden="true"
                className="
                  h-[clamp(96px,18vw,208px)] w-auto shrink-0
                  [filter:var(--nubi-marque,none)]
                "
              />
            </h1>

            <div className="max-w-xl">

              <p className="text-lg leading-8 text-ivoire/70 md:text-xl">
                Une table singulière, une mixologie créative et l&apos;art des
                soirées suspendues.
              </p>

            </div>
          </div>

          {/* Les deux portes prennent toute la place qu'on leur offre, à
              toutes les largeurs : empilées elles remplissent la colonne, et de
              côté à partir de 640 px elles se la partagent exactement à moitié
              (deux enfants en `width:100%` dans une rangée flex se réduisent
              également). La colonne des portes est plus large que celle du
              texte — `max-w-2xl`, 672 px, contre 576 à l'accroche — et ce n'est
              pas une entorse à la mesure : une porte se règle sur son libellé,
              pas sur un paragraphe. A 576, chaque bouton faisait 278 px, donc
              198 px de contenu après 40 px de glace de chaque côté, et
              « RÉSERVER UNE TABLE » — 13 px en capitales espacées de 0,25 em,
              suivi de la flèche — y cassait en deux lignes pendant que « VOIR
              LA CARTE » en tenait une. Deux portes de même hauteur et de même
              largeur ne doivent pas dire deux formes de texte : à 326 px, les
              deux libellés tiennent sur une ligne.
              La différence entre elles se fait par la MATIÈRE, jamais par une
              couleur de plus — « réserver » est posé en pleine couleur,
              exactement l'état que le survol accorde à l'autre ; « voir la
              carte » reste en glace frugale et monte vers ce même plein sous
              la main. Une teinte de plus ici serait une quatrième matière,
              pas une hiérarchie. */}
          <div className="mx-auto mt-auto flex w-full max-w-2xl flex-col gap-4 pt-10 sm:flex-row sm:gap-5">
            <Cta href="/book" variant="pleine" size="lg">
              Réserver une table
            </Cta>

            <Cta href="/carte" variant="outline" size="lg">
              Voir la carte
            </Cta>
          </div>

          {/* Le lien « Explorer » reste seul en bas : c'est la seule chose qui
              parle du mouvement, le reste de la page étant déjà descendu. */}
          <div className="mt-auto flex justify-end pt-12">

            <a
              href="#worlds"
              className="
                group flex items-center gap-4
                text-[12px] uppercase
                tracking-[0.28em]
                text-ivoire
              "
            >
              Explorer

              <span
                className="
                  flex h-11 w-11
                  items-center justify-center
                  border border-ivoire/20
                  transition-all duration-500
                  group-hover:border-violet
                  group-hover:bg-violet
                  group-hover:text-ivoire
                "
              >
                <ArrowDown size={15} />
              </span>
            </a>

          </div>
        </div>
      </section>
      </div>

      {/* =========================================================
          EVENTS — le premier rendez-vous, pas le dernier mot
      ========================================================= */}

      <div className="nubi-quai nubi-quai-poussee">
      <EventsSection />
      </div>


      {/* =========================================================
          LES UNIVERS — trois carreaux egaux, composition de `nubi-blanc`
      ========================================================= */}

      {/* La bande des espaces est UNE BANDE DE JOUR, comme ses deux voisines.

          Elle a porte longtemps `.nubi-voile-descente`, un degrade blanc ->
          argent -> encre : a l'epoque la page descendait vraiment vers la nuit
          et la bande etait le passage. Depuis le basculement de l'accueil sur
          le jour, la galerie du dessous est `bg-blanc` : la descente
          s'achevait donc en encre pour remonter aussitot au blanc, et la bande
          se lisait comme une nappe grise qui salissait le jour autour des
          trois cadres. Retiree sur instruction du 2026-10-18 (« retire le
          degrade bizarre au niveau des 3 espaces ») -- la regle de la maison
          veut qu'une bande se pose sur le fond de la page, pas qu'elle le
          peigne.

          Ce qui tenait la couture n'a plus lieu d'être cité : `nubi-couture`,
          le filet dissous aux deux bords, est retiré le 2026-10-28 avec toutes
          les barres de séparation de l'accueil. Le surtitrage est ecrit sur ce
          jour : `nubi-jour` rend l'ivoire a l'encre et `text-noir` donne a
          l'accent sa valeur profonde.

          Instruction du 2026-10-16 (« la facon dont les 3 univers sont
          presentes sur nubi-blanc, on va la faire de la meme maniere mais
          dans notre style ») : la tete se dit en une phrase et les trois
          univers se posent cote a cote a parts egales, separes d'un seul
          filet. La peinture n'a pas bouge — encre, argent, Revolve, angle
          droit, et la loi de la maison sur les photos. */}

      <div className="nubi-quai nubi-quai-poussee">
      <section
        id="worlds"
        className="
          relative
          overflow-clip
          px-6 py-14
          md:px-12 md:py-20
          lg:px-20
        "
      >

        {/* Le même plan ferme la bande : deux vues d'une seule carte, celle
            du quartier. Ordre du 2026-10-29, retiré le même jour — voir la
            note de la bande des rendez-vous. */}

        <div className="relative mx-auto flex w-full max-w-[1500px] flex-col">

          {/* TETE — surtitre, phrase du lieu a gauche, note et appel a droite :
            la tete de la section `Place` de `nubi-blanc`, dans l'ecriture des
            bandes deja repassees de l'accueil (01 Événements, 04 Galerie).

            Le fronton « ENTREZ / CHEZ NUBI. » sort de la bande, et la raison en tient
            en une mesure de contenu : ces deux mots, a cette echelle, sont deja
            la derniere bande de la page (`text-[9rem]`, meme ordre, meme
            accent). La descente avait donc deux portes, a un
            ecran l'une de l'autre, pour dire la meme chose. Ici la tete n'annonce plus une
            porte : elle dit ce que le lieu pratique, et les trois carreaux du
            dessous le montrent.

            L'echelle se regle sur la tete de liste, deux crans sous le monument
            de la bande du dessus (`md:text-7xl lg:text-[7rem]`) :
            `clamp(2.1rem,4.8vw,3.4rem)`. La descente ne crie pas deux fois
            avant d'arriver aux photos. Geste d'entrée : AUCUN — loi du
            2026-10-22, « les transitions style apparition sur la page
            d'accueil, on évite ». `nubi-essuyage` et les trois `nubi-cascade`
            de la page sont retirés ; les bandes se tiennent dès qu'elles sont
            dans le champ.

            Les roles restent ceux du jour : `nubi-jour text-noir` rend l'ivoire
            a l'encre, `text-metal` vaut argent-profond #4A5661 (6,6:1 sur le
            blanc de la marque, meme mesure que la bande des rendez-vous), et
            l'appel de la note se repose sur l'argent du decor — la loi du
            2026-10-06 ne laisse pas le violet de la piste sortir de son
            univers. La note de droite prend le lien de privatisation que la
            composition d'origine pose au meme endroit : c'est ici, devant les
            trois espaces, qu'un lieu entier se reserve. */}

          <div
            className="
              nubi-jour text-noir
              mb-14 grid gap-8 text-center
              md:mb-16 md:grid-cols-12 md:items-end md:text-left
            "
          >

            <div className="md:col-span-7">

              <span className="nubi-etiquette">
                Les univers
              </span>

              <h2
                className="
                  mt-7 font-revolve
                  text-[clamp(2.1rem,4.2vw,3.05rem)]
                  leading-[1.04] tracking-[-0.02em]
                  text-ivoire
                "
              >
                Conçu pour des expériences
                <br />
                <span className="text-ivoire/55">
                  culinaires et nocturnes.
                </span>
              </h2>

              <p className="
                mx-auto mt-7 max-w-lg text-base leading-8 text-ivoire/70
                md:mx-0
              ">
                Chaque univers garde son entrée, sa lumière et son horaire. On
                peut y dîner, y boire un verre, y danser — ou faire les trois
                dans la même soirée.
              </p>

            </div>

            <div className="md:col-span-4 md:col-start-9">

              <p className="mx-auto max-w-sm text-base leading-8 text-ivoire/70 md:mx-0">
                Une table ouverte sur les terrasses, un comptoir, une piste
                après minuit.
              </p>

              <Link
                href="/privatisation"
                className="
                  mt-7 inline-flex items-center gap-3
                  text-[12px] uppercase tracking-[0.25em]
                  text-ivoire/75 transition-colors
                  hover:text-metal
                "
              >
                Privatiser NUBI

                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

            </div>

          </div>

          {/* TROIS CARREAUX EGAUX — la loi de la composition d'origine : les
            trois univers tiennent a parts egales, et le decalage ne se fait
            plus par la taille. La version precedente (4 colonnes, puis 3,
            puis 5) racontait une hierarchie entre la terrasse, la table et la
            piste ; le lieu, lui, les vend au meme prix.

            Les deux paragraphes qui suivaient reglaient le filet entre les
            carreaux et le cadre du bloc ; ils sont abroges le 2026-10-28 (« les
            barres de separation des sections, retire aussi ») et remplaces par
            la note « LE FILET DE LA GRILLE, ABROGE » plus bas. La geometrie,
            elle, n'a pas bouge : le `gap-px` tient toujours la rangee.

            L'ecriture se cale sur la meme ligne de base d'un carreau a l'autre
            par la reserve de deux lignes sous le propos : sans elle, la
            legende la plus courte ferait monter ou descendre le nom du
            voisin, et la rangee ne se lirait plus d'un bloc.

            L'écriture se cale sur la même ligne de base d'un carreau à l'autre
            par la réserve de deux lignes sous le propos : sans elle, la légende
            la plus courte ferait monter ou descendre le nom du voisin, et la
            rangée ne se lirait plus d'un bloc.

            La loi de la maison sur les photos s'applique ici comme sur les
            rendez-vous : aucune `brightness`, aucune saturation retenue, aucun
            tapis. La légende étant redescendue SOUS le cadre (loi du 2026-10-21,
            troisième ordre), il n'y a plus rien à tenir sur l'image : la photo
            se montre à sa valeur, pixel pour pixel.

            La bande se rogne en `overflow-clip` et non plus `overflow-hidden` :
            un rognage identique, mais sans scrollport intermédiaire — sinon
            `view()` s'y attachait, et le troisième carreau restait à mi-montée
            à côté de ses deux voisins pleins, ce que le blanc de la page
            traversait comme un voile. Voir la note du `<main>`.

            LOI DU 2026-10-21 (2e ordre, le même jour) — la bande ne se règle
            plus sur un ÉCRAN : le quai est abrogé (voir `globals.css`), les
            sections reprennent leur hauteur de contenu. La photo se donne donc
            une hauteur (300 / 360 / 420 px selon le pas) et la légende prend le
            reste de la carte.

            LE FILET DE LA GRILLE, ABROGÉ LE 2026-10-28 (« les barres de
            séparation des sections, retire aussi ») : la grille des trois
            carreaux se passe de cadre et de traits entre les lieux ; les `li`
            gardent leur `bg-blanc` et le `gap-px` sa mesure, donc la bande ne
            bouge d'un pixel. La note qui suit reste vraie pour toute grille de
            jour et pour tout filet proxy — elle est la preuve du piège, plus la
            règle d'aucun filet.

            LE FILET DE LA GRILLE, DIT À L'IVOIRE — un piège relevé le
            2026-10-21 sur cette page : la liste qui rend l'ivoire à sa lumière
            sous une surface sombre (`globals.css`, `[class*="bg-encre"]`)
            matche en SOUS-CHAÎNE, variantes d'opacité comprises. Le filet de la
            grille, écrit `bg-encre/12`, se déclarait donc lui-même à la nuit,
            et l'ivoire revenait en blanc dans les trois carreaux : les légendes
            `text-ivoire` s'écrivaient en blanc sur le blanc de la carte,
            invisibles, et la bande se vidait sous les photos. Le filet d'une
            grille de jour se dit à l'ivoire — la portée `nubi-jour` du `<main>`
            le rend à l'encre, même trait mesuré (encre à 12 % sur le blanc de
            la marque), et la nuit ne se déclare plus là où il n'y a que du jour.

            LA CARTE, ORDRE DU 2026-10-29 — « une sorte de carte qui contient
            l'image et les textes de l'image ». Chaque carreau devient une boîte
            au filet d'encre (`border-encre/12`, un `border`, pas un `bg-encre` :
            la portée de nuit ne se déclenche pas) qui tient la photo ET sa
            légende. Le `gap-px` cède la place à un vrai blanc — 24 px, 32 px
            dès 768 : la séparation se lit dans l'air, pas dans le trait. Aucune
            photo ne change de valeur, la légende garde son encre. */}

          <ul
            className="
              grid gap-6
              md:grid-cols-3 md:gap-8
              lg:grid-rows-1
            "
          >

            {worldCards.map((world) => (
              <li key={world.title} className="border border-encre/12 bg-blanc">
                <Link
                  href={world.href}
                  className="
                    @container group flex h-full flex-col overflow-hidden
                  "
                >
                  {/* LE CADRE : la photo, seule, et l'écriture EN DESSOUS. LOI
                      DU 2026-10-21 (troisième ordre) : « finalement je préfère
                      que tu mettes les textes des espaces en bas, comme tu
                      l'avais fait avant ». L'ordre d'avant-hier — l'écriture
                      remontée sur la scène, sans nappe — tenait sur la piste à
                      68/255 mais pas sur les terrasses de jour à 164 : du blanc
                      posé sur une photo claire, même ourlé d'une ombre, se lit
                      mal. Descendue sous le cadre, la légende se pose sur le
                      blanc de la page et n'a plus rien à négocier avec l'image.

                      La photo garde donc sa valeur, pixel pour pixel : aucun
                      voile, aucune nappe, aucun `brightness`. Elle se donne une
                      hauteur et la légende prend le reste de la carte
                      (`shrink-0`), ce qui aligne les trois pieds de ligne. */}
                  <div className="relative h-[300px] shrink-0 overflow-hidden md:h-[360px] lg:h-[420px]">
                    <img
                      src={world.image}
                      alt={world.title}
                      className="nubi-photo nubi-crop-centre absolute inset-0"
                    />
                  </div>

                  {/* L'ÉCRITURE SOUS LA SCÈNE — les rôles du jour, ceux de la
                      tête de bande : `text-ivoire` y rend l'encre, `text-metal`
                      vaut argent-profond #4A5661 (6,6:1 sur le blanc de la
                      marque). Le carreau n'est plus marqué `nubi-nuit` : il
                      n'a plus de surface sombre à déclarer. */}
                  <div className="flex flex-1 flex-col px-5 pb-6 pt-6 md:px-6">
                    {/* NUMÉROTATION RETIRÉE LE 2026-10-28 (« les 01, 02, 03 de
                        l'accueil, retire »), la même passe que les étiquettes de
                        section. Le filet reste : il tenait la ligne, pas le
                        chiffre, et les trois carreaux gardent leur pied commun. */}
                    <span className="flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-metal">
                      <span
                        aria-hidden="true"
                        className="h-px w-5 bg-current opacity-45"
                      />

                      <span>{world.subtitle}</span>
                    </span>

                    {/* Le sous-titre ne se redit plus sous le nom : il tient sa
                        ligne à lui, en tête de légende, avec le numéro. Deux
                        écritures de la même phrase dans une légende de quatre
                        rangs, c'était une de trop. */}

                    {/* Les noms des trois univers sont longs et la carte ne
                        fait pas la même largeur partout : l'échelle se règle à
                        la CARTE (`9cqw`, marquée `@container`) et non à la
                        fenêtre, et le mot le plus long tient dans sa boîte. La
                        réserve de deux lignes (`min-h-[1.96em]`) est retirée
                        avec l'écriture sur image : ce n'est plus la photo qui
                        doit garder la même hauteur d'un carreau à l'autre,
                        c'est la légende — et elle la prend d'elle-même, les
                        trois propos étant écrits sur deux lignes. */}

                    <h3 className="
                      mt-4 font-revolve
                      text-[clamp(1.05rem,9cqw,2.7rem)]
                      leading-[0.98] tracking-[-0.02em]
                      text-ivoire
                    ">
                      {world.title}
                    </h3>

                    {/* La description se tient sur DEUX LIGNES RÉSERVÉES, à
                        une mesure de 34 caractères : les trois phrases en ont
                        46 à 56, elles tiennent donc toutes sur deux lignes —
                        et c'est ce qui aligne le pied des trois carreaux. */}

                    {world.description && (
                      <p className="mt-4 line-clamp-2 min-h-[3rem] max-w-[34ch] text-[14px] leading-6 text-ivoire/70">
                        {world.description}
                      </p>
                    )}

                    {/* ORDRE DU 2026-10-28 — « retire les tirets devant
                        "Découvrir" aussi. et Découvrir mets-le avec la couleur
                        de la page au hover ». Le filet qui précédait le mot
                        tombe : c'est la loi du surtitre rejouée ici, un appel
                        se lit seul, et la flèche qui suit tient déjà la place
                        du geste. La teinte de survol n'est plus celle du lieu
                        mais celle de la PAGE — `text-or` est un rôle, pas une
                        couleur : sur l'accueil de jour il rend le violet
                        d'écriture, et les trois carreaux se survolent donc de
                        la même valeur que tout ce qui se lit ici. Au repos, la
                        ligne reste à l'encre voilée de 70 % (7,4:1 sur le blanc
                        de la marque). L'effet sous la main n'est plus qu'en
                        couleur, la flèche s'échappant toujours en diagonale. */}

                    <div className={`
                      mt-auto flex items-center gap-3
                      pt-6 text-[11px] uppercase tracking-[0.25em]
                      text-ivoire/70 transition-colors
                      group-hover:text-or
                    `}>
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
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      </div>

      {/* =========================================================
          GALERIE — la bande de nuit se montre, elle ne se dit plus
      ========================================================= */}

      <div className="nubi-quai nubi-quai-profondeur">
      <GallerySection />
      </div>

      {/* =========================================================
          NUIT — RETIRÉE sur instruction du 2026-10-27 (« la partie en noir
          avec NUBI, retire aussi »). La pause sombre, le logo qu'elle portait
          et ses deux ellipses ne coupent plus le jour entre la galerie et les
          avis. L'état d'avant est lu dans
          `page.tsx.avant-retrait-nuit-experience-27-10`.
      ========================================================= */}

      {/* =========================================================
          REVIEWS
      ========================================================= */}

      <div className="nubi-quai nubi-quai-essuyage">
      <ReviewsSection />
      </div>

      {/* =========================================================
          L'EXPÉRIENCE — RETIRÉE sur instruction du 2026-10-27 (« retire :
          06 / L'expérience »). Le titre, son propos et les quatre piliers
          sont les trois choses que la page dit déjà ailleurs : le nom est au
          chrome, le produit est dans les trois carreaux des univers, et la
          privatisation a sa porte. État d'avant :
          `page.tsx.avant-retrait-nuit-experience-27-10`.
      ========================================================= */}

      {/* =========================================================
          FINAL CTA — la page se termine sur le jour : la bande prend le
          blanc de la marque et le liseré du haut suffit à l'ouvrir. Le noir
          ne reste qu'au hero depuis le retrait de la bande `04 / Le lieu`
          (ordre du 2026-10-27).

          LOI DU 2026-10-21 — « trop d'espaces en bas » : la bande se fermait
          à `py-20`, 80 px de vide sous le bouton, que le pied de page
          doublait de sa propre garde. L'air du haut reste une mesure — c'est
          lui qui ouvre la dernière scène — mais le pied est coupé à 32 px :
          après la porte, la page n'a plus rien à dire, elle se termine.
      ========================================================= */}

      <div className="nubi-quai nubi-quai-fin nubi-quai-poussee">
      {/* LOI DU 2026-10-21 (2e ordre) — LA DERNIÈRE BANDE SE POSE AU RAS DU
          PIED : « l'espace entre le CTA final et le footer, on va le réduire
          complètement ». Mesure d'avant, à 1440 : entre le bas du bouton
          « Réserver » (y 5 470) et le filet d'ouverture du pied (y 5 843), la
          page comptait 373 px de blanc pour rien — la garde du quai tenait son
          écran et rendait le trop-plein. Le quai étant abrogé, la bande prend
          sa hauteur de contenu ; le `pb` tombe à zéro et le pied n'a plus qu'à
          ne rien redemander (voir sa propre loi de compacité).

          Sur le mobile, la bande se compose désormais comme sur le poste de
          travail : le même ordre — filet, étiquette, titre, propos, bouton —
          et le même serrage, sans écran de réserve sous le pied.

          3ᵉ ORDRE, LE MÊME JOUR — « espace un peu plus le final cta et le
          footer ». Le ras-du-pied était trop juste : mesuré à 1 440, il ne
          restait que 26 px entre le bas de la bande et le filet du pied, et
          20 px de garde dans le pied, soit 46 px d'air pour finir une page. La
          reprise ne remonte pas à la mesure d'avant (373 px) : elle donne à la
          bande son `pb` en miroir de son `pt` — 48 px, 64 px au large — donc
          68 et 84 px comptés jusqu'au filet. Le pied, lui, ne bouge pas.

          4ᵉ ORDRE, LE MÊME JOUR — « plus d'espace … tu peux le faire comme
          avant ». Le miroir du `pt` restait une mesure de corps de bande, pas
          une mesure de fin de page. On reprend la garde d'avant, telle qu'elle
          était écrite avant l'abrogation du quai : `py-20`, soit 80 px sous le
          bouton, et 112 px au large pour que la dernière scène respire comme
          les grandes bandes de la maison (les bandes `ReserveBanner` de jour
          tiennent 96 px). Compté jusqu'au filet du pied — qui ne bouge toujours
          pas et rend 20 px : 100 px à 390, 132 px à 1 440. Le creux d'avant
          (373 px) ne revient pas ; il était logé dans le quai, et le quai est
          abrogé.

          6ᵉ ORDRE, LE LENDEMAIN (2026-10-22) — « trop près du footer … une
          légère marge de 5 px de plus pour le footer, finalement ». J'avais lu
          « trop près » comme l'absence du quai et rendu à la bande une garde en
          hauteur d'écran (`16vh` / `24vh`, soit 135 et 216 px) : abrogé séance
          tenante. La bande en reste à ses 80 et 112 px du 4ᵉ ordre, et le
          pied prend les 5 px d'appel qui lui sont demandés — à son sommet,
          pour lui seul, sur les onze routes (voir sa loi).

          7ᵉ ORDRE, LE MÊME JOUR — « espace CORRECTEMENT le footer et le final
          CTA ». Les 112 px tenaient la couture à l'étroit : la mesure de garde
          — 137 px du bouton au premier contenu du pied — est du même ordre que
          les respirations internes du pied, donc l'œil ne la marque pas comme
          une fin de page. La bande prend une mesure qui n'est plus une marge de
          corps : 160 px sous le bouton, 256 px au large. Ni le vide d'avant
          (373 px, retiré le 21-10 au 1er ordre), ni les 112 px trop justes.
          Compté jusqu'au premier contenu du pied : 185 px à 390, 281 px à
          1 440.

          ORDRE DU 2026-10-30, 4ᵉ RENVOI — « diminue légèrement l'espace entre
          le final cta et le footer sur la page d'accueil (diminue un peu) ».
          La même couture se resserre d'un cran de plus, à la demande : 128 → 96
          px à 390 et 192 → 144 au large (`pb-32` → `pb-24`, `md:pb-48` →
          `md:pb-36`). Le `pt` de la bande et son contenu ne bougent pas ; le
          pied, lui, garde son rythme de padding. */}
      <section
        id="contact"
        className="
          px-6 pt-10 pb-24
          md:px-12 md:pt-14 md:pb-36
          lg:px-20
        "
      >

        {/* La bande fermait à `max-w-[1400px]` quand les sept bandes au-dessus
            d'elle — et le pied — tiennent `max-w-[1500px]`. À 1 440, les deux
            plafonds sont hors champ et rien ne se voyait ; sur un poste large,
            la dernière scène se fût resserrée de 50 px de chaque côté, seule
            sur la page. Elle prend la mesure de toutes les autres. */}
        <div className="mx-auto max-w-[1500px]">

          {/* BARRE RETIRÉE LE 2026-10-28, même passe que les autres : la
              dernière bande s'ouvrait d'un filet plein. Sa garde devient la
              seule mesure — `pt-8` / `md:pt-12`, inchangés. */}
          <div className="flex flex-col items-center pt-8 text-center md:pt-12">

            {/* L'étiquette était restée en anglais (« Your next experience »)
                alors que le titre qu'elle annonce est « ENTREZ CHEZ NUBI. » : la
                maison écrit ses étiquettes dans la langue de la page, et
                l'anglais ne se garde que pour le mot de la marque. */}
            <span className="nubi-etiquette">
              Entrée
            </span>

            {/* ORDRE DU 2026-10-29 — « centre le final CTA de l'accueil ».
                Le bloc se composait en deux colonnes (le titre à gauche, le
                propos et la porte à droite) : la dernière scène de la page
                s'ouvrait donc en biais et sa porte pendait au bord. Elle se
                centre d'un seul axe — étiquette, titre, propos, porte — et
                garde ses mesures : le titre monte toujours à 9 rem, la porte
                reste la plaque de la maison. */}
            <div className="mt-6 flex flex-col items-center gap-8 md:mt-8">

              <h2
                className="
                  font-revolve
                  text-6xl leading-[0.82]
                  text-encre
                  md:text-8xl
                  lg:text-[9rem]
                "
              >
                ENTREZ
                <br />
                {/* Plein `metal` et non plus `/55` : sur le noir l'argent se
                    voyait par soustraction, sur le blanc il se voit par
                    addition. À 55 % sur `bg-blanc` le « NUBI. » retombait à
                    2,7:1 — sous le plancher de la maison ; à 100 % il tient
                    6,6:1 et reste une seconde température devant l'encre
                    (18,2:1) du « ENTREZ ».

                    Le titre prend `text-encre` et non `text-ivoire` : la
                    nuance est la même à l'œil, mais `text-ivoire` est l'un des
                    marqueurs de nuit de `globals.css` — il rend sa lumière
                    métallique à tout ce qu'il entoure, et l'argent clair
                    (#dfe7ee) du « NUBI. » retombait à 1,1:1 sur le blanc. */}
                <span className="text-metal">
                  CHEZ NUBI.
                </span>
              </h2>

              {/* Le propos et la porte ferment le même axe centré que le
                  titre, sous lui. */}
              <div className="flex flex-col items-center">

                {/* `/70` et non plus `/50` : c'est la ligne qui nomme les trois
                    univers, et à 50 % sur le noir elle tombait à 3,9:1 — sous
                    les 4,5 de la maison pour du texte courant. Passée sur le
                    jour, elle prend l'ivoire d'écriture (l'encre) et non plus
                    l'ivoire éteint : le mauve à 70 % sur `bg-blanc` ne montait
                    qu'à 2,5:1, quand l'encre à 70 % y tient 7,4:1. */}
                <p className="mx-auto mb-7 max-w-md text-balance text-base leading-8 text-ivoire/70">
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
                    text-[12px] uppercase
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
      </div>

    </main>
  );
}