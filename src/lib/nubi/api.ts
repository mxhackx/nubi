import type { MenuItem, MenuSection } from "./menu";

/* Passerelle api */

export type SpaceType = "TERRASSE" | "RESTAURANT" | "BOITE";

export type ApiMedia = {
  id: string;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
} | null;

type ApiSpace = {
  id: string;
  slug: string;
  name: string;
  type: SpaceType;
  description: string | null;
  shortDescription: string | null;
  location: string | null;
  capacity: number | null;

  depositAmount: number;
  position: number;
  image: ApiMedia;
};

type ApiMenuItem = {
  id: string;
  slug: string;
  name: string;
  description: string;
  details: string | null;
  ingredients: string[];
  preparation: string | null;
  note: string | null;
  family: string | null;
  price: number | null;
  currency: string;
  position: number;
  isAvailable: boolean;
  image: ApiMedia;
};

type ApiMenuSection = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  number: string | null;
  intro: string | null;
  position: number;
  space: ApiSpace | null;
  image: ApiMedia;
  items: ApiMenuItem[];
};

export class ApiError extends Error {}

function errorMessage(payload: unknown, path: string, status: number) {
  const message = (payload as { message?: string; error?: string } | null)
    ?.message;

  const detail =
    message ??
    (payload as { error?: string } | null)?.error;

  return detail ?? `Réponse ${status} sur ${path}`;
}

async function apiRequest(
  path: string,
  method = "GET",
  body?: unknown
): Promise<{ status: number; payload: unknown }> {
  const response = await fetch(path, {
    method,
    headers:
      body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);

  return { status: response.status, payload };
}

async function apiSend<T>(path: string, method?: string, body?: unknown): Promise<T> {
  const { status, payload } = await apiRequest(path, method, body);

  if (status < 200 || status > 299) {
    throw new ApiError(errorMessage(payload, path, status));
  }

  return payload as T;
}

export async function apiGet<T>(path: string): Promise<T> {
  return apiSend<T>(path);
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  return apiSend<T>(path, "POST", body);
}

/* --- Carte --- */

function toMenuSections(
  sections: ApiMenuSection[],
  { includeUnavailable = false }: { includeUnavailable?: boolean } = {}
): MenuSection[] {
  return [...sections]
    .sort((left, right) => left.position - right.position)
    .map((section) => ({
      slug: section.slug,
      title: section.title,
      subtitle: section.subtitle ?? "",
      number: section.number ?? String(section.position).padStart(2, "0"),
      intro: section.intro ?? "",
      image: section.image?.url ?? "",
      items: section.items
        .filter((item) => includeUnavailable || item.isAvailable)
        .sort((left, right) => left.position - right.position)
        .map<MenuItem>((item) => ({
          slug: item.slug,
          name: item.name,
          description: item.description,
          details: item.details ?? undefined,
          price: item.price ?? undefined,
          currency: item.currency,
          image: item.image?.url ?? "",
          sectionSlug: section.slug,
          category: section.number ?? String(section.position).padStart(2, "0"),
          ingredients: item.ingredients ?? [],
          preparation: item.preparation ?? undefined,
          note: item.note ?? undefined,
          categoryLabel: item.family || section.subtitle || section.title,
        })),
    }));
}

export async function fetchMenu(space?: SpaceType) {
  const payload = await apiGet<{ menu: ApiMenuSection[] }>(
    space ? `/api/menu?space=${space}` : "/api/menu"
  );

  return toMenuSections(payload.menu);
}

/* --- Rendez-vous / à la une --- */

export type ApiNews = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  category: string | null;
  featured: boolean;
  eventStartAt: string | null;
  eventEndAt: string | null;

  registrationCapacity: number | null;
  registeredGuests?: number;
  publishedAt: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  image: ApiMedia;
  space: ApiSpace | null;
};

export async function fetchNews(space?: SpaceType) {
  const query = space ? `?space=${space}` : "";
  const payload = await apiGet<{ news: ApiNews[] }>(`/api/news${query}`);

  return payload.news;
}

export async function fetchNewsBySlug(slug: string) {
  const payload = await apiGet<{ news: ApiNews }>(`/api/news/${slug}`);

  return payload.news;
}

/* --- Avis clients --- */

export type ApiReview = {
  id: string;
  name: string;
  rating: number | null;
  title: string | null;
  content: string;
  publishedAt: string | null;
  image: ApiMedia;
  space: ApiSpace | null;
};

export async function fetchReviews(space?: SpaceType) {
  const query = new URLSearchParams({ status: "PUBLISHED" });

  if (space) {
    query.set("space", space);
  }

  const payload = await apiGet<{ reviews: ApiReview[] }>(
    `/api/reviews?${query.toString()}`
  );

  return payload.reviews;
}

type ApiGalleryImage = {
  id: string;
  position: number;
  alt: string | null;
  caption: string | null;
  media: ApiMedia;
};

export type ApiGalleryAlbum = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  position: number;
  coverImage: ApiMedia;
  space: ApiSpace | null;
  images: ApiGalleryImage[];
};

export async function fetchGallery(space?: SpaceType) {
  const payload = await apiGet<{ albums: ApiGalleryAlbum[] }>(
    space ? `/api/gallery/albums?space=${space}` : "/api/gallery/albums"
  );

  return payload.albums;
}

/* --- Réservations --- */

export type ReservationStatusValue =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "NO_SHOW";

export type PaymentStatusValue = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export type ApiReservation = {
  id: string;
  reference: string;

  date: string;
  time: string;
  space: SpaceType;
  spaceId: string | null;
  guests: number;
  name: string;
  email: string;
  telephone: string;
  occasion: string | null;
  notes: string | null;
  depositAmount: number;
  currency: string;
  paymentStatus: PaymentStatusValue;
  status: ReservationStatusValue;
  createdAt: string;
  updatedAt: string;
  spaceRelation: {
    id: string;
    name: string;
    slug: string;
    type: SpaceType;
  } | null;
};

type ReservationInput = {
  /* ISO (YYYY-MM-DD accepté par l'API). */
  date: string;
  /* "HH:MM" */
  time: string;
  space: SpaceType;
  guests: number;
  name: string;

  email?: string;

  telephone: string;
  occasion?: string | null;
  notes?: string | null;
};

export async function createReservation(
  input: ReservationInput
): Promise<ApiReservation> {
  const payload = await apiPost<{
    message: string;
    reservation: ApiReservation;
  }>("/api/reservations", input);

  return payload.reservation;
}

/* --- Contact --- */

export async function sendContactMessage(input: {
  name: string;
  email: string;
  /* Ici le champ API est `phone`. */
  phone: string;
  message: string;
}): Promise<{ message: string; contact: { id: string } }> {
  return apiPost("/api/contact", input);
}

/* --- Inscriptions aux événements --- */

export async function registerForEvent(
  slug: string,
  input: {
    name: string;
    phone: string;
    email?: string;
    guests: number;
    message?: string;
  }
): Promise<{ message: string; contact: { id: string } }> {
  return apiPost(`/api/events/${encodeURIComponent(slug)}/register`, input);
}

/* --- Avis --- */

export async function sendReviewMessage(input: {
  name: string;
  rating: number;
  content: string;
  title?: string | null;
  spaceId?: string | null;
}): Promise<{ message: string; review: { id: string } }> {
  return apiPost("/api/reviews", input);
}

/* --- Format d'affichage --- */

export function toReservationDateKey(iso: string): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return iso.slice(0, 10);
  }

  return date.toISOString().slice(0, 10);
}

export const SPACE_LABELS: Record<SpaceType, string> = {
  TERRASSE: "Terrasse",
  RESTAURANT: "Restaurant",
  BOITE: "Boîte de nuit",
};
