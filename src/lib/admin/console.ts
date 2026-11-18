/*                          OUTILLAGE DE LA CONSOLE                           */

import {
  ApiError,
  SPACE_LABELS,
  apiGet,
  apiPost,
  type ApiMedia,
  type ApiReservation,
  type PaymentStatusValue,
  type ReservationStatusValue,
  type SpaceType,
} from "@/lib/nubi/api";

async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return send<T>(path, "PATCH", body);
}

async function send<T>(
  path: string,
  method: string,
  body?: unknown
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers:
      body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(messageOf(payload, path, response.status));
  }

  return payload as T;
}

function messageOf(payload: unknown, path: string, status: number) {
  const candidate = payload as { message?: string; error?: string } | null;

  return (
    candidate?.message ??
    candidate?.error ??
    `Réponse ${status} sur ${path}`
  );
}

/* Types de console */

export type ConsoleContact = {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: "NEW" | "READ" | "REPLIED" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
};

export type ConsoleReview = {
  id: string;
  name: string;
  rating: number | null;
  title: string | null;
  content: string;
  status: "PENDING" | "PUBLISHED" | "HIDDEN";
  publishedAt: string | null;
  createdAt: string;
  spaceId?: string | null;
  space?: { id: string; name: string; type: SpaceType } | null;
  image?: ApiMedia;
};

export type ConsoleSpace = {
  id: string;
  slug: string;
  name: string;
  type: SpaceType;
  description: string | null;
  shortDescription: string | null;
  location: string | null;
  capacity: number | null;
  position: number;
  isActive: boolean;
  depositAmount: number;
  image?: ApiMedia;
  _count?: {
    reservations: number;
    menuSections: number;
    galleryAlbums: number;
    news: number;
    reviews: number;
  };
};

export type ConsoleMediaSlot = {
  id: string;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
};

export type ConsoleMenuItem = {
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
  sectionId: string;
  section?: {
    id: string;
    slug: string;
    title: string;
    space?: { id: string; name: string; type: SpaceType } | null;
  } | null;
};

export type ConsoleMenuSection = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  number: string | null;
  intro: string | null;
  position: number;
  isActive: boolean;
  spaceId: string;
  space: { id: string; name: string; type: SpaceType } | null;
  image: ApiMedia;
  items: ConsoleMenuItem[];
};

export type ConsoleGalleryImage = {
  id: string;
  position: number;
  alt: string | null;
  caption: string | null;
  isActive: boolean;
  albumId: string;
  media: ApiMedia;
};

export type ConsoleAlbum = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  position: number;
  isActive: boolean;
  spaceId: string;
  space: { id: string; name: string; type: SpaceType } | null;
  coverImage: ApiMedia;
  images: ConsoleGalleryImage[];
};

export type NewsStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type ConsoleNews = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;

  category: string | null;
  featured: boolean;
  status: NewsStatus;
  publishedAt: string | null;
  eventStartAt: string | null;
  eventEndAt: string | null;

  registrationCapacity: number | null;
  createdAt: string;
  spaceId: string | null;
  space: { id: string; name: string; type: SpaceType } | null;
  image: ApiMedia;
};

export type ConsoleDashboard = {
  success: boolean;
  generatedAt: string;
  error?: string;

  overview: {
    reservations: {
      today: number;
      pending: number;
      confirmed: number;
      completed: number;
      cancelled: number;
      last30Days: number;
    };
    contacts: { new: number };
    reviews: { pending: number; published: number };
    news: { published: number; drafts: number };
    menu: { sections: number; items: number };
    gallery: { albums: number; images: number };
  };

  spaces: {
    id: string;
    name: string;
    slug: string;
    type: SpaceType;
    image: ApiMedia;
    capacity: number | null;
    isActive: boolean;
    depositAmount?: number | null;
    _count: {
      reservations: number;
      menuSections: number;
      galleryAlbums: number;
      news: number;
      reviews: number;
    };
  }[];

  analytics: {
    reservationsBySpace: { space: string | null; count: number }[];
    reservationsByStatus: { status: string; count: number }[];
    reviewsByRating: { rating: number; count: number }[];
  };

  recent: {
    reservations: {
      id: string;
      reference: string;
      date: string;
      time: string;
      space: string | null;
      guests: number;
      name: string;
      status: string;
      paymentStatus: string;
      createdAt: string;
    }[];
    contacts: {
      id: string;
      name: string;
      email: string;
      phone: string | null;
      message: string;
      status: string;
      createdAt: string;
    }[];
    reviews: {
      id: string;
      name: string;
      rating: number | null;
      title: string | null;
      content: string;
      status: string;
      publishedAt: string | null;
      createdAt: string;
      space: { id: string; name: string; type: SpaceType } | null;
    }[];
    news: {
      id: string;
      title: string;
      slug: string;
      status: string;
      publishedAt: string | null;
      createdAt: string;
      image: ApiMedia;
      space: { id: string; name: string; type: SpaceType } | null;
    }[];
  };

  activity: {
    id: string;
    type: "reservation" | "contact" | "review" | "news";
    title: string;
    description: string;
    status: string;
    createdAt: string;
  }[];
};

export async function fetchDashboard(): Promise<ConsoleDashboard> {
  return apiGet<ConsoleDashboard>("/api/admin/dashboard");
}

/* Liste partagée de la console */

export type ConsoleListPath = {
  /* `/api/reviews` */
  path: string;
  /* `reviews` dans la réponse de liste */
  listKey: string;
  /* `review` dans la réponse d'écriture */
  rowKey: string;
};

export const CONSOLE_ROUTES = {
  spaces: { path: "/api/spaces", listKey: "spaces", rowKey: "space" },
  reviews: { path: "/api/reviews", listKey: "reviews", rowKey: "review" },
  contacts: { path: "/api/contact", listKey: "contacts", rowKey: "contact" },
  menuSections: {
    path: "/api/menu/sections",
    listKey: "sections",
    rowKey: "section",
  },
  menuItems: { path: "/api/menu/items", listKey: "items", rowKey: "item" },
  albums: {
    path: "/api/gallery/albums",
    listKey: "albums",
    rowKey: "album",
  },
  images: {
    path: "/api/gallery/images",
    listKey: "images",
    rowKey: "image",
  },
  news: { path: "/api/news", listKey: "news", rowKey: "news" },
} as const satisfies Record<string, ConsoleListPath>;

export function consoleListSearch(
  params: Record<string, string | number | undefined>
) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;

    search.set(key, String(value));
  }

  search.sort();

  const written = search.toString();

  return written ? `?${written}` : "";
}

export async function fetchConsoleList<T>(
  route: ConsoleListPath,
  search: string
): Promise<T[]> {
  const payload = await apiGet<Record<string, T[]>>(`${route.path}${search}`);
  const rows = payload?.[route.listKey];

  if (!Array.isArray(rows)) {
    throw new ApiError(
      `Réponse inattendue sur ${route.path} : la liste ${route.listKey} est absente.`
    );
  }

  return rows;
}

export async function patchConsoleRow<T>(
  route: ConsoleListPath,
  id: string,
  body: Record<string, unknown>
): Promise<T> {
  const payload = await apiPatch<Record<string, T>>(`${route.path}/${id}`, body);
  const row = payload?.[route.rowKey];

  if (!row) {
    throw new ApiError(
      `Réponse inattendue sur ${route.path}/${id} : la ligne ${route.rowKey} est absente.`
    );
  }

  return row;
}

export async function createConsoleRow<T>(
  route: ConsoleListPath,
  body: Record<string, unknown>
): Promise<T> {
  const payload = await apiPost<Record<string, T>>(route.path, body);
  const row = payload?.[route.rowKey];

  if (!row) {
    throw new ApiError(
      `Réponse inattendue sur ${route.path} : la ligne ${route.rowKey} est absente.`
    );
  }

  return row;
}

export type UploadCategory =
  | "news"
  | "reviews"
  | "spaces"
  | "menu-sections"
  | "menu-items"
  | "gallery-albums"
  | "gallery-images";

export async function uploadMedia(
  file: File,
  category: UploadCategory,
  alt?: string
): Promise<ConsoleMediaSlot> {
  const form = new FormData();

  form.set("file", file);
  form.set("category", category);

  if (alt) form.set("alt", alt);

  const response = await fetch("/api/uploads", {
    method: "POST",
    body: form,
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(messageOf(payload, "/api/uploads", response.status));
  }

  const media = (payload as { media?: ConsoleMediaSlot } | null)?.media;

  if (!media?.id || !media.url) {
    throw new ApiError("Réponse inattendue de l'upload.");
  }

  return media;
}

export type ReservationQuery = {
  /* Référence, nom, téléphone, e-mail ou occasion. */
  q?: string;
  status?: ReservationStatusValue | "";
  space?: SpaceType | "";
  paymentStatus?: PaymentStatusValue | "";

  date?: string;
  from?: string;
  to?: string;
  sort?: "date-asc" | "date-desc" | "created-desc";
  page?: number;
  limit?: number;
};

function reservationQueryToString(query: ReservationQuery) {
  const params = new URLSearchParams();

  const entries: [string, string | number | undefined][] = [
    ["q", query.q?.trim() || undefined],
    ["status", query.status || undefined],
    ["space", query.space || undefined],
    ["paymentStatus", query.paymentStatus || undefined],
    ["date", query.date || undefined],
    ["from", query.from || undefined],
    ["to", query.to || undefined],
    ["sort", query.sort],
    ["page", query.page],
    ["limit", query.limit],
  ];

  for (const [key, value] of entries) {
    if (value === undefined || value === "") continue;

    params.set(key, String(value));
  }

  const search = params.toString();

  return search ? `?${search}` : "";
}

type ReservationList = {
  reservations: ApiReservation[];
  total: number;
  page: number;
  limit: number;
};

export async function fetchReservations(
  query: ReservationQuery = {}
): Promise<ReservationList> {
  return apiGet<ReservationList>(
    `/api/reservations${reservationQueryToString(query)}`
  );
}

type ReservationPath = "confirm" | "cancel" | "complete";

export async function runReservationAction(
  id: string,
  path: ReservationPath
): Promise<ApiReservation> {
  const payload = await apiPost<{ reservation: ApiReservation }>(
    `/api/reservations/${id}/${path}`,
    {}
  );

  return payload.reservation;
}

export async function patchReservation(
  id: string,
  data: Record<string, string | number | null>
): Promise<ApiReservation> {
  const payload = await apiPatch<{ reservation: ApiReservation }>(
    `/api/reservations/${id}`,
    data
  );

  return payload.reservation;
}

/* Formats */

const dayFormatter = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});

const fullDayFormatter = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const dateTimeFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDay(iso: string) {
  const date = new Date(iso);

  return Number.isNaN(date.getTime()) ? iso : dayFormatter.format(date);
}

export function formatFullDay(iso: string) {
  const date = new Date(iso);

  return Number.isNaN(date.getTime()) ? iso : fullDayFormatter.format(date);
}

export function formatDateTime(iso: string) {
  const date = new Date(iso);

  return Number.isNaN(date.getTime()) ? iso : dateTimeFormatter.format(date);
}

export function eventWindow(
  start: string | null,
  end: string | null
): string | null {
  if (!start) return null;

  const first = formatDateTime(start);

  if (!end) return first;

  const second = formatDateTime(end);

  return first === second ? first : `${first} → ${second}`;
}

export function localInputValue(iso: string | null): string {
  if (!iso) return "";

  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return "";

  const pad = (value: number) => String(value).padStart(2, "0");

  return [
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`,
  ].join("");
}

export { formatAmount as formatMoney } from "@/lib/nubi/money";

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}
export function todayKey() {
  return dayKey(new Date());
}

export function shiftDay(key: string, days: number) {
  const date = new Date(`${key}T12:00:00Z`);

  if (Number.isNaN(date.getTime())) {
    return key;
  }

  date.setUTCDate(date.getUTCDate() + days);

  return dayKey(date);
}

export function weekWindow(key: string = todayKey()) {
  const anchor = new Date(`${key}T12:00:00Z`);

  if (Number.isNaN(anchor.getTime())) {
    const fallback = todayKey();

    return { start: fallback, days: [] as string[] };
  }

  const weekday = (anchor.getUTCDay() + 6) % 7;
  const start = shiftDay(key, -weekday);

  return {
    start,
    days: Array.from({ length: 7 }, (_, index) => shiftDay(start, index)),
  };
}

export function spaceLabel(space: string | null | undefined) {
  if (!space) return "—";

  return SPACE_LABELS[space as SpaceType] ?? space;
}

export function messageFrom(error: unknown) {
  return error instanceof Error ? error.message : "Requête refusée.";
}
