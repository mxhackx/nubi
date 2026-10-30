import { CONTACT } from "@/lib/nubi/brand";
import { NIGHT_GALLERY, TERRACE_GALLERY } from "@/lib/nubi/images";
import type { ApiNews, SpaceType } from "@/lib/nubi/api";

/* =========================================================
   UN RENDEZ-VOUS, MIS EN FORME ICI, RENDU LÀ

   ORDRE DU 2026-10-30 — « pour l'inscription je préfère une page distincte
   d'inscription, et essaie de donner un peu plus de corps aux pages des
   événements ». La fiche d'un rendez-vous et sa page d'inscription lisent
   désormais le même détail : la date longue, l'heure, la durée, le lieu, les
   paragraphes. Écrire ces formats deux fois, c'est deux pages qui peuvent se
   contredire sur l'heure d'une même soirée.

   CE QUI VIENT DE LA BASE, ET RIEN D'AUTRE : le lieu se nomme par la colonne
   `Space.name`, se décrit par `Space.description` (puis son raccourci),
   s'adresse par `Space.location`. Une colonne vide ne se remplit pas d'une
   phrase inventée ici — la bande se retire plutôt que de mentir.

   Ce fichier ne rend que des chaînes : les écritures et les surfaces restent
   dans les pages, qui portent leur portée (`nubi-agenda`, `nubi-jour`).
========================================================= */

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

const yearFormat = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  year: "numeric",
});

const timeFormat = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/* La porte du lieu : une ligne par espace de la base, et les trois routes que
   le chrome connaît déjà (`chrome.ts`). Le nom, lui, se lit sur la ligne
   `Space` — c'est la console qui le porte, pas le markup. */
export const PORTE_DU_LIEU: Record<SpaceType, string> = {
  TERRASSE: "/terrasse",
  RESTAURANT: "/restaurant",
  BOITE: "/club",
};

export type EventDetail = {
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  date: string;
  day: string;
  month: string;
  year: string;
  time: string;
  /* « 7 h », « 1 h 30 » — ce que la soirée dure, quand ses deux heures sont
     posées en base. Vide sinon, jamais une durée devinée. */
  duration: string;
  location: string;
  spaceName: string;
  spaceHref: string;
  spaceType: SpaceType | null;
  spaceDescription: string;
  heroImage: string;
  sideImageLeft: string;
  sideImageRight: string;
  /* Le troisième cadre du lieu : la bande « Le lieu » ne peut pas rendre une
     photographie déjà montrée plus haut sur la même page. */
  sideImageSpace: string;
  description: string[];
};

/* Les visuels latéraux viennent des galeries du lieu : la base ne porte qu'une
   image par actualité (l'image éditoriale), le reste se puise dans l'album de
   l'espace. Le décalage se tire du slug pour que deux rendez-vous du même lieu
   ne rendent pas les mêmes cadres. */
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

/* « 18:00 — 23:00 », ou la seule heure de début quand la fin manque ; vide
   quand la soirée n'a aucune heure posée en base. */
function hoursOf(news: ApiNews) {
  const startsAt = news.eventStartAt ? new Date(news.eventStartAt) : null;
  const endsAt = news.eventEndAt ? new Date(news.eventEndAt) : null;

  if (!startsAt) return "";

  return endsAt
    ? `${timeFormat.format(startsAt)} — ${timeFormat.format(endsAt)}`
    : timeFormat.format(startsAt);
}

/* La durée se compte en minutes, et une nuit qui passe minuit se relève d'un
   jour : « 20:00 — 03:00 » tient sept heures, pas moins seize. */
function durationOf(news: ApiNews) {
  const startsAt = news.eventStartAt ? new Date(news.eventStartAt) : null;
  const endsAt = news.eventEndAt ? new Date(news.eventEndAt) : null;

  if (!startsAt || !endsAt) return "";

  const minutes = (endsAt.getTime() - startsAt.getTime()) / 60000;

  if (!Number.isFinite(minutes) || minutes <= 0) return "";

  const hours = Math.floor(minutes / 60);
  const reste = Math.round(minutes - hours * 60);

  return reste === 0 ? `${hours} h` : `${hours} h ${reste}`;
}

export function toEventDetail(news: ApiNews): EventDetail {
  const datedAt = news.eventStartAt ?? news.publishedAt;
  const date = datedAt ? new Date(datedAt) : null;

  const gallery = sideGalleryFor(news);
  const offset = slugOffset(news.slug) % gallery.length;

  const space = news.space ?? null;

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
    year: date ? yearFormat.format(date) : "",
    time: hoursOf(news),
    duration: durationOf(news),
    /* L'adresse reste celle de la marque (`brand.ts`), en une seule écriture
       sur les onze routes : la colonne `Space.location` porte une variante
       plus courte, et deux adresses d'un même lieu se discutent, elles ne se
       superposent pas. */
    location: CONTACT.address.full,
    spaceName: space?.name ?? "",
    spaceHref: space ? PORTE_DU_LIEU[space.type] : "",
    spaceType: space?.type ?? null,
    spaceDescription:
      space?.description?.trim() || space?.shortDescription?.trim() || "",
    heroImage: news.image?.url ?? gallery[(offset + 4) % gallery.length],
    sideImageLeft: gallery[offset],
    sideImageRight: gallery[(offset + 2) % gallery.length],
    sideImageSpace: gallery[(offset + 5) % gallery.length],
    description: news.content
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
  };
}
