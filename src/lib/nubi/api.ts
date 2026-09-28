import type { MenuItem, MenuSection } from "./menu";

/* =========================================================
   PASSERELLE API

   Le front reste client : les pages lisent et écrivent via les
   routes /api, jamais directement dans Prisma. Ce module centralise
   l'appel, la gestion d'erreur et le passage du format base de
   données au format d'affichage utilisé par les pages.
========================================================= */

export type SpaceType = "TERRASSE" | "RESTAURANT" | "BOITE";

export type ApiMedia = {
  id: string;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
} | null;

export type ApiSpace = {
  id: string;
  slug: string;
  name: string;
  type: SpaceType;
  description: string | null;
  shortDescription: string | null;
  location: string | null;
  capacity: number | null;
  position: number;
  image: ApiMedia;
};

export type ApiMenuItem = {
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

export type ApiMenuSection = {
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

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status = 0
  ) {
    super(message);
  }
}

function errorMessage(payload: unknown, path: string, status: number) {
  const message = (payload as { message?: string } | null)?.message;

  return message ?? `Réponse ${status} sur ${path}`;
}

/* Appel générique : la requête est same-origin, donc le cookie de
   session part tout seul. Le code HTTP est renvoyé tel quel : les
   lectures « autorisées » doivent distinguer 401 (simple visiteur)
   d'une vraie panne serveur. */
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
    throw new ApiError(errorMessage(payload, path, status), status);
  }

  return payload as T;
}

export async function apiGet<T>(path: string): Promise<T> {
  return apiSend<T>(path);
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  return apiSend<T>(path, "POST", body);
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return apiSend<T>(path, "PATCH", body);
}

/* Lecture tolérante au 401 : renvoie null quand le visiteur n'est pas
   connecté, lève ApiError pour toute autre réponse erronée. */
async function apiGetIfAuthorized<T>(path: string): Promise<T | null> {
  const { status, payload } = await apiRequest(path);

  if (status === 401) {
    return null;
  }

  if (status < 200 || status > 299) {
    throw new ApiError(errorMessage(payload, path, status), status);
  }

  return payload as T;
}

/* --- Carte --- */

export function toMenuSections(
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
      spaceSlug: section.space?.slug ?? section.slug,
      spaceLabel: section.space?.name ?? section.title,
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
  publishedAt: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  image: ApiMedia;
  space: ApiSpace | null;
};

export async function fetchNews() {
  const payload = await apiGet<{ news: ApiNews[] }>("/api/news");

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

/* Sans `status`, /api/reviews renvoie aussi les avis en attente :
   le front public doit toujours le réclamer explicitement. */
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

/* --- Espaces et galeries --- */

export async function fetchSpaces() {
  const payload = await apiGet<{ spaces: ApiSpace[] }>("/api/spaces");

  return payload.spaces;
}

export type ApiGalleryImage = {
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

/* =========================================================
   ÉCRITURE — réservation, contact, compte
   Le front ne parle jamais à Prisma : tout passe par ces
   helpers typés, qui renvoient les messages français du
   serveur tels quels pour qu'une page puisse les afficher.
========================================================= */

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
  /* DateTime sérialisé par l'API : à réduire en clé YYYY-MM-DD
     avant affichage, voir `toReservationView`. */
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

export type ReservationInput = {
  /* ISO (YYYY-MM-DD accepté par l'API). */
  date: string;
  /* "HH:MM" */
  time: string;
  space: SpaceType;
  guests: number;
  name: string;
  email: string;
  /* Le champ côté API est bien `telephone` (contrairement au contact). */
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

/* --- Authentification visiteur --- */

export type ApiAuthUser = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  emailVerifiedAt?: string | null;
  createdAt?: string;
};

export async function logInUser(input: {
  email: string;
  password: string;
}): Promise<ApiAuthUser> {
  const payload = await apiPost<{
    success: boolean;
    user: ApiAuthUser;
  }>("/api/auth/user/login", input);

  return payload.user;
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<ApiAuthUser> {
  const payload = await apiPost<{
    success: boolean;
    user: ApiAuthUser;
  }>("/api/auth/user/register", input);

  return payload.user;
}

export async function logOutUser(): Promise<void> {
  await apiPost<{ success: boolean }>("/api/auth/user/logout", {});
}

/* --- Espace personnel --- */

export async function fetchAccountUser(): Promise<ApiAuthUser | null> {
  const payload = await apiGetIfAuthorized<{
    success: boolean;
    user: ApiAuthUser;
  }>("/api/account/me");

  return payload?.user ?? null;
}

export async function fetchAccountReservations(): Promise<ApiReservation[]> {
  const payload = await apiGetIfAuthorized<{
    success: boolean;
    reservations: ApiReservation[];
  }>("/api/account/reservations");

  return payload?.reservations ?? [];
}

export async function updateAccountProfile(input: {
  name?: string;
  phone?: string;
}): Promise<ApiAuthUser> {
  const payload = await apiPatch<{ success: boolean; user: ApiAuthUser }>(
    "/api/account/profile",
    input
  );

  return payload.user;
}

export async function cancelAccountReservation(
  id: string
): Promise<{ message: string }> {
  return apiPost(`/api/account/reservations/${id}/cancel`, {});
}

/* --- Format d'affichage --- */

/* Les pages affichent des dates en « long » français ; on fige la clé
   au jour UTC enregistré par l'API pour que le rendu ne bascule pas
   d'un jour selon le fuseau du navigateur. */
export function toReservationDateKey(iso: string): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return iso.slice(0, 10);
  }

  return date.toISOString().slice(0, 10);
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatusValue, string> = {
  PENDING: "En attente",
  PAID: "Payé",
  FAILED: "Échoué",
  REFUNDED: "Remboursé",
};

export const SPACE_LABELS: Record<SpaceType, string> = {
  TERRASSE: "Terrasse",
  RESTAURANT: "Restaurant",
  BOITE: "Boîte de nuit",
};
