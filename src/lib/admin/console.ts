/* -------------------------------------------------------------------------- */
/*                          OUTILLAGE DE LA CONSOLE                           */
/* -------------------------------------------------------------------------- */
/*
 * Ce que les écrans de `/admin` partagent : l'appel à une route gardée, les
 * types que ces routes renvoient, et les trois formats d'affichage (jours,
 * heures, francs CFA). Rien ici ne parle à Prisma — la console passe par les
 * mêmes `/api` que le site, ce qui garantit qu'un écran ouvert sans session
 * reçoive le même 401 que n'importe quel visiteur.
 *
 * `apiPatch` et `apiDelete` sont ici parce que `src/lib/nubi/api.ts` ne couvre
 * que lecture et création : le back-office, lui, change des lignes.
 */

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

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  return send<T>(path, "PATCH", body);
}

export async function apiDelete<T>(path: string): Promise<T> {
  return send<T>(path, "DELETE");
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

/* ============================================================
   TYPES DE CONSOLE
   ============================================================ */

/* Ce que le site ne lit jamais : la messagerie, et l'avis avant passage. */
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

/* Un avis peut être en attente, publié ou masqué. Le jeton `HIDDEN` est
   celui de la base (`ReviewStatus`) : la route `/api/reviews/[id]` refuse
   tout autre valeur par un 400, et elle a raison — un avis « rejeté » ne
   s'écrit pas ici, il se masque. */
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

/* GET /api/reservations/availability : une occupation, pas un client. */
export type ConsoleSlot = {
  time: string;
  reservations: number;
  couverts: number;
};

export type ConsoleAvailability = {
  date: string;
  space: string;
  time: string | null;
  creneaux: ConsoleSlot[];
  count: number;
};

/* GET /api/spaces rend les trois espaces, actifs ou non, avec leurs compteurs.
   `depositAmount` est une colonne non nulle par défaut à 10 000 : c'est ici
   qu'elle se règle, et c'est de là que `POST /api/reservations` la copie sur
   chaque nouvelle ligne. La devise n'est pas une colonne d'espace — elle est
   portée par la réservation — donc l'écran ne peut pas la choisir. */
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

/* Ce que montre une image déjà en place : l'API rend projection
   `{ id, url, alt, width, height }` sur tous les emplacements photo. */
export type ConsoleMediaSlot = {
  id: string;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
};

/* La carte, telle que l'écrit et la rend `GET /api/menu/sections` : les
   plats viennent attachés à leur section, donc un seul appel suffit pour
   afficher les deux niveaux. Le type du site (`ApiMenuSection`) ne montre
   que ce que le visiteur a le droit de lire — ni `isActive`, ni `spaceId`,
   ni `sectionId` — alors que la console écrit ces colonnes : elles sont
   déclarées ici, à part, et jamais empruntées au front. */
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

/* La galerie, même chose : l'album porte déjà ses images. `isActive` est
   écrit parce que la route de liste ne rend QUE les albums actifs — un
   album masqué se relit par son identifiant, jamais par la liste. */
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

/* ------------------------------------------------------------
   ACTUALITÉS — `/api/news` et `/api/news/[slug]`
------------------------------------------------------------ */
/*
 * Une actualité est la seule ligne de la console que le serveur adresse par
 * son slug, pas par son identifiant : `PATCH /api/news/<slug>` est la route,
 * et `/api/news/<id>` répond 404. `patchConsoleRow(NEWS, row.slug, body)`
 * construit donc l'URL avec le slug — la mécanique de la liste partagée est
 * la même, seule l'adresse change.
 *
 * Ce que la route de liste rend, et ce qu'elle ne rend pas :
 *
 *   - L'URL nue, comme le site, ne donne QUE les publications (`status =
 *     "PUBLISHED"`). La console lit `?status=ALL` — ou un seul statut — et la
 *     route exige alors une session. Un brouillon n'est donc jamais lisible
 *     par une URL publique.
 *   - Le contenu entier arrive avec la ligne (`include` rend toutes les
 *     colonnes scalaires) : la fiche d'édition se remplit sans second appel.
 *   - `publishedAt` est posé par le serveur à la première publication et
 *     repart à `null` quand l'article quitte `PUBLISHED`. L'écran ne l'écrit
 *     jamais à la main.
 *   - Le slug se régénère si la route en reçoit un neuf (`newSlug`), avec un
 *     refus en 409 quand il est déjà pris.
 *   - `category` (la rubrique) et `featured` (le carreau « À la une ») sont
 *     écrites ici depuis le 2026-10-19 : `/blog` et l'accueil les lisaient en
 *     base depuis le seed, et aucune route ne les écrivait.
 */
export type NewsStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type ConsoleNews = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string;
  /* La rubrique est le surtitre que rendent `/blog` et la fiche événement ;
     `featured` choisit le carreau « À la une » de `/blog` et l'ordre de
     l'accueil. Deux colonnes lues par le site, écrites par la console. */
  category: string | null;
  featured: boolean;
  status: NewsStatus;
  publishedAt: string | null;
  eventStartAt: string | null;
  eventEndAt: string | null;
  /* La jauge d'une soirée qui prend des noms : un total de PERSONNES, ou
     `null` quand la soirée n'en a pas. La console est la seule écriture de
     cette colonne ; le compteur que lit la fiche publique est une somme de
     `Contact.guests`, pas un champ de cette ligne. */
  registrationCapacity: number | null;
  createdAt: string;
  spaceId: string | null;
  space: { id: string; name: string; type: SpaceType } | null;
  image: ApiMedia;
};

/* ------------------------------------------------------------
   TABLEAU DE BORD — `GET /api/admin/dashboard`
------------------------------------------------------------ */
/*
 * Une seule lecture agrégée : compteurs, trois espaces, répartitions, et la
 * file des dernières lignes écrites. Ce que la route Rend avec ses mots à
 * elle (`success`, `generatedAt`, `overview`, `activity`) est écrit ici tel
 * quel — le tableau de bord ne se rebaptise pas pour l'écran.
 *
 * Ce que cette lecture ne dit PAS, et que l'écran ne doit pas laisser croire :
 * les compteurs de réservations « aujourd'hui / en attente » sont des
 * `count()` sur la base entière, les répartitions portent sur les trente
 * derniers jours, et `recent` est trié par date de création — pas par date de
 * table. Le planning et l'écran Réservations restent seuls juges du service.
 */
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

/* ============================================================
   LISTE PARTAGÉE DE LA CONSOLE
   ============================================================ */

/* Toutes les listes de la console ont la même forme côté serveur : une clé
   racine portant les lignes (`{ reviews: [...] }`), et un objet du même nom
   sous les doigts le jour où l'on écrit une ligne (`{ review: {...} }`).
   Le crochet ci-dessous lit et écrit ce contrat pour n'importe quelle
   entité plutôt que de redonner à chaque écran son `useEffect` et son
   écran d'erreur. */
export type ConsoleListPath = {
  /* `/api/reviews` */
  path: string;
  /* `reviews` dans la réponse de liste */
  listKey: string;
  /* `review` dans la réponse d'écriture */
  rowKey: string;
};

/* Le contrat des entités que la console écrit, relevé à la source : une
   seule liste des clés de réponse, pour qu'un écran ne cherche pas
   `data.reviews` là où la route écrit `{ reviews: [...] }`. Les routes de
   carte et de galerie ont deux verbes selon l'endroit — la liste des
   sections et celle des plats sont deux routes distinctes. */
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
  /* L'adresse d'une ligne se fait par son slug, pas par son identifiant :
     `patchConsoleRow(NEWS, ligne.slug, corps)` appelle `/api/news/<slug>`,
     qui est la seule route d'écriture de l'article. `rowKey` est `news` au
     singulier comme au pluriel — c'est le nom que la route écrit. */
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

  /* L'ordre des paramètres entre dans la clé de rechargement : deux
     filtres identiques posés dans un ordre different ne relancent pas
     la lecture. */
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

/* ============================================================
   IMAGES
   ============================================================ */

/* Les sept catégories acceptées par `POST /api/uploads` — la route refuse
   tout autre jeton, donc la console ne peut pas en inventer une huitième. */
export const UPLOAD_CATEGORIES = [
  "news",
  "reviews",
  "spaces",
  "menu-sections",
  "menu-items",
  "gallery-albums",
  "gallery-images",
] as const;

export type UploadCategory = (typeof UPLOAD_CATEGORIES)[number];

/* Un media se pose une seule fois : `imageId`, `coverImageId` et `mediaId`
   sont des clés uniques en base. Remonter un média d'une ligne à l'autre
   sans en repasser par l'upload violerait cette unicité — chaque case
   d'image de la console prend donc un média neuf. */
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

/* ============================================================
   RÉSERVATIONS — lecture filtrée et actions
   ============================================================ */

/* Les filtres de `/api/reservations`, écrits une fois. L'écran Réservations
   et le Planning lisent la même route avec le même vocabulaire : un champ
   inventé ici se verrait renvoyer un 400 par le serveur. */
export type ReservationQuery = {
  /* Référence, nom, téléphone, e-mail ou occasion. */
  q?: string;
  status?: ReservationStatusValue | "";
  space?: SpaceType | "";
  paymentStatus?: PaymentStatusValue | "";
  /* Clé YYYY-MM-DD : `date` pour un jour, `from`/`to` pour une période. */
  date?: string;
  from?: string;
  to?: string;
  sort?: "date-asc" | "date-desc" | "created-desc";
  page?: number;
  limit?: number;
};

export function reservationQueryToString(query: ReservationQuery) {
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

export type ReservationList = {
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

/* Les trois gestes qui suivent un vrai parcours de salle. `confirm`,
   `cancel` et `complete` sont des routes dédiées — elles portent les règles
   que le statut seul ne dit pas (une réservation annulée ne se confirme
   pas, une terminée ne s'annule pas) — donc la console les appelle plutôt
   que d'écrire le statut à la main. Le no-show et l'acompte payé à la main
   n'ont pas de règle de parcours : eux passent par le `PATCH`. */
export type ReservationPath = "confirm" | "cancel" | "complete";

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

/* ============================================================
   FORMATS
   ============================================================ */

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

/* Les deux dates d'un rendez-vous, dites une seule fois quand l'heure de fin
   tombe le même jour que le début — ce que la base autorise, et ce que
   l'écran ne peut pas écrire deux fois. */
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

/* Ce que relit un `input type="datetime-local"` : date et heure locales,
   sans secondes ni fuseau. Une date ISO complète y serait ignorée, et la
   fiche perdrait la date du rendez-vous à la première ouverture. */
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

/* Le montant d'un acompte, écrit comme le lit un serveur : 10 000 F CFA.
   L'écriture vit dans `@/lib/nubi/money` parce que le site public montre le
   même nombre ; la console ne peut pas s'en donner une seconde. */
export { formatAmount as formatMoney } from "@/lib/nubi/money";

/* Clé de jour au format de l'API (YYYY-MM-DD), figée en UTC comme le reste
   du repo : sinon la liste du jour bascule à minuit selon le fuseau du poste. */
export function dayKey(date: Date) {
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

/* La fenêtre du planning s'appuie sur la semaine du calendrier — lundi en
   tête, comme la feuille de salle — et non sur la semaine anglo-saxonne.
   Une seule fonction la calcule pour que le Planning et l'écran
   Réservations disent le même « cette semaine ». */
export function weekWindow(key: string = todayKey()) {
  const anchor = new Date(`${key}T12:00:00Z`);

  if (Number.isNaN(anchor.getTime())) {
    const fallback = todayKey();

    return { start: fallback, days: [] as string[] };
  }

  /* `getUTCDay()` rend 0 dimanche … 6 samedi ; la formule ramène lundi à 0
     et dimanche à 6, ce que le personnel écrit sur sa feuille. */
  const weekday = (anchor.getUTCDay() + 6) % 7;
  const start = shiftDay(key, -weekday);

  return {
    start,
    days: Array.from({ length: 7 }, (_, index) => shiftDay(start, index)),
  };
}

/* Le nom d'un espace, tel que le visiteur le lit sur le site. La console
   ne peut pas inventer une seconde écriture de `BOITE`. */
export function spaceLabel(space: string | null | undefined) {
  if (!space) return "—";

  return SPACE_LABELS[space as SpaceType] ?? space;
}

/* Une erreur d'appel API réduite à ce qu'un serveur peut entendre : la
   route a déjà écrit sa raison, le écran n'ajoute rien. */
export function messageFrom(error: unknown) {
  return error instanceof Error ? error.message : "Requête refusée.";
}
