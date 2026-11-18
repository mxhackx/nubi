import { CONTACT } from "@/lib/nubi/brand";
import { NIGHT_GALLERY, TERRACE_GALLERY } from "@/lib/nubi/images";
import type { ApiNews, SpaceType } from "@/lib/nubi/api";

/* Un rendez-vous, mis en forme ici, rendu là */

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

const PORTE_DU_LIEU: Record<SpaceType, string> = {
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

  duration: string;
  location: string;
  spaceName: string;
  spaceHref: string;
  spaceType: SpaceType | null;
  spaceDescription: string;
  heroImage: string;
  sideImageLeft: string;
  sideImageRight: string;

  sideImageSpace: string;
  description: string[];
};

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

function hoursOf(news: ApiNews) {
  const startsAt = news.eventStartAt ? new Date(news.eventStartAt) : null;
  const endsAt = news.eventEndAt ? new Date(news.eventEndAt) : null;

  if (!startsAt) return "";

  return endsAt
    ? `${timeFormat.format(startsAt)} — ${timeFormat.format(endsAt)}`
    : timeFormat.format(startsAt);
}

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
