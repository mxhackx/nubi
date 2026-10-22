# NUBI — page d'accueil, avec son header et son footer

Assemblé le 2026-10-22 sur la branche `murex-design`, état de travail (build241, HEAD `d739e67`).
Chaque fichier est donné EN ENTIER, dans l'ordre de lecture : la coquille, la page, le chrome, la table de portée, les primitives.

| # | Fichier | Rôle | Lignes |
|---|---------|------|--------|
| 1 | `src/app/(app)/layout.tsx` | Coquille : pose le `Header`, le `<main>`, le `Footer`, le bouton WhatsApp et le porche d'ouverture | 42 |
| 2 | `src/app/(app)/page.tsx` | LA PAGE D'ACCUEIL : hero, événements, galerie, carte, nuit, avis, univers, L'expérience, CTA final | 2738 |
| 3 | `src/app/(app)/components/restaurant-ui.tsx` | CHROME : `Header` (+ déroulant « L'expérience » et tiroir mobile) et `Footer` | 1468 |
| 4 | `src/lib/nubi/chrome.ts` | Table de portée : quelle classe de surface porte le chrome pour chaque route | 82 |
| 5 | `src/app/(app)/components/nubi-ui.tsx` | Primitives importées par la page (`Cta`, et `PageHero`/`ReserveBanner` pour les autres routes) | 662 |

**Ce qui n'est PAS dans ce fichier, et où le lire :** les couleurs, les glaces, les plaques et les animations ne sont pas dans le JSX. La page n'écrit que des classes de rôle (`bg-noir`, `text-or`, `text-ivoire`, `nubi-jour`…) ; leur valeur est décidée dans `src/app/globals.css` (4 080 lignes), qui porte aussi la loi du 2026-10-22 « un titre ne se peint pas de deux couleurs ». Les photos viennent de `src/lib/nubi/images.ts`, l'API de `src/lib/nubi/api.ts`.

---

## 1 · `src/app/(app)/layout.tsx`

```tsx
import type { Metadata } from "next";
import { Footer, Header } from "./components/restaurant-ui";
import { Grain } from "./components/nubi-ui";
import { BoutonWhatsApp } from "./components/nubi-flotte";
import { pageMeta } from "@/lib/nubi/site";
import {
  NubiJauge,
  NubiOuverture,
  NubiTraversee,
} from "./components/nubi-ouverture";

/* Ce gabarit est celui de la page d'accueil autant que celui du reste du
   site : la page publique est un composant client, et Next ne lit
   `metadata` que dans un fichier serveur. C'est donc ici que l'accueil
   déclare son titre, son canonical et sa carte de partage. Les autres pages
   ont chacune un `layout.tsx` de segment qui fait la même chose.

   Le titre et la description n'étaient pas dupliqués ici par accident, mais
   leur duplication est ce qui rendait les onze pages identiques aux yeux
   d'un moteur : une valeur posée sur le gabarit de groupe écrase celle du
   gabarit racine et ne laisse à aucune page l'occasion de dire qui elle
   est.

   `pageMeta` renvoie un titre qui porte le moule « … · NUBI » avec lui : ce
   gabarit est l'ancêtre des dix autres pages, et un titre posé ici sans
   template le perdait pour toute la descendance. */
export const metadata: Metadata = pageMeta("accueil");

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col bg-noir text-ivoire">
      <Grain />
      <NubiJauge />
      <NubiTraversee />
      <NubiOuverture />
      <BoutonWhatsApp />
      <Header />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
```

---

## 2 · `src/app/(app)/page.tsx`

```tsx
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
   d'ecriture du jour (`or`, rendu bleu par la portee `nubi-jour`, 6,6) : le
   violet plein ne redescend pas sur le blanc, il reste dans sa page et dans
   son halo. L'argent de la terrasse, lui, n'avait rien a changer — la portee
   du jour le rendait deja profond.

   L'ordre de visite est celui du lieu : on commence dehors. Les carreaux
   n'ont plus de largeur attachee a leur rang — la composition du 2026-10-16
   les veut egaux —, donc la silhouette de la bande ne bouge pas quand le
   contenu tourne : seule la tete de liste change. */

const worldLabels: {
  number: string;
  type: SpaceType;
  title: string;
  subtitle: string;
  href: string;
  tone: string;
  fallbackImage: string;
}[] = [
  {
    number: "01",
    type: "TERRASSE",
    title: "LES TERRASSES",
    subtitle: "AIR · LUMIÈRE · COCKTAILS",
    href: "/terrasse",
    tone: "group-hover:text-lumiere",
    fallbackImage: NUBI_IMAGES.terrasseCabanesAlignees,
  },
  {
    number: "02",
    type: "RESTAURANT",
    title: "LE RESTAURANT GASTRONOMIQUE",
    subtitle: "GASTRONOMIE",
    href: "/restaurant",
    tone: "group-hover:text-table",
    fallbackImage: NUBI_IMAGES.evenementGrandeTable,
  },
  {
    number: "03",
    type: "BOITE",
    title: "LA BOÎTE DE NUIT",
    subtitle: "MUSIC · ENERGY · MOVEMENT",
    href: "/club",
    tone: "group-hover:text-or",
    fallbackImage: NUBI_IMAGES.salleNeonEscaliers,
  },
];

/* Les quatre piliers de la bande « L'expérience ». Ce ne sont pas les trois
   portes du lieu — terrasses, table, piste — mais ce que le lieu tient en
   main autour d'elles : le produit, la lumière, le son, la salle louée. Elles
   n'ont donc pas de lien : une porte de plus dans le corps répéterait le
   chrome et les trois carreaux du dessous, qui ouvrent déjà chacun la sienne.
   La casse suit celle du site — bas de casse, et non les majuscules du brief. */

const piliers: { title: string; text: string }[] = [
  {
    title: "Cuisine & mixologie",
    text: "Une carte raffinée et des cocktails signatures élaborés à partir de produits de première qualité.",
  },
  {
    title: "Atmosphère immersive",
    text: "Un cadre chaleureux, entre lumières tamisées, assises confortables et terrasse ouverte.",
  },
  {
    title: "Univers musical",
    text: "Une programmation musicale élégante et évolutive, pensée pour accompagner chaque moment de la soirée.",
  },
  {
    title: "Événements & privatisation",
    text: "Des espaces modulables pour accueillir vos événements privés, célébrations et moments sur mesure.",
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

  return {
    slug: news.slug,
    rendezVous: [quantieme, horaires].filter(Boolean).join(" · "),
    title: news.title.toUpperCase(),
    category: (news.category ?? "").toUpperCase(),
    place: news.space?.name ?? "",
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
        nubi-agenda
        relative overflow-clip
        bg-blanc
        px-6 py-14
        md:px-12 md:py-20
        lg:px-20 lg:py-12
      "
    >
      {/* ATMOSPHERE — la bande porte `nubi-agenda` : c'est le royaume du ciel
          hors des trois espaces, et loi du 2026-10-06 y veut que le bleu y
          reste la seconde température. Les deux nappes la lisent donc par les
          rôles — `lumiere` au premier plan, `halo` en second — et non par une
          hexagonale : la page d'événements répond la même nappe, et la bande
          de l'accueil ne peut plus se désaccorder d'elle. Le néon garde la
          griffe (le titre d'appel), l'argent reprend le décor (le surtitre).
          La bande se rogne en `overflow-clip` et non plus `overflow-hidden` :
          une boîte `hidden` est un scrollport, et `view()` y rattachait ses
          cartes, qui montaient donc sur une progression figée — voir la note
          du `<main>`. */}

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
          bg-halo/[0.1]
          blur-[180px]
        "
      />

      {/* `text-noir` est le déclencheur : c'est lui qui rend les rôles `or` et
          `lumiere` à leur valeur de jour dans toute la bande. */}

      <div className="relative mx-auto max-w-[1500px] text-noir">

        {/* HEADER */}

        {/* Le rang de tête se pile et se centre en portrait : le titre et sa
            note ne tenaient pas côte à côte dans 390 px. Le titre à gauche et
            la note à droite reviennent avec la place, à partir de md. */}

        <div className="mb-14 grid gap-8 text-center md:grid-cols-12 md:items-end md:text-left lg:mb-10">

          <div className="md:col-span-7">

            <span className="nubi-etiquette">
              01 / Events
            </span>

            <h2
              className="
                mt-7 font-revolve
                text-5xl leading-[0.85]
                md:text-7xl
                lg:mt-4 lg:text-[3.4rem]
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

            <p className="mx-auto max-w-sm text-sm leading-7 text-encre/70 md:mx-0">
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
            l'axe qui tourne : le filet du bas de ligne devient le filet de
            colonne, la photo garde son 16/10. */}

        <ul className="divide-y divide-encre/15 border-y border-encre/15 lg:grid lg:grid-cols-3 lg:gap-x-10 lg:divide-x lg:divide-y-0 lg:border-y-0">

          {upcomingEvents.map((event) => (
            <li key={event.slug}>
            <Link
              href={`/events/${event.slug}`}
              className="group block"
            >
              <article
                className="
                  flex flex-col items-center gap-y-5 py-8 text-center
                  md:grid md:grid-cols-[minmax(0,300px)_minmax(0,1fr)_auto]
                  md:items-center
                  md:gap-8
                  md:py-10
                  md:text-left
                  lg:flex lg:items-start lg:gap-y-4 lg:py-0 lg:text-left
                "
              >

                {/* IMAGE — 16/10 : à 300 px de large la ligne rend 188 px de
                    photo, assez pour lire une scène sans qu'elle pèse plus
                    lourd que le titre.
                    Le voile de 20 % et le `brightness-[0.8]` de la version
                    précédente sautent : loi de la maison, on n'assombrit pas
                    une photo. La bande est déjà claire, rien derrière l'image
                    ne demande à être repris.
                    Le `saturate-[0.78]` saute avec lui : la rétention
                    d'intensité est l'autre moitié du même geste — elle rendait
                    78 % de la chroma de la scène, donc une photo lavée sur une
                    page de jour. `saturate()` laisse la luminance intacte (la
                    matrice conserve Y), aucun contraste d'écriture ne bouge ;
                    il n'y avait donc aucune mesure à protéger ici. */}

                {event.image && (
                <div className="relative block aspect-[16/10] w-full max-w-[300px] overflow-hidden md:max-w-none lg:aspect-[3/2]">

                  <img
                    src={event.image}
                    alt={event.title}
                    className="
                      h-full w-full object-cover
                      transition-transform duration-700
                      group-hover:scale-[1.03]
                    "
                  />

                </div>
                )}

                {/* ÉCRITURE — le rendez-vous se lit dans l'étiquette du lieu,
                    au-dessus du titre ; la catégorie et l'espace du lieu
                    referment la ligne.
                    L'étiquette est conduite par le rôle, jamais par une
                    opacité : sous cette bande `nubi-jour nubi-agenda`,
                    `text-metal` vaut argent-profond #4A5661, mesuré à 6,6:1
                    sur le blanc de la marque. À 10 px capitales espacées, un
                    `/60` d'encre tombait à 5,1 et un `/50` à 3,5 — sous le
                    plancher de la maison. */}

                <div className="w-full md:w-auto">
                  <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-metal">
                    {event.rendezVous}
                  </p>

                  <h3
                    className="
                      mt-3 font-revolve
                      text-3xl leading-none
                      md:text-4xl
                      lg:text-[1.7rem]
                    "
                  >
                    {event.title}
                  </h3>

                  <p className="mt-4 max-w-lg text-sm leading-7 text-encre/70 lg:line-clamp-3">
                    {event.description}
                  </p>

                  {(event.category || event.place) && (
                    <p className="mt-3 text-xs leading-6 text-encre/70">
                      {[event.category, event.place].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>

                {/* ARROW — loi du 2026-10-06 (« sur les events de la page
                    d'accueil, l'arrow oblique passe de violet à bleu nuit »).
                    Le geste est pris par le rôle, jamais par un hex : sous
                    cette bande `nubi-jour nubi-agenda`, `lumiere` vaut
                    `ciel-profond #1B4A5C` — le bleu nuit de l'agenda — alors
                    qu'il vaut le violet du site sur `or`. C'est aussi la
                    définition que s'est donnée l'agenda : « le violet mène,
                    le bleu répond » sur les survols, pastilles et liens
                    faibles. Mesure : blanc #EEF3F7 sur #1B4A5C = 8,62 (le
                    violet d'avant y tenait 5,93, on ne perd donc rien).
                    L'étiquette reste demandée en `text-blanc` : la loi
                    d'écriture sur aplat d'accent `[class~="hover:bg-lumiere"]`
                    ne capture que la variante `hover:`, pas `group-hover:`. */}

                <div
                  className="
                    flex h-11 w-11 shrink-0
                    items-center justify-center
                    border border-encre/15
                    text-encre/60
                    transition-all duration-500
                    group-hover:border-lumiere
                    group-hover:bg-lumiere
                    group-hover:text-blanc
                    lg:hidden
                  "
                >
                  <ArrowUpRight className="h-4 w-4" />
                </div>

              </article>
            </Link>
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

/* Douze cadres dès que la surface le permet, trois en portrait. La grille de
   mobile est a deux colonnes : la premiere rangee partage la largeur en deux
   moities (50 / 50) et la derniere la prend entiere (100) — trois cadres, pas
   quatre. Un quatrieme en portrait n'apporte rien : il ne ferait que repeter
   une rangee de deux, et la bande cesserait de montrer le lieu pour le repeter.
   Les douze reviennent des `md` (768 px), en trois files de quatre : la fenetre
   d'un bureau etroite est un `md`, pas un `lg`, et n'y montrer que quatre
   cadres laisserait les deux tiers de l'aperçu cachees sur un poste fixe. Les
   cadres de trop restent dans le DOM — une page d'accueil se sert au premier
   rendu, et un `matchMedia` qui les ajouterait après coup ferait sauter la
   montée de `nubi-cascade`. */
const CADRES_SUR_MOBILE = 3;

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
     Un « DAY TO NIGHT. » au-dessus du vide serait une promesse sans réponse. */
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
              03 / Galerie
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
              DAY
              <br />
              <span className="text-ivoire/45">TO</span>
              <br />
              NIGHT.
            </h2>
          </div>

          <div className="md:col-span-4 md:col-start-9">
            <p className="mx-auto max-w-sm text-sm leading-7 text-encre/70 md:mx-0">
              Un aperçu du lieu, pris sur place. Les cadres tournent dans les
              trois univers, du dehors à la piste.
            </p>

            <Link
              href="/galerie"
              className="
                mt-7 inline-flex items-center gap-3
                text-[10px] uppercase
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
                ${index === CADRES_SUR_MOBILE - 1 ? "col-span-2 md:col-span-1" : ""}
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
const etiquetteAvis = "mb-3 block text-[10px] uppercase tracking-[0.2em] text-ivoire/60";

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

  /* La loi est nette : pas d'avis, pas de bande. Un « THEY FELT IT. »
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
                05 / Avis
              </span>

              <h2
                className="
                  mt-7 font-revolve
                  text-5xl leading-[0.85]
                  md:text-7xl
                "
              >
                THEY
                <br />
                <span className="text-ivoire/45">
                  FELT IT.
                </span>
              </h2>

              {/* Le propos qui fermait la bande remonte en note de tête : la
                  colonne de droite a pris la place du pied. */}
              <p className="mx-auto mt-8 max-w-md text-sm leading-7 text-ivoire/70 lg:mx-0">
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

                            <span className="ml-3 text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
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
                            text-base leading-7
                            text-ivoire
                            sm:max-w-[48ch] sm:text-lg sm:leading-8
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
                          <span className="text-[10px] uppercase tracking-[0.25em] text-ivoire/80">
                            {item.author}
                          </span>

                          <span className="text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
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

                  <span className="text-[10px] uppercase tracking-[0.2em] text-ivoire/60 tabular-nums">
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
        <p className="text-[10px] uppercase tracking-[0.2em] text-lumiere">
          Merci
        </p>

        <h3 className="mt-4 font-revolve text-[1.75rem] leading-[1.1]">
          Votre avis rejoint la file de lecture.
        </h3>

        <p className="mt-4 text-sm leading-7 text-ivoire/70">
          Il est noté, relu par l&apos;équipe, puis publié sur cette page. Rien
          n&apos;apparaît ici avant cette relecture — c&apos;est ce qui garde
          les avis du lieu crédibles.
        </p>

        <button
          type="button"
          onClick={() => setEnvoye(false)}
          className="
            mt-7 inline-flex items-center gap-3
            text-[10px] uppercase tracking-[0.25em]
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
      <p className="text-[10px] uppercase tracking-[0.2em] text-lumiere">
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

            <span className="ml-2 text-[10px] uppercase tracking-[0.2em] text-ivoire/60 tabular-nums">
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
            px-8 py-4 text-[10px] uppercase tracking-[0.2em]
            disabled:cursor-not-allowed disabled:opacity-50
          "
        >
          <Send className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />

          {isSending ? "Envoi..." : "Envoyer mon avis"}
        </button>

        <span className="text-[10px] uppercase tracking-[0.2em] text-ivoire/60">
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
          fronton `ENTER / NUBI`. Sur 9 342 px de page, 2 232 px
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

          Deux choses ne se règlent pas seules et sont retouchées à la main : la
          `nubi-inscription-jour` (un halo blanc écrit pour tenir une écriture
          claire sur une photo claire ; sur une nuit, il ne fait que voiler le
          mot) et le cadrage, qui reprend la coupe de la façade. Ni `opacity`,
          ni nappe : la photographie se montre à sa valeur mesurée. Ce qui est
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
      <section className="relative min-h-[calc(100dvh-88px)] overflow-hidden bg-noir">

        {/* BACKGROUND — le fondu est abrogé : une seule photographie, posée
            nette, sans rotation. */}

        <img
          src={NUBI_IMAGES.facadePleinPied}
          alt="La façade du NUBI vue de plain-pied, la nuit, sa toiture à LED et son enseigne au néon"
          className="
            absolute inset-0
            h-full w-full
            scale-[1.08]
            object-cover object-[50%_78%]
          "
        />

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
            endroit : 32 px sont descendus autour du mot, où ils se voient. */}
        <div
          className="
            relative z-10
            flex min-h-[calc(100dvh-88px)]
            flex-col
            px-6 pb-10 pt-20
            text-center
            md:px-12 md:pt-24
            lg:px-20 lg:pt-14 lg:pb-6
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

              <span className="text-[10px] uppercase tracking-[0.35em] text-ivoire/70">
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
                texte est déjà là, à côté d'elle, pour la lecture. */}
            <h1 className="my-10 flex w-full items-center justify-center md:my-12">
              <span className="sr-only">NUBI</span>

              <img
                src="/logo.png"
                alt=""
                aria-hidden="true"
                className="
                  h-[clamp(96px,18vw,208px)] w-auto shrink-0
                  [filter:var(--nubi-marque,none)]
                "
              />
            </h1>

            <div className="max-w-xl">

              <p className="text-base leading-8 text-ivoire/70 md:text-lg">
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
                text-[10px] uppercase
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

          Ce qui tient la couture n'a pas change : `nubi-couture`, le filet
          dissous aux deux bords, le meme que la bande `#nubi` au-dessus. Le
          surtitrage est ecrit sur ce jour : `nubi-jour` rend l'ivoire a
          l'encre et `text-noir` donne a l'accent sa valeur profonde.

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
          nubi-couture
          px-6 py-14
          md:px-12 md:py-20
          lg:px-20
        "
      >

        <div className="relative mx-auto flex w-full max-w-[1500px] flex-col">

          {/* TETE — surtitre, phrase du lieu a gauche, note et appel a droite :
            la tete de la section `Place` de `nubi-blanc`, dans l'ecriture des
            bandes deja repassees de l'accueil (01 Events, 04 Galerie).

            Le fronton « ENTER / NUBI. » sort de la bande, et la raison en tient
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
                02 / Les univers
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
                mx-auto mt-7 max-w-lg text-sm leading-7 text-ivoire/70
                md:mx-0
              ">
                Chaque univers garde son entrée, sa lumière et son horaire. On
                peut y dîner, y boire un verre, y danser — ou faire les trois
                dans la même soirée.
              </p>

            </div>

            <div className="md:col-span-4 md:col-start-9">

              <p className="mx-auto max-w-sm text-sm leading-7 text-ivoire/70 md:mx-0">
                Une table ouverte sur les terrasses, un comptoir, une piste
                après minuit.
              </p>

              <Link
                href="/privatisation"
                className="
                  mt-7 inline-flex items-center gap-3
                  text-[10px] uppercase tracking-[0.25em]
                  text-ivoire/75 transition-colors
                  hover:text-metal
                "
              >
                Privatiser NUBI

                <ArrowRight className="h-3.5 w-3.5" />
              </Link>

            </div>

          </div>

          {/* TROIS CARREAUX EGAUX, separes d'un seul filet — la loi de la
            composition d'origine : les trois univers tiennent a parts egales,
            et le decalage ne se fait plus par la taille. La version precedente
            (4 colonnes, puis 3, puis 5) racontait une hierarchie entre la
            terrasse, la table et la piste ; le lieu, lui, les vend au meme
            prix.

            Le filet est porte par la grille, jamais par la marge : `gap-px` sur
            un fond de ligne, plus un bord au ras du bloc. Une rangee
            incomplete ne peut donc laisser de trou gris, et les trois cadres
            se touchent sans se toucher — le pixel de ligne est la seule
            gouttiere.

            Le filet s'ecrit desormais en `encre/12` et non plus `ivoire/12`.
            La bande est posee sur le blanc de la page, et `nubi-jour` ne
            proxy que l'ecriture (`text-ivoire`, `text-blanc`) : une gouttiere
            d'ivoire sur fond blanc ne se voyait plus, les trois cadres
            collaient. A 12 % d'encre sur le blanc de la marque la ligne rend
            #e1e1e1 — un filet, pas un cadre.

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
            la marque), et la nuit ne se déclare plus là où il n'y a que du jour. */}

          <ul
            className="
              grid gap-px border border-encre/12 bg-ivoire/12
              md:grid-cols-3
              lg:grid-rows-1
            "
          >

            {worldCards.map((world) => (
              <li key={world.title} className="bg-blanc">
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
                    <span className="flex items-center gap-3 text-[9px] uppercase tracking-[0.28em] text-metal">
                      <span className="tabular-nums">{world.number}</span>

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
                      <p className="mt-4 line-clamp-2 min-h-[3rem] max-w-[34ch] text-xs leading-6 text-ivoire/70">
                        {world.description}
                      </p>
                    )}

                    {/* « Découvrir » prend la couleur du lieu survolé — les
                        trois valeurs que le site se donne, jamais une teinte de
                        plus. Au repos, la ligne reste à l'encre voilée de 70 %
                        (7,4:1 sur le blanc de la marque). L'effet sous la main
                        est tout en ligne : le filet qui précède le mot se tend
                        de 24 à 48 px et la flèche s'échappe en diagonale. */}

                    <div className={`
                      mt-auto flex items-center gap-3
                      pt-6 text-[9px] uppercase tracking-[0.25em]
                      text-ivoire/70 transition-colors
                      ${world.tone}
                    `}>
                      <span
                        aria-hidden="true"
                        className="
                          h-px w-6 shrink-0 bg-current opacity-50
                          transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
                          group-hover:w-12 group-hover:opacity-90
                        "
                      />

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
          NUIT — la pause typographique (écrite « 04 / Le lieu »)

          Retirée lors du portage des sections de `nubi-blanc`, remise sur
          instruction du 2026-10-16. Elle n'était pas un ornement : après huit
          cadres de jour, la page avait besoin d'un plein écran sans image pour
          dire la seule chose que les photos ne montrent pas. Sa place est donc
          entre la galerie et les avis — le lieu, la nuit, puis ceux qui l'ont
          vécue.

          Les deux ellipses et les deux halos sont le seul violet autorisé ici :
          `metal-violet` est l'alliage de la surface de nuit, et cette bande est
          le club. Aucun texte ne se pose sur une photo — c'est le fond qui
          vient à lui.
      ========================================================= */}

      <div className="nubi-quai nubi-quai-rideau">
      <section
        data-nubi-chrome="nuit"
        className="relative min-h-[90vh] overflow-hidden bg-noir text-ivoire"
      >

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
            to-metal/[0.08]
            shadow-[0_0_120px_rgba(205,216,226,0.05)]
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

            <span className="nubi-etiquette">
              04 / Le lieu
            </span>

            {/* Instruction du 2026-10-21 (second ordre) : « pour le texte qui
                était sensé remplacer FEEL THE NIGHT, on va mettre le logo de
                NUBI tout simplement ». Le titre de cinq mots sur deux lignes
                cédait donc sa place à la marque dessinée — la bande se lit
                comme une pause, et une pause qui montre le logo n'a pas besoin
                d'être lue.

                Le logo est la marque elle-même, pas sa lettre : `LogoDeMarque`
                compose `/logo.png` à l'échelle du titre qu'il remplace. Ici la
                surface est la nuit du lieu, donc l'image est filtrée en blanc
                (`brightness-0 invert`) comme dans le hero ; le `h1` de la page
                reste le mot, écrit en clair pour la lecture.

                L'échelle se règle à la HAUTEUR : le fichier fait 336×146 et son
                encre 290×129, soit un rapport de 2,25. À `7vw` plafonné à 116 px
                de haut, le mot rend ~261 px de large sur les 1 340 du quai —
                l'ellipse de 280 × 500 le dépasse des deux côtés et les deux
                lueurs restent vues, ce que le titre de 1 040 px mangeait. */}
            <div className="mt-8 flex items-center justify-center">
              <img
                src="/logo.png"
                alt="NUBI"
                className="
                  h-[clamp(3.4rem,7vw,7.25rem)] w-auto shrink-0
                  brightness-0 invert
                "
              />
            </div>

          </div>

        </div>
      </section>
      </div>

      {/* =========================================================
          REVIEWS
      ========================================================= */}

      <div className="nubi-quai nubi-quai-essuyage">
      <ReviewsSection />
      </div>

      {/* =========================================================
          INTRO
      ========================================================= */}

      <div className="nubi-quai nubi-quai-rideau">
      <section
        id="nubi"
        className="
          nubi-jour
          relative overflow-hidden
          nubi-couture
          bg-blanc
          px-6 py-14
          text-noir
          md:px-12 md:py-20
          lg:flex lg:flex-col lg:px-20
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

        <div className="mx-auto flex w-full max-w-[1400px] flex-col">

          {/* Instruction du 2026-10-18 (brief de contenu, section 2) : la bande
              se nomme « L'expérience NUBI » et se lit en un titre, un propos et
              quatre piliers.

              Le titre anglais « THREE WORLDS. ONE EXPERIENCE. » sort de la
              bande, et la raison est un ordre, pas un goût : les trois
              expériences et leur unité sont déjà dites par la bande du
              dessous — son titre en reprend la phrase et ses trois carreaux en
              sont la liste. La bande du dessus n'a donc plus qu'à nommer ce
              qu'elle ajoute : le nom que le chrome porte déjà (« L'Expérience »
              est l'entrée de navigation de ces deux bandes), le propos du lieu,
              et ce qui se tient en main autour des trois portes.

              Le sous-titre du brief — « Conçu pour des expériences culinaires
              et nocturnes » — n'est pas redit ici : il est, mot pour mot, le
              titre de la bande des univers. Une page ne se présente pas deux
              fois à un écran d'intervalle.

              La casse est celle du site (bas de casse), pas celle du brief
              (majuscules), et le nom du pilier se pose sur la même écriture
              que le paragraphe, en un cran inférieur au titre de bande.

              LOI DU 2026-10-21 — la bande est descendue en bas de la page et
              son affichage a été rogné pour sa nouvelle place : elle n'est plus
              la première parole de la descente, elle précède le fronton
              « ENTER / NUBI. ». Titre `5rem → 4,1rem`, propos `mt-12 → mt-7`,
              piliers `mt-20 → mt-12` et `gap-y-12 → gap-y-10`, padding `py-12 →
              pt-8/pb-8` : la bande tient son écran collé, et les quatre
              piliers retombent à un seul cran du pied. */}
          <div className="grid gap-8 md:grid-cols-12">

            <div className="md:col-span-3">

              <span className="text-[10px] uppercase tracking-[0.35em] text-metal">
                06 / L&apos;expérience
              </span>

            </div>

            <div className="md:col-span-8 md:col-start-5">

              <h2
                className="
                  font-revolve
                  text-5xl leading-[0.9]
                  text-noir
                  md:text-7xl
                  lg:text-[4.1rem]
                "
              >
                L&apos;expérience
                <br />
                <span className="text-noir/55">
                  NUBI.
                </span>
              </h2>

              <p
                className="
                  mt-7 max-w-2xl
                  text-base leading-8
                  text-noir/60
                  md:text-lg
                  lg:mt-5
                "
              >
                NUBI réunit une cuisine afro-européenne, des cocktails sur
                mesure et une atmosphère enveloppante. Chaque détail, de
                l&apos;assiette au verre, est pensé pour offrir une soirée
                mémorable.
              </p>

            </div>

          </div>

          {/* LES QUATRE PILIERS — une rangée de texte, pas une rangée de
              cadres. Une seule règle au ras de chaque titre, à la valeur de
              cloison du jour (`ivoire` rendu encre par `.nubi-jour`). Ni fond,
              ni dégradé, ni survol : le décor est déjà pris par les deux formes
              de la bande, et les portes sont prises par les carreaux.

              La mesure de la colonne suit celle du propos (`max-w-[34ch]`,
              comme sous les noms des univers) : les quatre phrases en font 87 à
              101 et tiennent, mesuré à 777 px sous `sm:grid-cols-2`, sur trois
              lignes — 84 px de haut pour les quatre, ce qui les fait retomber
              d'un pilier à l'autre. */}
          <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 sm:gap-x-12 lg:mt-14 lg:grid-cols-4">

            {piliers.map((pilier) => (
              <li
                key={pilier.title}
                className="border-t border-ivoire/15 pt-6"
              >
                <h3 className="font-revolve text-2xl leading-[1.05] tracking-[-0.015em] text-noir">
                  {pilier.title}
                </h3>

                <p className="mt-4 max-w-[34ch] text-sm leading-7 text-noir/60">
                  {pilier.text}
                </p>
              </li>
            ))}

          </ul>
        </div>
      </section>
      </div>

      {/* =========================================================
          FINAL CTA — la page se termine sur le jour : la bande prend le
          blanc de la marque et le liseré du haut suffit à l'ouvrir. Le noir
          ne reste qu'au hero et à la bande `04 / Le lieu`.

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
          1 440. */}
      <section
        id="contact"
        className="
          px-6 pt-10 pb-40
          md:px-12 md:pt-14 md:pb-64
          lg:px-20
        "
      >

        {/* La bande fermait à `max-w-[1400px]` quand les sept bandes au-dessus
            d'elle — et le pied — tiennent `max-w-[1500px]`. À 1 440, les deux
            plafonds sont hors champ et rien ne se voyait ; sur un poste large,
            la dernière scène se fût resserrée de 50 px de chaque côté, seule
            sur la page. Elle prend la mesure de toutes les autres. */}
        <div className="mx-auto max-w-[1500px]">

          <div className="border-t border-ivoire/10 pt-8 md:pt-12">

            {/* L'étiquette était restée en anglais (« Your next experience »)
                alors que le titre qu'elle annonce est « ENTER NUBI. » : la
                maison écrit ses étiquettes dans la langue de la page, et
                l'anglais ne se garde que pour le mot de la marque. */}
            <span className="nubi-etiquette">
              Entrée
            </span>

            <div className="mt-6 flex flex-col justify-between gap-6 md:mt-8 md:flex-row md:items-end md:gap-8">

              <h2
                className="
                  font-revolve
                  text-6xl leading-[0.82]
                  text-encre
                  md:text-8xl
                  lg:text-[9rem]
                "
              >
                ENTER
                <br />
                {/* Plein `metal` et non plus `/55` : sur le noir l'argent se
                    voyait par soustraction, sur le blanc il se voit par
                    addition. À 55 % sur `bg-blanc` le « NUBI. » retombait à
                    2,7:1 — sous le plancher de la maison ; à 100 % il tient
                    6,6:1 et reste une seconde température devant l'encre
                    (18,2:1) du « ENTER ».

                    Le titre prend `text-encre` et non `text-ivoire` : la
                    nuance est la même à l'œil, mais `text-ivoire` est l'un des
                    marqueurs de nuit de `globals.css` — il rend sa lumière
                    métallique à tout ce qu'il entoure, et l'argent clair
                    (#dfe7ee) du « NUBI. » retombait à 1,1:1 sur le blanc. */}
                <span className="text-metal">
                  NUBI.
                </span>
              </h2>

              {/* La colonne de droite se pose au ras du bord : sa porte et son
                  propos ferment sur le même axe que la porte du pied, à 1 345
                  à 1 440. Le paragraphe garde son écriture à gauche — une
                  porte qui pend à droite ne se justifie que par le bord de la
                  page, pas par une ligne de texte ragée. */}
              <div className="md:flex md:flex-col md:items-end">

                {/* `/70` et non plus `/50` : c'est la ligne qui nomme les trois
                    univers, et à 50 % sur le noir elle tombait à 3,9:1 — sous
                    les 4,5 de la maison pour du texte courant. Passée sur le
                    jour, elle prend l'ivoire d'écriture (l'encre) et non plus
                    l'ivoire éteint : le mauve à 70 % sur `bg-blanc` ne montait
                    qu'à 2,5:1, quand l'encre à 70 % y tient 7,4:1. */}
                <p className="mb-7 max-w-sm text-sm leading-7 text-ivoire/70">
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
      </div>

    </main>
  );
}
```

---

## 3 · `src/app/(app)/components/restaurant-ui.tsx`

```tsx
"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarPlus,
  Camera,
  HomeIcon,
  Mail,
  Menu,
  Utensils,
  X,
  BookOpen,
  Music2,
  Sun,
  MapPin,
  ChevronDown,
  Wine,
  Sparkles,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { porteeChrome } from "@/lib/nubi/chrome";
import { Instagram } from "./marques";
import { Monogramme } from "./nubi-ui";

interface NavLink {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

/* L'ordre de visite du lieu : dehors, la salle, la piste. Le même que sur
   l'accueil, dans le sommaire, le pied de page et la carte. */
const experienceLinks: NavLink[] = [
  {
    name: "Les Terrasses",
    href: "/terrasse",
    icon: Sun,
  },
  {
    name: "Restaurant Gastronomique",
    href: "/restaurant",
    icon: Utensils,
  },
  {
    name: "Boîte de nuit",
    href: "/club",
    icon: Music2,
  },
];

/* LOI DU 2026-10-20 ter — le bandeau ne montre plus que la visite. Trois
   groupes, une seule liste :

   · `navBarre` : ce que la barre du haut porte elle-même, dans l'ordre du
     passage — l'entrée, la carte, l'agenda, le regard ;
   · `navPrivatisation` : privatiser, c'est réserver un lieu entier. La porte
     se range donc avec celle de la table, dans le groupe d'action, et non
     plus au milieu des pages qu'on lit ;
   · `navFormalites` : écrire et savoir qui nous sommes. Les deux se replient
     sous le déroulant, à leur pied, derrière un filet — elles sont lues une
     fois, pas huit par visite, et le pied les porte déjà deux fois.

   Huit écritures dans la barre, c'était cinq de trop pour une page qui s'lit
   en trois secondes. Le tiroir mobile, lui, continue de tout montrer. */

/* La galerie est la seule entrée que le bandeau porte en barre ET que le
   déroulant « L'expérience » reprend en son second étage (ordre du
   2026-10-22). Elle est donc nommée une fois, et les deux appels la prennent
   par référence : deux objets littéraux séparés seraient deux écritures à
   faire concorder à la main.

   La galerie n'est pas un quatrième univers : c'est le regard que l'on porte
   sur les trois. */
const navGalerie: NavLink = {
  name: "Galerie",
  href: "/galerie",
  icon: Camera,
};

const navBarre: NavLink[] = [
  {
    name: "Accueil",
    href: "/",
    icon: HomeIcon,
  },
  {
    name: "La carte",
    href: "/carte",
    icon: Wine,
  },
  {
    name: "À la une",
    href: "/blog",
    icon: BookOpen,
  },
  navGalerie,
];

const navPrivatisation: NavLink = {
  name: "Privatisation",
  href: "/privatisation",
  icon: Sparkles,
};

const navFormalites: NavLink[] = [
  {
    name: "Contact",
    href: "/contact",
    icon: Mail,
  },
  {
    name: "À propos de nous",
    href: "/about",
    icon: MapPin,
  },
];

/* L'étage « Le lieu » du déroulant, à la place des formalités. Ordre du
   2026-10-22 : « dans L'expérience, à la place de Contact, mets Galerie ».
   Contact n'est pas retiré du chrome — le tiroir mobile le parcourt encore
   (`mainNavLinks`), le pied le porte, et `/contact` reste sa page. C'est le
   panneau qui change d'étage : il montre ce qu'on regarde (la galerie) avant
   ce qu'on écrit. */
const navLieu: NavLink[] = [navGalerie, navFormalites[1]];

/* La liste complète, dans l'ordre de visite : le tiroir mobile et toute
   reprise future la parcourent entière. */
const mainNavLinks: NavLink[] = [
  ...navBarre,
  navPrivatisation,
  ...navFormalites,
];


/* =========================================================
   NUBI — DIRECTION ARTISTIQUE
========================================================= */

const charcoal = "#0A0A0B";
const charcoalDeep = "#050505";
const ivory = "#EEF3F7";
const ivoryMuted = "#D2D9DC";
const botanical = "#130932";
const botanicalDeep = "#0C0620";
const gold = "#B155DD";
const yellow = "#46BCE4";

/* =========================================================
   LE CHROME EMPRUNTE LA NUIT D'UNE BANDE
========================================================= */

/* Instruction du 2026-10-21 : « sur la partie feel the night, le header et le
   footer deviennent noirs temporairement, et quand on quitte ça redevient
   blanc ».

   La table de portée du 2026-10-20 ne suffit pas : elle répond à « quelle
   page encadrons-nous ? », et ici la page entière est de jour — c'est UNE
   bande, à mi-descente, qui est de nuit. Le lien ne peut donc plus être la
   route ; il doit être la position. Plutôt que d'inventer une couleur au
   chrome, on lui prête la portée de la bande elle-même : `nubi-nuit` remet
   l'ivoire, le néon, la glace et le filtre de la marque à leurs valeurs de
   nuit, exactement comme le fait un cadre photo sombre posé dans une page
   blanche.

   Le détecteur est une mesure, pas un goût : la bande commande le chrome
   quand elle EST l'écran, c'est-à-dire quand elle occupe au moins 70 % de la
   hauteur du viewport. Deux surfaces, un seul seuil, vérifiées au rendu :

   · sur un quai (≥ 1 024 px), l'enfant épinglé à `top: 88px` mesure
     `100dvh - 88px`, soit 812/900 = 90 % — la commande court tout le long du
     blocage et se lâche 182 px après la sortie d'épinglage ;
   · hors quai, la section de `90vh` (760 px sous 844) franchit le seuil dès
     qu'elle entre et le tient 422 px de descente.

   Un seuil lu sur la ZONE SOUS LE BANDEAU, lui, ne donnait que 19 px de
   fenêtre en portrait : une bande de `90vh` ne remplit presque jamais
   exactement `100dvh - 88px`, et le chrome n'aurait pas eu le temps de
   porter la nuit. */

/** La portée prêtée à la bande de nuit de l'accueil. */
const PORTEE_EMPRUNTEE = "nubi-nuit bg-noir text-ivoire";

/** La bande qui prête sa surface se dit elle-même dans le DOM de la page. */
const BANDE_EMPRUNTEE = '[data-nubi-chrome="nuit"]';

function useChromeEmpunteLaNuit(chemin: string) {
  const [surLaBande, setSurLaBande] = useState(false);

  useEffect(() => {
    /* La bande n'existe qu'à l'accueil : hors d'elle, rien n'est observé, et
       la valeur rendue est reprise par le `chemin` plus bas — pas par un
       `setState` ici, qui relancerait un rendu pour rien. */
    if (chemin !== "/") return;

    let observeur: IntersectionObserver | null = null;
    let guetteur: MutationObserver | null = null;

    function brancher(bande: Element) {
      observeur = new IntersectionObserver(
        ([entree]) => {
          if (!entree) return;
          setSurLaBande(entree.intersectionRect.height >= innerHeight * 0.7);
        },
        {
          /* Le seuil s'appuie sur les `threshold` ci-dessous : l'observateur
             réveille le callback à 0,78 de la hauteur de la bande, ce qui
             tombe à peu près sur les 0,7 de viewport retenus ici — la bande
             mesure ~90 % de l'écran sur les deux surfaces. */
          threshold: [0, 0.35, 0.5, 0.78, 0.9],
        }
      );
      observeur.observe(bande);
    }

    const parue = document.querySelector(BANDE_EMPRUNTEE);
    if (parue) {
      brancher(parue);
    } else {
      /* Le gabarit monte son chrome avant que la page n'ait rendu ses bandes
         (une route en cours de chargement, un `loading.tsx` devant) : on
         guette la parution, et le guetteur se retire dès qu'il a trouvé. */
      guetteur = new MutationObserver(() => {
        const bande = document.querySelector(BANDE_EMPRUNTEE);
        if (!bande) return;
        guetteur?.disconnect();
        guetteur = null;
        brancher(bande);
      });
      guetteur.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      observeur?.disconnect();
      guetteur?.disconnect();
    };
  }, [chemin]);

  /* Le chemin porte la valeur : revenir d'une autre page ne doit pas rendre
     la nuit d'avant. Et un observateur qui se branche appelle toujours son
     callback une fois, donc la valeur reprend d'elle-même la position du
     visiteur dès l'accueil remonté. */
  return surLaBande && chemin === "/";
}

/* =========================================================
   HEADER
========================================================= */

export function Header() {
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileExpOpen, setMobileExpOpen] = useState(false);

  const pathname = usePathname();
  /* La surface et l'accent du lieu, tels que la page les dit elle-même —
     sauf sur la bande de nuit de l'accueil, qui les dit mieux que la page. */
  const surLaBandeDeNuit = useChromeEmpunteLaNuit(pathname);
  const portee = surLaBandeDeNuit ? PORTEE_EMPRUNTEE : porteeChrome(pathname);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  /* Le déclencheur s'allume pour tout ce que son panneau porte désormais :
     les trois univers et l'étage « Le lieu ». Une porte pliée sous le
     déroulant qui ne l'allume pas laisse la barre muette sur sa propre page. */
  const isExperienceActive = [...experienceLinks, ...navLieu].some(
    (link) => link.href === pathname
  );

  return (
    <>
      {/* =========================================================
          HEADER SPACER
      ========================================================= */}

      <div className="h-[88px]" aria-hidden="true" />

      {/* =========================================================
          HEADER
      ========================================================= */}

      {/* Le bandeau prend la surface de la page qu'il encadre (loi du
          2026-10-20) : `portee` porte mot pour mot les classes de portée du
          `<main>` — la pierre blanche et l'encre sur une page de jour, la
          nuit et l'ivoire sur `/club` ou `/galerie`, et par-dessus cela
          l'accent du lieu (`nubi-terrasse` rend l'or du dehors, `nubi-table`
          la braise de la salle, `nubi-club` le néon de la piste).

          Opaque, sans glace : posé sur un hero sombre comme sur une page
          blanche, il ne doit rien laisser traverser. Le filet du bas se lit
          à 7 % d'ivoire, donc d'encre le jour et de blanc la nuit — un seul
          rôle pour les deux faces.

          Le `transition-colors` n'est pas un ornement : la portée peut changer
          SANS que le visiteur change de page (la bande de nuit de l'accueil la
          prête au chrome, ci-dessus). Un aplat qui passe du blanc à l'encre
          d'un coup de classe se lit comme un clignotement. */}
      <header
        className={`
          ${portee}
          fixed inset-x-0 top-0 z-50
          h-[88px]
          border-b border-ivoire/[0.07]
          transition-colors duration-500
        `}
      >
        <div className="mx-auto flex h-full max-w-[1500px] items-center px-5 md:px-8 lg:px-10">

          {/* =====================================================
              LOGO
          ===================================================== */}

          <Link
            href="/"
            aria-label="NUBI — accueil"
            className="group flex shrink-0 items-center"
          >
            {/* Sous 640 px, la place est au marquage réduit. La charte (p. 9)
                donne la « version icône » pour « les profils sociaux, favicons
                et marquages réduits » : à 56 px de boîte, le mot de quatre
                lettres tombait à 24 px de haut et le trait de Revolve avec.
                Le sceau, lui, est un SVG — il prend `currentColor`, donc
                l'ivoire du bandeau, et reste net à toute densité. */}
            <Monogramme className="h-11 w-11 transition-opacity duration-500 group-hover:opacity-70 sm:hidden" />

            {/* Le mot NUBI est un PNG blanc : c'est la surface du bandeau qui
                dit s'il doit virer à l'encre (`brightness(0)`, le jour) ou
                rester tel quel (la nuit). Le filtre se lit du rôle
                `--nubi-marque`, jamais d'une classe posée ici. */}
            <Image
              src="/logo.png"
              alt="NUBI"
              width={70}
              height={70}
              priority
              className="
                hidden h-14 w-14
                object-contain
                [filter:var(--nubi-marque,none)]
                transition-all duration-500
                group-hover:opacity-70
                sm:block
              "
            />
          </Link>

          {/* =====================================================
              DESKTOP

              `gap-10 → gap-8` ici, `gap-8 → gap-6` sur la rangée : le
              bandeau se resserre avec le nombre de portes, sinon le vide
              absorbe ce que les retraits apportent.
          ===================================================== */}

          <div className="ml-auto hidden items-center gap-8 min-[1200px]:flex">

            <nav className="flex items-center gap-6">

              {/* ACCUEIL */}

              <Link
                href="/"
                className={`
                  group relative
                  py-3
                  text-[10px]
                  font-medium
                  uppercase
                  tracking-[0.2em]
                  transition-colors duration-300
                  ${
                    pathname === "/"
                      ? "text-ivoire"
                      : "text-ivoire/70 hover:text-ivoire"
                  }
                `}
              >
                Accueil

                <span
                  className={`
                    absolute
                    bottom-1
                    left-0
                    h-px
                    bg-or
                    transition-all duration-300
                    ${
                      pathname === "/"
                        ? "w-full"
                        : "w-0 group-hover:w-full"
                    }
                  `}
                />
              </Link>

              {/* =================================================
                  EXPERIENCE
              ================================================= */}

              <div className="relative" ref={dropdownRef}>

                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  onMouseEnter={() => setDropdownOpen(true)}
                  className={`
                    group relative
                    flex items-center gap-2
                    py-3
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.2em]
                    transition-colors duration-300
                    ${
                      isExperienceActive
                        ? "text-ivoire"
                        : "text-ivoire/70 hover:text-ivoire"
                    }
                  `}
                >
                  L'Expérience

                  <ChevronDown
                    className={`
                      h-3 w-3
                      transition-transform duration-300
                      ${dropdownOpen ? "rotate-180" : ""}
                    `}
                  />

                  <span
                    className={`
                      absolute
                      bottom-1
                      left-0
                      h-px
                      bg-or
                      transition-all duration-300
                      ${
                        isExperienceActive
                          ? "w-full"
                          : "w-0 group-hover:w-full"
                      }
                    `}
                  />
                </button>

                {/* DROPDOWN */}

                {dropdownOpen && (
                  <div
                    onMouseLeave={() => setDropdownOpen(false)}
                    className="
                      absolute
                      left-1/2
                      top-full
                      mt-4
                      w-[290px]
                      -translate-x-1/2
                      overflow-hidden
                      border
                      border-ivoire/10
                      bg-chrome
                      p-2
                      shadow-[0_25px_60px_-24px_rgb(10_10_11/0.28)]
                    "
                  >

                    {/* SMALL LABEL */}

                    <div className="px-4 pb-3 pt-3">

                      <span className="text-[8px] uppercase tracking-[0.3em] text-metal">
                        Les univers <span className="font-revolve">NUBI</span>
                      </span>

                    </div>

                    <div className="h-px bg-ivoire/[0.07]" />

                    {experienceLinks.map(
                      ({ name, href, icon: Icon }) => {
                        const active = pathname === href;

                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setDropdownOpen(false)}
                            className={`
                              group/item
                              relative
                              flex items-center gap-4
                              px-4 py-4
                              text-[10px]
                              uppercase
                              tracking-[0.12em]
                              transition-all duration-300
                              ${
                                active
                                  ? "text-or"
                                  : "text-ivoire/70 hover:bg-ivoire/[0.04] hover:text-ivoire"
                              }
                            `}
                          >

                            <Icon
                              className={`
                                h-4 w-4
                                ${
                                  active
                                    ? "text-or"
                                    : "text-ivoire/45 group-hover/item:text-or"
                                }
                              `}
                            />

                            <span>{name}</span>

                            <ArrowRight
                              className="
                                ml-auto
                                h-3.5 w-3.5
                                opacity-0
                                -translate-x-2
                                transition-all duration-300
                                group-hover/item:translate-x-0
                                group-hover/item:opacity-100
                              "
                            />

                          </Link>
                        );
                      }
                    )}

                    {/* =================================================
                        LE LIEU — second étage du déroulant

                        Le panneau n'est plus seulement la liste des trois
                        univers : il devient le pli des portes secondaires. Le
                        filet et l'étiquette disent que l'on change d'étage, pas
                        que l'on a fini de lire.
                    ================================================= */}

                    <div className="mt-2 h-px bg-ivoire/[0.07]" />

                    <div className="px-4 pb-2 pt-3">

                      <span className="text-[8px] uppercase tracking-[0.3em] text-metal">
                        Le lieu
                      </span>

                    </div>

                    {navLieu.map(
                      ({ name, href, icon: Icon }) => {
                        const active = pathname === href;

                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setDropdownOpen(false)}
                            className={`
                              flex items-center gap-4
                              px-4 py-3
                              text-[10px]
                              uppercase
                              tracking-[0.12em]
                              transition-colors duration-300
                              ${
                                active
                                  ? "text-or"
                                  : "text-ivoire/70 hover:text-ivoire"
                              }
                            `}
                          >
                            <Icon
                              className={`
                                h-4 w-4
                                ${
                                  active
                                    ? "text-or"
                                    : "text-ivoire/45"
                                }
                              `}
                            />

                            <span>{name}</span>
                          </Link>
                        );
                      }
                    )}

                  </div>
                )}
              </div>

              {/* =================================================
                  AUTRES PORTES DE LA BARRE

                  `navBarre.slice(1)` et non plus `mainNavLinks.slice(1)` :
                  la barre ne rend plus que la visite. Privatisation est
                  descendue au groupe d'action, Contact et À propos se
                  replient sous le déroulant.
              ================================================= */}

              {navBarre.slice(1).map(({ name, href }) => {

                const active = pathname === href;

                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`
                      group relative
                      py-3
                      text-[10px]
                      font-medium
                      uppercase
                      tracking-[0.2em]
                      transition-colors duration-300
                      ${
                        active
                          ? "text-ivoire"
                          : "text-ivoire/70 hover:text-ivoire"
                      }
                    `}
                  >
                    {name}

                    <span
                      className={`
                        absolute
                        bottom-1
                        left-0
                        h-px
                        bg-or
                        transition-all duration-300
                        ${
                          active
                            ? "w-full"
                            : "w-0 group-hover:w-full"
                        }
                      `}
                    />
                  </Link>
                );
              })}

            </nav>

            {/* =====================================================
                ACTIONS

                Deux portes, une seule idée : pousser. Privatisation arrive
                dans ce groupe parce que privatiser, c'est réserver tout le
                lieu — la même écriture que la barre, sans plaque, pour que
                « Réserver » reste la main tendue et l'autre une simple adresse.
            ===================================================== */}

            <div className="ml-1 flex items-center gap-5">

              {/* PRIVATISATION */}

              <Link
                href={navPrivatisation.href}
                aria-current={
                  pathname === navPrivatisation.href ? "page" : undefined
                }
                className={`
                  group relative
                  py-3
                  text-[10px]
                  font-medium
                  uppercase
                  tracking-[0.2em]
                  transition-colors duration-300
                  ${
                    pathname === navPrivatisation.href
                      ? "text-ivoire"
                      : "text-ivoire/70 hover:text-ivoire"
                  }
                `}
              >
                {navPrivatisation.name}

                <span
                  className={`
                    absolute
                    bottom-1
                    left-0
                    h-px
                    bg-or
                    transition-all duration-300
                    ${
                      pathname === navPrivatisation.href
                        ? "w-full"
                        : "w-0 group-hover:w-full"
                    }
                  `}
                />
              </Link>

              {/* RESERVER */}

              <Link
                href="/book"
                className="
                  nubi-bouton
                  group
                  inline-flex
                  items-center gap-4
                  px-5 py-3
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                "
              >
                Réserver

                <ArrowRight
                  className="
                    h-3.5 w-3.5
                    transition-transform duration-300
                    group-hover:translate-x-1
                  "
                />
              </Link>

            </div>
          </div>

          {/* =====================================================
              MOBILE
          ===================================================== */}

          <div className="ml-auto flex items-center gap-3 min-[1200px]:hidden">

            {/* RESERVER */}

            <Link
              href="/book"
              className="
                nubi-bouton
                inline-flex
                items-center
                px-4 py-2.5
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.14em]
              "
            >
              Réserver
            </Link>

            {/* MENU */}

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={open}
              className="
                nubi-bouton
                nubi-bouton-fruste
                inline-flex
                items-center
                justify-center
                p-2.5
              "
            >
              {open ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

          </div>
        </div>

        {/* =========================================================
            MOBILE MENU
        ========================================================= */}

        {/* LOI DU 2026-10-21 — le menu s'ouvre DEPUIS LA DROITE, comme un
            tiroir : il glisse le long du bord droit de l'écran, de la
            première à la dernière ligne, au lieu d'éclore en carte sous le
            bouton. C'est le geste habituel, et il change deux choses : le
            pouce n'a plus à rejoindre une carte flottante, et la page reste
            visible à gauche pendant que le panneau arrive.

            Le panneau est `fixed`, plein hauteur, et se décale de 88 px en
            haut pour ne jamais manger le header ; sa largeur se borne à
            `min(360px, 88vw)` pour qu'un bord de page reste touchable. Une
            toile cliquable le précède : qui veut sortir du menu n'a plus à
            viser la croix. Les deux portent `min-[1200px]:hidden`, seuil du
            menu de barre. */}
        {open && (
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setOpen(false)}
            className="nubi-tiroir-fond fixed inset-0 z-[60] min-[1200px]:hidden"
          />
        )}

        {open && (
          <div
            className="
              nubi-tiroir
              fixed inset-y-0 right-0 z-[62]
              flex w-[min(360px,88vw)] flex-col
              overflow-y-auto overscroll-contain
              border-l border-ivoire/10
              bg-chrome pt-[88px] pb-10
              shadow-[-30px_0_70px_-26px_rgb(10_10_11/0.42)]
              min-[1200px]:hidden
            "
          >

            <div className="relative p-3">

              {/* MENU LABEL */}

              <div className="px-4 pb-4 pt-3">

                <span className="text-[8px] uppercase tracking-[0.35em] text-metal">
                  Navigation
                </span>

              </div>

              {/* ACCUEIL */}

              <Link
                href="/"
                onClick={() => setOpen(false)}
                className={`
                  flex items-center gap-4
                  px-4 py-4
                  text-[11px]
                  uppercase
                  tracking-[0.15em]
                  transition-all duration-300
                  ${
                    pathname === "/"
                      ? "text-or"
                      : "text-ivoire/70 hover:bg-ivoire/[0.04] hover:text-ivoire"
                  }
                `}
              >
                <HomeIcon className="h-4 w-4" />

                Accueil
              </Link>

              {/* EXPERIENCE */}

              <div className="my-1 border-y border-ivoire/[0.07]">

                <button
                  type="button"
                  onClick={() => setMobileExpOpen(!mobileExpOpen)}
                  className="
                    flex w-full
                    items-center justify-between
                    px-4 py-4
                    text-[11px]
                    uppercase
                    tracking-[0.15em]
                    text-ivoire/70
                    transition-colors
                    hover:text-ivoire
                  "
                >
                  <span className="flex items-center gap-4">
                    L'Expérience
                  </span>

                  <ChevronDown
                    className={`
                      h-4 w-4
                      transition-transform duration-300
                      ${
                        mobileExpOpen
                          ? "rotate-180 text-or"
                          : ""
                      }
                    `}
                  />

                </button>

                {mobileExpOpen && (
                  <div className="bg-ivoire/[0.04] px-2 py-2">

                    {experienceLinks.map(
                      ({ name, href, icon: Icon }) => {

                        const active = pathname === href;

                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setOpen(false)}
                            className={`
                              flex items-center gap-3
                              px-3 py-3
                              text-[10px]
                              uppercase
                              tracking-[0.1em]
                              transition-all duration-300
                              ${
                                active
                                  ? "text-or"
                                  : "text-ivoire/70 hover:text-ivoire"
                              }
                            `}
                          >
                            <Icon className="h-4 w-4" />

                            {name}
                          </Link>
                        );
                      }
                    )}

                  </div>
                )}

              </div>

              {/* AUTRES LIENS */}

              {mainNavLinks.slice(1).map(
                ({ name, href, icon: Icon }) => {

                  const active = pathname === href;

                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className={`
                        flex items-center gap-4
                        px-4 py-4
                        text-[11px]
                        uppercase
                        tracking-[0.15em]
                        transition-all duration-300
                        ${
                          active
                            ? "text-or"
                            : "text-ivoire/70 hover:bg-ivoire/[0.04] hover:text-ivoire"
                        }
                      `}
                    >
                      <Icon className="h-4 w-4" />

                      {name}
                    </Link>
                  );
                }
              )}

              {/* RESERVATION */}

              <Link
                href="/book"
                onClick={() => setOpen(false)}
                className="
                  nubi-bouton
                  mt-2
                  flex items-center justify-between
                  px-4 py-4
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.16em]
                "
              >
                <span className="flex items-center gap-3">

                  <CalendarPlus className="h-4 w-4" />

                  Réserver une table

                </span>

                <ArrowRight className="h-4 w-4" />

              </Link>

            </div>
          </div>
        )}
      </header>
    </>
  );
}

/* =========================================================
   FOOTER
========================================================= */

export function Footer() {
  const pathname = usePathname();
  /* Le pied prend la même portée que le bandeau : une page de nuit se ferme
     sur sa nuit, une page de jour sur sa pierre — et la bande de nuit de
     l'accueil la prête aux deux, demande du 2026-10-21. */
  const surLaBandeDeNuit = useChromeEmpunteLaNuit(pathname);
  const portee = surLaBandeDeNuit ? PORTEE_EMPRUNTEE : porteeChrome(pathname);

  return (
    <footer
      className={`
        ${portee}
        relative
        overflow-hidden
        px-6 pt-[25px] pb-8
        md:px-10
        transition-colors duration-500
      `}
    >

      {/* LOI DU 2026-10-21 (5e ordre, ABROGÉ LE MÊME JOUR) — LE PIED GARDE SA
          PROPRE GRILLE. J'avais étendu la loi de la surface à la garde : le
          pied empruntant la couleur de sa page, il en eût pris aussi le
          gutter, et l'accueil — large à `lg:px-20` (80 → 1 345) — l'eût fait
          rentrer de 40 px des deux côtés, pour ne plus décrocher de la bande
          « ENTER NUBI. ». Arbitrage rendu sur la mesure : « blanc, mais sa
          garde d'avant ». La surface du pied se prête, sa grille ne se prête
          pas — elle reste `md:px-10` (40 → 1 385) sur les onze routes.
          Le décroché de 40 px à la couture est donc voulu et assumé : le pied
          est un meuble de la maison, pas une bande de la page.

          6ᵉ ORDRE, LE LENDEMAIN (2026-10-22) — « une légère marge de 5 px de
          plus pour le footer, finalement ». L'appel se prend au sommet du pied,
          jamais en marge extérieure : une `mt` de 5 px découvrirait le fond du
          `body` et tracerait un filet noir sous les pages de nuit. Le padding
          du haut passe de 20 à 25 px, sur les onze routes.

          7ᵉ ORDRE, LE MÊME JOUR — « met un peu d'espace en bas du footer ». La
          ligne de pied (sceau, ©, Contact, Réserver) collait à 20 px du bord
          bas. Le bas respire à son tour, par le même levier et au même endroit
          : `pb` 20 → 32 px (+12), une classe sur le `<footer>`, les onze routes,
          aucune écriture ni aucun filet touchés. Le haut reste à 25 px — le
          pied se pose sur la page, il ne la ferme pas d'un trait symétrique. */}

      {/* Le pied n'a plus de halo d'atmosphère (loi du 2026-10-20) : une nappe
          violette floutée ne se peint pas sur la pierre blanche, et la nuit
          du club a déjà la sienne dans son hero. La séparation d'avec la
          dernière bande se lit au filet du haut, pas à une teinte.

          LOI DU 2026-10-20 bis — le pied est DIMINUÉ, pas redessiné : la
          colonne « L'expérience » est retirée (ses six portes sont déjà dans
          le bandeau) et la marque garde `max-w-[1500px]`.

          LOI DU 2026-10-21 (2e ordre) — « les espacements du footer, tu vas
          les réduire de ouf, je veux un footer compact ». Mesure d'avant :
          905 px de haut à 1440 et 1 729 px à 390. Ce qui est rogné, et lui
          seul — aucune couleur, aucune écriture, aucune matière, aucun lien
          retirés :
          · 48 → 20 px de padding de pied, 40 → 24 autour de la grille ;
          · 40 → 24 entre les colonnes et sous la grille, 20 → 12 sous la
            marque et sous un titre de colonne ;
          · 12 → 6 entre deux lignes d'heure, et les heures passent de deux
            lignes à UNE : « Mardi — Jeudi 18:00 – 01:00 » tenait 8 rangs, il
            en tient 4, pour le même texte ;
          · 80 → 40 autour de l'appel, 48/72 → 30/36 pour son titre ;
          · 16 → 12 sous la ligne de pied, 28 → 16 entre ses deux groupes. */}

      <div className="relative mx-auto max-w-[1500px]">

        {/* =====================================================
            TOP
        ===================================================== */}

        <div
          className="
            grid gap-6
            border-b
            border-ivoire/[0.08]
            pb-6
            text-center
            sm:grid-cols-2 sm:text-left
            lg:grid-cols-[1.4fr_1fr_1fr]
          "
        >

          {/* ===================================================
              BRAND
          =================================================== */}

          <div className="sm:col-span-2 lg:col-span-1 lg:pr-12">

            <Link
              href="/"
              className="
                inline-block
                transition-opacity
                hover:opacity-70
              "
            >
              <Image
                src="/logo.png"
                alt="NUBI"
                width={65}
                height={65}
                className="
                  h-9 w-auto object-contain
                  [filter:var(--nubi-marque,none)]
                "
              />
            </Link>

            <p
              className="
                mt-3
                max-w-md
                text-sm
                leading-6
                text-ivoire/70
              "
            >
              <span className="font-revolve">NUBI</span> est un lieu où la gastronomie,
              la convivialité et la nuit se rencontrent
              à Togbin, sur la Route des Pêches.
            </p>

            <div
              className="
                mt-3
                flex items-center gap-3
                text-[10px]
                font-medium
                uppercase
                tracking-[0.16em]
                text-ivoire/70
              "
            >
              <MapPin className="h-4 w-4 text-metal" />

              Togbin · Route des Pêches

            </div>

          </div>

          {/* ===================================================
              INFORMATIONS

              Les écritures de repos du pied se disent en ivoire à 70 %, et
              non en encre : le pied porte la surface de la page (loi du
              2026-10-20), donc la même classe doit tenir les deux faces.
              Rendu mesuré — encre à 70 % sur la pierre : 8,6 ; blanc à 70 %
              sur la nuit : 11,3.
          =================================================== */}

          <div>

            <h2
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.3em]
                text-metal
              "
            >
              Informations
            </h2>

            <div
              className="
                mt-3
                flex flex-col gap-1.5
                text-[11px]
                leading-5
                tracking-[0.05em]
                text-ivoire/70
              "
            >

              {/* Le jour et son heure tiennent une ligne, pas deux : c'est la
                  moitié de la colonne, et rien ne se perd. */}
              {HOURS.map((slot) => (
                <span key={slot.days} className="flex flex-wrap justify-center gap-x-2 sm:justify-start">
                  <span>{slot.days}</span>
                  <span className="text-ivoire/40">·</span>
                  <span className="tabular-nums">{slot.time}</span>
                </span>
              ))}

            </div>
          </div>

          {/* ===================================================
              CONTACT
          =================================================== */}

          <div>

            <h2
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.3em]
                text-metal
              "
            >
              Nous trouver
            </h2>

            <div
              className="
                mt-3
                flex flex-col gap-1.5
                text-[11px]
                leading-5
                tracking-[0.05em]
                text-ivoire/70
              "
            >

              <a
                href="tel:+2290167210332"
                className="transition-colors hover:text-ivoire"
              >
                +229 01 67 21 03 32
              </a>

              <Link
                href="/contact"
                className="transition-colors hover:text-ivoire"
              >
                Nous contacter
              </Link>

              <a
                href="https://maps.app.goo.gl/nJ54KJcjX5c4ETrYA"
                target="_blank"
                rel="noopener noreferrer"
                className="
                  flex items-start justify-center gap-2
                  transition-colors
                  hover:text-ivoire
                  sm:justify-start
                "
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-metal" />

                <span>
                  Route des Pêches
                  <br />
                  Togbin, Cotonou
                </span>
              </a>

              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram NUBI"
                className="
                  mt-1
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  transition-colors
                  hover:text-ivoire
                  sm:justify-start
                "
              >
                <Instagram className="h-4 w-4 text-metal" />

                Instagram
              </a>

            </div>
          </div>

        </div>

        {/* =====================================================
            RESERVATION CTA
        ===================================================== */}

        <div
          className="
            flex flex-col items-center gap-4 text-center
            border-b
            border-ivoire/[0.08]
            py-5
            md:flex-row
            md:items-center
            md:justify-between
          "
        >

          <div>

            <p
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.3em]
                text-metal
              "
            >
              Votre prochaine expérience
            </p>

            <h2
              className="
                mt-2
                max-w-2xl
                font-revolve
                text-3xl
                leading-[0.9]
                tracking-[-0.02em]
                text-ivoire
                md:text-4xl
              "
            >
              Une table.
              <br />

              <span className="text-ivoire/60">
                Une soirée.
              </span>

              <br />

              Un souvenir.
            </h2>

          </div>

          <Link
            href="/book"
            className="
              nubi-bouton
              group
              inline-flex
              w-fit
              items-center
              gap-4
              px-6 py-3.5
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.2em]
            "
          >
            Réserver une table

            <ArrowRight
              className="
                h-4 w-4
                transition-transform duration-300
                group-hover:translate-x-1
              "
            />
          </Link>

        </div>

        {/* =====================================================
            BOTTOM — la ligne de pied est à `ivoire/70`, le rôle des
            écritures de repos du chrome. À 30 % elle retombait à 2,16:1 pour
            des lettres de 9 px, loin sous le plancher de la maison (4,5) ; à
            60 % elle tenait sur la nuit (6,43) mais pas sur la terrasse, où
            l'ivoire de la portée est la nuit de mer #0d2530 — 4,31 sur la
            pierre. À 70 % elle rend 8,6 sur le jour ordinaire, 5,96 sur le
            dehors, et reste haute sur les nuits.
        ===================================================== */}

        <div
          className="
            flex flex-col items-center gap-3 text-center
            pt-4
            text-[9px]
            uppercase
            tracking-[0.15em]
            text-ivoire/70
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >

          <div className="flex items-center gap-3.5">
            {/* Le sceau ferme le pied à la taille d'un favicon. À 18 px,
                l'anneau ne se tracerait plus (0,4 px) : le « N » se pose
                seul, ce que la charte autorise explicitement. Il hérite de
                la couleur de la ligne — il ne se teint pas lui-même. */}
            <Monogramme anneau={false} className="h-[18px] w-[18px] shrink-0" />

            <span>
              © 2026 <span className="font-revolve">NUBI</span> Bar & Restaurant. Tous droits réservés.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">

            <Link
              href="/contact"
              className="transition-colors hover:text-ivoire"
            >
              Contact
            </Link>

            <Link
              href="/book"
              className="
                flex items-center gap-2
                text-or
                transition-colors
                hover:text-ivoire
              "
            >
              Réserver

              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

          </div>

        </div>

      </div>
    </footer>
  );
}
```

---

## 4 · `src/lib/nubi/chrome.ts`

```tsx
/* La portée que le chrome emprunte à la page.

   Le bandeau du haut, son déroulant, le tiroir mobile et le pied ne sont pas
   dans le `<main>` : ce sont des frères de lui, posés par le gabarit du
   groupe `(app)`. Rien de ce que la page déclare sur sa racine ne leur
   descend donc dessus par l'héritage, et le seul lien qui reste entre la
   couleur du lieu et l'écriture du chrome est cette table.

   Loi du 2026-10-20 : « sur les pages blanches ce soit blanc, et sur les
   pages noires ou avec les couleurs — comme ceux des espaces — tu utilises
   la couleur de la page ». Le chrome porte DONC les classes de portée de la
   page qu'il encadre, mot pour mot, et non une couleur inventée pour lui.

   La valeur de chaque ligne est celle du `<main>` de la page correspondante
   — `/terrasse` : `nubi-jour nubi-terrasse bg-blanc text-encre` ;
   `/restaurant` : `nubi-jour nubi-table …` ; `/club` : `nubi-club bg-noir
   text-ivoire`. Si une page change de surface, sa ligne change avec elle.
   Le contrôle se lit dans le DOM rendu : `tmp-check/portees.expr` compare
   `--nubi-or` et `--nubi-ivoire` du `<main>` à ceux du `header` et du
   `footer`, route par route. Une divergence n'est pas une nuance, c'est un
   chrome qui ment sur le lieu qu'il encadre.

   Deux pièges, mesurés avant d'écrire cette table :

   · le jeton `text-ivoire` figure dans la LISTE de nuit de `globals.css`
     (`[class~="text-ivoire"]`, à la suite du bloc de jour) : posé sur la
     racine d'un bandeau clair, il redéclare tout le scope sombre sur
     l'élément. C'est pourquoi les lignes de jour ci-dessus disent
     `text-encre`, et les lignes de nuit `text-ivoire` — jamais l'inverse.
   · `text-noir` (la racine de l'accueil) est lui aussi dans la liste de
     jour ; il n'est pas repris ici parce que le chrome n'a rien à peindre
     avec : `bg-blanc` suffit à lui donner les rôles clairs. */

/** Le jour de la marque : pierre blanche, écriture d'encre. */
const JOUR = "nubi-jour bg-blanc text-encre";

/** La nuit du site, sans portée de lieu. Aucune page secondaire ne la porte
    depuis la loi du 2026-10-21 (« tout en blanc, à part les pages des
    espaces ») ; elle reste la valeur d'un bandeau de photo ou d'un lecteur
    plein cadre, jamais celle d'une page. */
export const NUIT = "bg-noir text-ivoire";

/** Une ligne par page qui dit autre chose que le jour ordinaire. */
const PORTEES: Record<string, string> = {
  /* Les terrasses : le jour, et l'accent du dehors (l'or #8a6a1e, jamais le
     violet — loi du 2026-10-06 sur cette portée). */
  "/terrasse": "nubi-jour nubi-terrasse bg-blanc text-encre",
  /* La salle : le jour. Son bandeau et son pied ne portent PAS l'accent de la
     braise. Loi du 2026-10-21 : « la page resto gastro, je préfère que son
     header et son footer soit comme on le faisait avant » — le corps de la
     page garde `nubi-table` et son rouge, le chrome revient au jour de la
     marque. Le `nubi-table` n'est donc plus repris ici. */
  "/restaurant": JOUR,
  /* La boîte : la nuit du site, poussée vers le bleu de la piste, et le
     néon pour seule écriture d'accent. */
  "/club": "nubi-club bg-noir text-ivoire",
  /* L'agenda — le journal des rendez-vous — est le seul lieu de jour où le
     ciel reste la seconde température (`lumiere`, `dehors`, halo). La portée
     se lit ici parce que le bandeau survole des liens : il survole en bleu
     de mer, comme la page. */
  "/blog": "nubi-agenda nubi-jour bg-blanc text-encre",
  /* La fiche d'un rendez-vous est passée au jour avec le reste des pages
     secondaires (loi du 2026-10-21 : « tout en blanc, à part les pages des
     espaces ») — elle garde la température de l'agenda, mais sur la pierre. */
  "/events": "nubi-agenda nubi-jour bg-blanc text-encre",
};

/**
 * Les classes de portée que le bandeau et le pied doivent porter sur la page
 * courante. La correspondance se fait au segment de route, et non à l'égalité :
 * une rubrique porte la surface de son parent, sauf à le dire elle-même — d'où
 * la plus longue clé gagnante (`/carte/` sur `/carte`).
 */
export function porteeChrome(chemin: string): string {
  const cle = Object.keys(PORTEES)
    .filter(
      (route) => chemin === route || chemin.startsWith(route),
    )
    .sort((a, b) => b.length - a.length)[0];

  return PORTEES[cle] ?? JOUR;
}
```

---

## 5 · `src/app/(app)/components/nubi-ui.tsx`

```tsx
"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

/* =========================================================
   NUBI — PRIMITIVES DE MISE EN PAGE

   Ces blocs sont partagés par toutes les pages pour que le
   rythme visuel de la home se retrouve partout : grain, halos,
   titres display, CTA dorés, heroes pleine largeur.
========================================================= */

/* --- Grain de l'atmosphère, calé sur la home --- */

export function Grain() {
  return (
    <div
      aria-hidden="true"
      className="nubi-grain pointer-events-none fixed inset-0 z-[60] opacity-[0.025] mix-blend-screen"
    />
  );
}

/* --- Le sceau : la « version icône » de la charte (p. 9-10) ---

   L'anneau et les deux tracés du « N » sont relevés AU VECTORIEL dans le
   PDF (pages 9 et 10), puis rebasés dans un `viewBox 0 0 100 100` : le
   cercle y fait 46 de rayon, exactement les 51,94 pt / 103,89 pt de la
   page. Rien n'est redessiné à main levée, et le signe garde sa proportion
   à toute taille.

   Il n'a pas de couleur : `currentColor`. Le sceau prend donc la teinte de
   ce qui l'entoure — l'ivoire du header, l'encre d'un pied de page, le
   blanc d'une plaque — sans qu'une portée de plus soit écrite dans
   `globals.css`.

   Le filet de l'anneau fait 2 unités pour 92 de diamètre, soit 2,2 %. La
   charte pose un cheveu à 0,96 % (1 pt sur 104) : à 44 px, la taille du
   sceau mobile, ce cheveu tombe à 0,42 px et ne se trace plus. C'est la
   seule liberté prise sur le dessin, et elle ne change que l'épaisseur.
   Sous ~32 px, c'est l'anneau qu'on retire (`anneau={false}`) et le « N »
   se lit seul — la charte le prévoit : « peut être utilisé seul ».

   Les deux classes `nubi-sceau-*` sont là pour la cérémonie d'ouverture,
   qui les anime sous `.nubi-ouverture-sceau` ; ailleurs elles sont inertes. */

export function Monogramme({
  className = "",
  anneau = true,
}: {
  className?: string;
  anneau?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {anneau && (
        <circle
          className="nubi-sceau-anneau"
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      )}

      <g className="nubi-sceau-n" fill="currentColor">
        <path d="M66.93 78.96C66.93 78.96 63.62 79.3 63.46 79.31C58.64 79.6 54.02 76.94 51.54 72.85C50.24 70.71 49.2 68.4 48.43 65.91C47.09 61.45 46.39 56.89 46.33 52.23C46.25 49.54 46.09 46.63 45.86 43.5C45.63 40.37 45.23 37.51 44.66 34.91C44.09 32.22 43.18 29.85 41.94 27.79C40.69 25.73 38.87 23.95 36.47 22.43C36.41 22.37 36.33 22.32 36.21 22.26C36.21 22.23 36.2 22.22 36.17 22.22L36.17 72.38C36.17 74.3 35.48 75.94 34.11 77.31C32.74 78.69 31.1 79.37 29.18 79.37L29.18 28.61C29.18 26.35 29.97 24.44 31.56 22.9C33.15 21.36 35.1 20.6 37.41 20.63C37.96 20.63 38.31 20.64 38.48 20.67C39.91 20.84 41.27 21.27 42.56 21.96C44.87 23.22 46.66 24.94 47.92 27.12C49.18 29.31 50.16 31.66 50.88 34.18C51.59 36.69 52.04 39.27 52.23 41.92C52.41 44.56 52.5 47.23 52.5 49.91C52.5 52.35 52.58 54.75 52.72 57.12C52.86 59.49 53.21 61.82 53.75 64.11C54.41 66.85 55.53 69.43 57.12 71.85C57.83 72.93 58.63 73.93 59.51 74.84C61.23 76.61 62.61 77.49 63.18 77.83C63.49 78.01 63.69 78.11 63.74 78.13C65.48 78.97 66.93 78.96 66.93 78.96Z" />
        <path d="M68.76 22.69C67.39 21.31 65.75 20.63 63.83 20.63L63.83 72.38C63.83 76.24 66.96 79.37 70.82 79.37L70.82 27.61C70.82 25.7 70.13 24.06 68.76 22.69Z" />
      </g>
    </svg>
  );
}

/* --- Halo de lumière tamisée --- */

/* La nappe floue est du DÉCOR, et le décor du lieu se rend à l'argent (loi
   du 2026-10-06). Elle est donc lue en `var(--nubi-halo)` : posée en
   `style` inline, aucune utilitaire de surface ne l'atteindrait, mais un
   token, lui, descend de la portée du lieu — argent sur le site, bleu de
   mer sur l'agenda et le dehors, braise sur les tables, néon dans la boîte.
   Un lieu peut toujours dire son halo en `color` explicite ; sans lui, c'est
   la portée qui répond. */

export function Glow({
  color = "var(--nubi-halo)",
  className = "",
  opacity = "35",
  size = 500,
}: {
  color?: string;
  className?: string;
  opacity?: string;
  size?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full blur-[150px] ${className}`}
      style={{
        width: size,
        height: size,
        background: color,
        opacity: Number(opacity) / 100,
      }}
    />
  );
}

/* --- Surtitre : filet + capitales espacées --- */

/* --- La marque ---

   Le nom du lieu se lit dans sa police, même posé dans une étiquette ou
   une phrase d'interface : `NUBI` en Revolve, le reste en Poppins. Le
   geste est pris ici, une fois, aux exutoires de texte des primitives --
   les pages n'ont pas à ledger un span, et aucune occurrence ne peut
   être oubliée. Une chaîne qui ne porte pas le nom ressort intacte. */
export function enMarque(texte: ReactNode): ReactNode {
  if (typeof texte !== "string" || !texte.includes("NUBI")) {
    return texte;
  }

  return texte
    .split(/(NUBI)/g)
    .map((partie, index) =>
      partie === "NUBI" ? (
        <span key={index} className="font-revolve">
          NUBI
        </span>
      ) : (
        partie
      )
    );
}

export function Eyebrow({
  children,
  tone = "or",
  rule = false,
  className = "",
}: {
  children: ReactNode;
  tone?: "or" | "lumiere" | "rouge" | "ivoire";
  rule?: boolean;
  className?: string;
}) {
  /* La clé `or` reste le nom historique de l'appel du lieu, mais un
     surtitre n'est pas un appel : c'est une étiquette. Elle prend donc le
     MÉTAL (loi du 2026-10-06 — « le décor de toutes les pages devient de
     l'argent et des nuances d'argent »). `--nubi-metal` rend l'argent
     profond sur le jour (6,7 sur le blanc de la marque) et l'argent clair
     sur l'encre (14,7), et un lieu peut le reprendre : la boîte le rend à
     son néon, parce que chez elle le métal EST la griffe. Le titre, lui,
     garde sa couleur pleine — c'est `accents`, dans les primitives. */
  const tones = {
    or: "text-metal",
    lumiere: "text-lumiere",
    rouge: "text-rouge",
    ivoire: "text-ivoire/60",
  };

  const rules = {
    or: "bg-metal",
    lumiere: "bg-lumiere",
    rouge: "bg-rouge",
    ivoire: "bg-ivoire/40",
  };

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {rule && <span className={`h-px w-14 ${rules[tone]}`} />}

      <span
        className={`text-[10px] font-medium uppercase tracking-[0.32em] ${tones[tone]}`}
      >
        {enMarque(children)}
      </span>
    </div>
  );
}

/* --- Titre display (police signature) --- */

export function Display({
  children,
  className = "",
  as: Tag = "h2",
}: {
  children: ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <Tag
      className={`font-revolve leading-[0.86] tracking-[-0.02em] text-ivoire ${className}`}
    >
      {children}
    </Tag>
  );
}

/* --- Bouton de réservation / CTA --- */

export function Cta({
  children,
  href,
  variant = "solid",
  size = "md",
  tone = "or",
  className = "",
}: {
  children: ReactNode;
  href: string;
  variant?: "solid" | "outline" | "ghost" | "pleine";
  size?: "md" | "lg";
  /* La teinte de la plaque. Par défaut `or` : le bouton prend l'accent de la
     page où il est posé — le violet de la boîte, le bleu de la terrasse,
     l'or du sunset — sans que la page ait à le nommer. `table` et `dehors`
     forcent l'accent d'un univers (la gastronomie, les terrasses) là où le
     bouton parle d'un lieu précis ; `neutre` donne la glace d'ivoire, sans
     teinte, pour les back-offices et les rangées. */
  tone?: "or" | "table" | "dehors" | "neutre";
  className?: string;
}) {
  /* Trois densités de la même glace, écrites dans `globals.css` : la pleine
     plaque pour le geste principal, la glace frugale pour le secondaire, le
     bouton nu pour les listes. Plus aucun `bg-*` ni `text-*` ici — la couleur
     est dans la plaque, l'écriture reste l'encre de la page. */
  const densites = {
    solid: "",
    outline: "nubi-bouton-fruste",
    ghost: "nubi-bouton-nue",
    /* La pleine couleur posée au repos : c'est exactement l'état que le
       survol accorde aux trois autres, tenu d'emblée. Un fronton qui pose
       deux portes peut donc les distinguer sans inventer une quatrième
       matière — la principale est pleine, la seconde reste en glace. */
    pleine: "nubi-bouton-pleine",
  };

  const teintes = {
    or: "",
    table: "nubi-bouton-table",
    dehors: "nubi-bouton-dehors",
    neutre: "nubi-bouton-neutre",
  };

  /* Deux pas seulement. `md` est le bouton de partout ; `lg` est réservé aux
     fronts où le bouton doit tenir contre un titre monumentale — et il prend
     pour cela toute la place qu'on lui donne : `w-full` sur la colonne du
     hero, 64 px de haut pour que la porte se voie de loin. */
  const sizes = {
    md: "gap-4 px-7 py-4 text-[10px]",
    lg: "h-16 w-full gap-5 px-10 text-[13px]",
  };

  return (
    <Link
      href={href}
      className={`nubi-bouton ${densites[variant]} ${teintes[tone]} group inline-flex items-center justify-center font-medium uppercase tracking-[0.25em] ${sizes[size]} ${className}`}
    >
      {children}

      <ArrowUpRight
        size={size === "lg" ? 18 : 15}
        className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
      />
    </Link>
  );
}

/* --- Lien suivez-moi souligné --- */

export function UnderlineLink({
  children,
  href,
  tone = "or",
  newTab = false,
  className = "",
}: {
  children: ReactNode;
  href: string;
  tone?: "or" | "rouge";
  /* Un lien qui garde l'onglet actuel permet de revenir en arrière avec le
     bouton du navigateur ; c'est le comportement par défaut, et celui de la
     carte complète. `newTab` n'est là que pour les sorties qui doivent
     laisser la page en place (réservation externe, document). */
  newTab?: boolean;
  className?: string;
}) {
  const tones = {
    or: "hover:border-or hover:text-or",
    rouge: "hover:border-rouge hover:text-rouge",
  };

  return (
    <Link
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-flex w-fit items-center gap-4 border-b border-ivoire/20 pb-3 text-[10px] font-medium uppercase tracking-[0.25em] text-ivoire transition-colors duration-500 ${tones[tone]} ${className}`}
    >
      {children}
      {/* La flèche dit où l'on va : oblique quand l'onglet se dédouble,
          droite quand la page prend la place de la session en cours. */}
      <span aria-hidden="true">{newTab ? "↗" : "→"}</span>
    </Link>
  );
}

/* --- Hero pleine largeur commun à toutes les pages --- */

export function PageHero({
  image,
  alt,
  eyebrow,
  title,
  accent,
  lead,
  cta,
  ctaHref,
  tone = "or",
  footer,
}: {
  image: string;
  /* LOI DU 2026-10-18 : le hero d'une page NUBI n'est pas du décor. C'est la
     seule image qui dit de quel lieu on parle — la façade, les terrasses, la
     salle, un plat. Il était écrit `alt="" aria-hidden="true"`, donc un
     lecteur d'écran traversait dix pages sans jamais rencontrer leur photo.
     La prop est OBLIGATOIRE : `tsc` refuse désormais un hero sans phrase. */
  alt: string;
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  cta?: string;
  ctaHref?: string;
  tone?: "or" | "rouge" | "lumiere";
  footer?: ReactNode;
}) {
  /* LOI DU 2026-10-22 — UN TITRE NE SE PEINT PAS DE DEUX COULEURS. La clé
     `or` reste l'appel historique, mais sur une surface de nuit son accent de
     SECONDE LIGNE est repris par `--nubi-lumiere` (voir la règle hors couche
     dans `globals.css`) : le violet de la marque est la couleur de ce qu'on
     pousse, pas de ce qu'on lit à côté d'un mot blanc. Le jour garde son bleu,
     la boîte son néon, le dehors son or — chacun le dit par sa portée. */
  const accents = {
    or: "text-or nubi-accent-titre",
    rouge: "text-rouge",
    lumiere: "text-lumiere",
  };

  return (
    <section className="relative min-h-[92vh] overflow-hidden bg-noir">
      <img
        src={image}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* LOI DU 2026-10-17 : le voile PLAT `bg-noir/60` était déjà retiré.

      LOI DU 2026-10-21 (« eviter l'assombrissement de l'image principal »,
      redit pour la carte et pour le blog) : les DEUX nappes qui restaient
      tombent à leur tour. Elles couvraient tout le cadre, chacune, et se
      multipliaient : à droite `from-noir/… to-noir/20` rendait 80 % de la
      lumière, mais posée dessus `from-noir via-noir/15 to-noir/25` n'en
      laissait passer que 75 % — soit 60 % au total, et jusqu'à 15 % dans le
      tiers du haut où l'écriture ne descend jamais. La photo était donc grise
      PARTOUT, y compris là où rien ne se lit. Une nappe qui protège un texte
      ne doit tenir QUE ce texte.

      Il reste DONC UNE bande, calée en bas, à la hauteur du bloc d'écriture
      (58 % du cadre mesuré sur le `max-w-5xl` + son pied de page), et les
      écritures portent `.nubi-inscription` : l'ombre locale de 1 px + 10 px
      à 45 % fait le reste du travail sans toucher aux 42 % du haut. Le cadre
      du lieu se voit donc à sa valeur vraie sur plus de la moitié de sa
      surface. */}
      <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-noir/85 via-noir/35 to-transparent" />

      {/* Le halo du hero est retiré, et c'est à lire comme une loi : posé
          APRÈS l'image, ce cercle de 500 px en `var(--nubi-halo)` à 22 %
          (argent-profond-clair rgb(223,231,238) sur le site, ciel
          rgb(70,188,228) sur la terrasse) se peignait PAR-DESSUS la photo.
          Vérifié dans l'ordre de rendu réel (`elementsFromPoint`, calques
          `pointer-events:none` rendus atteignables le temps de la mesure) :
          il couvrait le cadre entier des dix heroes de la maison. Un flou de
          150 px à 22 % d'un argent quasi blanc relève les noirs de la scène
          vers L 0,23 là où ils étaient à 0,05 — soit exactement l'« effet de
          blur blanc » signalé le 2026-10-17. Le halo reste du décor là où le
          décor est un fond : `ReserveBanner`, les sections pleines. Sur une
          photo, il n'a plus d'emploi — la photo EST le décor. */}

      <div className="nubi-shell relative z-10 flex min-h-[92vh] flex-col justify-end pb-16 pt-36 md:pb-20">
        <div className="nubi-inscription max-w-5xl">
          <Eyebrow tone={tone} className="mb-8">
            {eyebrow}
          </Eyebrow>

          {/* LOI DU 2026-10-22 : « les titres sur les pages secondaires, réduis
              la taille ». Le titre de hero était à 11 `vw` sans plafond utile :
              158,4 px mesurés à 1440 sur les six pages secondaires, soit deux
              lignes de 130 px qui mangeaient 29 % du cadre de 92 `vh` — la
              photo du lieu n'avait plus que le tiers du haut pour elle.
              Il descend à 7,2 `vw` plafonné à 7 `rem` : 103,7 px à 1440
              (−35 %), 112 px au plafond dès 1556 px, 51,2 px à 390 (l'ancien
              plancher de 57,6 tenait le mobile, lui ne bouge que de 11 %).
              L'échelle des secondaires devient 104 › 74 › 66 (hero › bandeau
              de fin › titre de section) ; elle était 158 › 109 › 88. */}
          <h1 className="font-revolve text-[clamp(3.2rem,7.2vw,7rem)] leading-[0.86] tracking-[-0.03em] text-ivoire">
            {title}
            {accent && (
              <>
                <br />
                <span className={accents[tone]}>{accent}</span>
              </>
            )}
          </h1>

          {(lead || cta) && (
            <div className="mt-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              {/* Et le sous-titre monte : même loi, sens inverse. À 14/28 il
                  faisait la moitié du corps d'un titre de 158 px et se lisait
                  comme une note de bas de page ; à 16/32 sur une colonne de
                  512 px, il tient son rôle de phrase d'accueil. */}
              {lead && (
                <p className="max-w-lg text-base leading-8 text-ivoire/60">
                  {enMarque(lead)}
                </p>
              )}

              {cta && ctaHref && <Cta href={ctaHref}>{cta}</Cta>}
            </div>
          )}
        </div>

        {footer && (
          <div className="mt-16 flex items-end justify-between border-t border-ivoire/10 pt-5 text-[9px] uppercase tracking-[0.25em] text-ivoire/60">
            {enMarque(footer)}
          </div>
        )}
      </div>
    </section>
  );
}

/* --- Le nom quand il est mis en lumière --- */

/* LOI DU 2026-10-21 : « quand le NUBI est mis en lumière, je préfère que tu
   utilises le logo ». Le nom de la maison ne s'écrit plus quand il tient l'
   accent lumineux d'un titre : il se montre, dessiné, la même image que le
   fronton de l'accueil.

   Deux mesures rather que du goût :
   — `h-[0.62em]` : l'échelle suit la FONTE du titre qu'elle couronne, et non
     un `vw` — à 11 `vw` de titre le mot faisait 158 px de corps, l'encre du
     logo à 0,62 `em` en fait 98, entre la capitale et l'ascendante ;
   — `brightness-0 invert` : le fichier est bronze, et la maison a banni l'or.
     Le filtre est celui de la charte (`--nubi-marque`), en sens inverse : sur
     la photo du hero, la marque se lit blanche comme le reste de l'écriture. */
export function LogoDeMarque({ className = "" }: { className?: string }) {
  return (
    <img
      src="/logo.png"
      alt="NUBI"
      className={`
        inline-block h-[0.62em] w-auto shrink-0
        align-middle
        brightness-0 invert
        ${className}
      `}
    />
  );
}

/* --- En-tête de section --- */

export function SectionHeading({
  eyebrow,
  title,
  accent,
  lead,
  tone = "or",
  align = "left",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  tone?: "or" | "rouge" | "lumiere";
  align?: "left" | "center";
  className?: string;
}) {
  const accents = { or: "text-or", rouge: "text-rouge", lumiere: "text-lumiere" };

  return (
    <div
      className={
        align === "center"
          ? `text-center ${className}`
          : `${className}`
      }
    >
      {eyebrow && (
        <Eyebrow
          tone={tone}
          className={align === "center" ? "justify-center" : ""}
        >
          {eyebrow}
        </Eyebrow>
      )}

      <Display
        className={`mt-6 text-[clamp(2.1rem,4.6vw,4.1rem)] ${
          accent ? accents[tone] : ""
        }`}
      >
        {title}
        {accent && (
          <>
            <br />
            <span className={accents[tone]}>{accent}</span>
          </>
        )}
      </Display>

      {lead && (
        <p
          /* `/60` et non `/50` : sur le jour l'ivoire est l'encre, et à 50 %
             elle ne tenait que 3,63:1 sur le blanc de la marque — sous le
             plancher de la maison. À 60 % elle y monte à 5,18:1, et sur la
             nuit elle reste dans sa marge (6,4:1 au lieu de 4,9).

             LOI DU 2026-10-22 : le titre rogne (88 → 66 px à 1440), le propos
             monte (14/28 → 16/32). Même pas que dans `PageHero`. */
          className={`mt-7 text-base leading-8 text-ivoire/60 ${
            align === "center" ? "mx-auto max-w-xl" : "max-w-lg"
          }`}
        >
          {enMarque(lead)}
        </p>
      )}
    </div>
  );
}

/* --- Bandeau final : la sortie de page ---

   Il s'appelait « bandeau de réservation » et disait `Réserver` sur les
   treize pages — le mot revenait six fois par page (deux dans le chrome du
   haut, deux dans le pied, un dans le hero, ici). La réservation EST déjà
   dans le header et dans le pied, sur toute l'application : la sortie d'une
   page n'a donc plus à la répéter, elle ouvre la porte qui tient au sujet de
   la page. D'où `cta` et `ctaHref`, laissés à leur valeur d'origine par
   défaut pour que les pages non encore remaniées ne bougent pas. */

export function ReserveBanner({
  eyebrow = "NUBI · Cotonou",
  title = "Prenez",
  accent = "place.",
  lead,
  tone = "or",
  cta = "Réserver",
  ctaHref = "/book",
  surface = "jour",
}: {
  eyebrow?: string;
  title?: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  tone?: "or" | "rouge";
  cta?: ReactNode;
  ctaHref?: string;
  surface?: "jour" | "nuit";
}) {
  /* Même loi que dans `PageHero` : la seconde ligne du titre prend la valeur
     de la surface. Le marqueur ne se pose que sur la bande de NUIT — la liste
     d'ancêtres sombres est impossible ici, la racine de l'application est
     `bg-noir` et elle colorerait les onze bandeaux de jour, dont l'accent est
     le bleu d'écriture validé. La boîte, seule page à passer `surface="nuit"`,
     reprend son néon par la portée `.nubi-club`. */
  const nuit = surface === "nuit";
  const accents = {
    or: nuit ? "text-or nubi-accent-titre" : "text-or",
    rouge: "text-rouge",
  };

  /* LOI DU 2026-10-21 — LE BANDEAU DU BAS EST EN JOUR. « Les sections du bas
     sur presque toutes les pages sont noires, je les veux en blanches » : les
     onze pages portent ce bandeau, il est donc corrigé une fois ici plutôt que
     onze fois là-bas. La portée `nubi-jour` est posée sur la bande elle-même,
     et non sur chaque écriture : l'ivoire y retombe à l'encre, le filet
     `ivoire/10` à un filet d'encre, et l'accent `or` au bleu d'écriture — la
     maison ne choisit pas la couleur du texte, elle choisit la surface.
     Le `Glow` part avec le fond sombre : un bouquet flouté de 560 px n'a
 jamais été qu'une teinte peinte sur une surface, et sur le blanc il ne dit
     plus rien. Les mesures verticales sont réduites d'un cran (112 / 160 px
     au lieu de 160 / 224) avec le pied de page compacte.

     LE « PRESQUE » DE LA LOI, DIT PAR `surface` (second ordre, le même jour) :
     « sur la page Boite je veux que le final cta soit comme avant ». La
     boîte de nuit est une page de nuit jusqu'au bout (`<main class="nubi-club
     bg-noir">`), et sa sortie blanche y faisait une couture blanche en bas
     d'une descente sombre. Le bandeau reprend donc sa surface d'avant —
     `bg-noir-profond`, son halo de 560 px et ses 112 / 160 px — sur place,
     par une valeur de prop, sans que les dix autres pages bougent. Une
     surface ne se redit pas page par page : elle se demande. */

  return (
    <section
      className={`
        relative overflow-hidden border-t border-ivoire/10
        ${
          nuit
            ? "bg-noir-profond px-6 py-28 md:px-10 md:py-40"
            : "nubi-jour bg-blanc px-6 py-16 text-noir md:px-10 md:py-24"
        }
      `}
    >
      {nuit && (
        <Glow
          opacity="20"
          className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          size={560}
        />
      )}

      <div className="relative mx-auto max-w-[1000px] text-center">
        <Eyebrow tone={tone} className="justify-center">
          {eyebrow}
        </Eyebrow>

        {/* 74 px à 1440 : la bande de fin reste AU-DESSOUS du titre de hero
            (104) et AU-DESSUS du titre de section (66). À 108,8 elle criait
            plus fort que la page qu'elle fermait. */}
        <Display className="mt-7 text-[clamp(2.3rem,5.1vw,4.6rem)]">
          {title}
          <br />
          <span className={accents[tone]}>{accent}</span>
        </Display>

        {lead && (
          <p className="mx-auto mt-8 max-w-xl text-base leading-8 text-ivoire/60">
            {enMarque(lead)}
          </p>
        )}

        <Cta href={ctaHref} className="mt-10">
          {cta}
        </Cta>
      </div>
    </section>
  );
}
```
