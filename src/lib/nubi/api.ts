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
  /* Loi du 2026-10-19 : le prix d'une table se lit dans la base, il ne se
     devine plus dans le markup d'une page. `/book` affiche cette valeur et
     `POST /api/reservations` l'enregistre — le frontend ne fournit jamais
     le montant. */
  depositAmount: number;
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

export class ApiError extends Error {}

function errorMessage(payload: unknown, path: string, status: number) {
  const message = (payload as { message?: string; error?: string } | null)
    ?.message;

  /* `/api/payments/create` écrit sa raison dans `error` et non dans
     `message` : sans cette seconde lecture, le visiteur verrait un
     « Réponse 409 » muet là où le serveur explique que sa table est
     déjà annulée ou déjà payée. */
  const detail =
    message ??
    (payload as { error?: string } | null)?.error;

  return detail ?? `Réponse ${status} sur ${path}`;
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
  /* La jauge d'une soirée qui prend des inscriptions (null = pas de limite).
     `registeredGuests` n'arrive que sur la fiche (`/api/news/<slug>`), qui la
     calcule en base ; la liste n'additionne rien. */
  registrationCapacity: number | null;
  registeredGuests?: number;
  publishedAt: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  image: ApiMedia;
  space: ApiSpace | null;
};

/* `/api/news?space=` filtre sur le TYPE d'espace (TERRASSE | RESTAURANT |
   BOITE), la même clause que les avis et la carte : une page de lieu demande
   son lieu, elle ne filtre pas trois cents lignes côté navigateur. */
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
  /* Facultatif : sans e-mail déclaré, le compte est identifié par le
     téléphone côté API. */
  email?: string;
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

/* --- Paiement de l'acompte --- */

export type PaymentLaunch = {
  reservationId: string;
  transactionId: string;
  token: string;
  /* L'URL de la caisse FedaPay. Le front n'affiche pas un faux formulaire :
     il pousse le visiteur chez le prestataire, puis revient sur
     `/reservation/payment`. */
  url: string;
};

/* Le visiteur n'envoie que la référence de sa réservation. Ni le montant, ni
   le nom, ni le téléphone : `POST /api/payments/create` relit tout dans la
   base, ce qui ferme la porte au client qui changerait le prix en éditant la
   requête. */
export async function launchDepositPayment(
  reservationId: string
): Promise<PaymentLaunch> {
  return apiPost<PaymentLaunch>("/api/payments/create", { reservationId });
}

/* --- Statut d'une réservation, par sa référence publique --- */

export type ReservationReceipt = {
  reference: string;
  date: string;
  time: string;
  space: SpaceType;
  guests: number;
  depositAmount: number;
  currency: string;
  paymentStatus: PaymentStatusValue;
  status: ReservationStatusValue;
};

/* La page de retour de la caisse n'a pas à croire ce que l'URL lui raconte :
   elle relit la ligne en base via cette route, qui ne renvoie que ce que le
   client peut voir de sa propre table. */
export async function fetchReservationReceipt(
  reference: string
): Promise<ReservationReceipt> {
  const payload = await apiGet<{ reservation: ReservationReceipt }>(
    `/api/reservations/reference/${encodeURIComponent(reference)}`
  );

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

/* La route garde elle-même la règle du « certains événements »
   (`surInscription`) : le formulaire n'a pas à savoir lesquels, il est
   posé là où la fiche a jugé l'inscription ouverte. */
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

/* La route publique écrit toujours un avis en `PENDING` : ce qui se lit sur
   l'accueil reste donc ce que l'équipe a relâché, jamais ce que le visiteur
   vient d'envoyer. Le front n'a rien à injecter dans la liste. */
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
