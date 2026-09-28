"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  ExternalLink,
  FileText,
  MessageSquare,
  RefreshCw,
  Star,
  XCircle,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

/* ============================================================
   TYPES
------------------------------------------------------------
   Le journal est reconstruit uniquement à partir de la réponse
   de GET /api/admin/dashboard : aucun flux d'activité séparé
   n'existe en base.
============================================================ */

type DashboardRecent = {
  reservations: Array<{
    id: string;
    reference: string;
    date: string;
    time: string;
    space: string;
    guests: number;
    name: string;
    status: string;
    createdAt: string;
  }>;

  contacts: Array<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    message: string;
    status: string;
    createdAt: string;
  }>;

  reviews: Array<{
    id: string;
    name: string;
    rating: number | null;
    title: string | null;
    content: string;
    status: string;
    createdAt: string;
    space: {
      id: string;
      name: string;
      type: string;
    } | null;
  }>;

  news: Array<{
    id: string;
    title: string;
    slug: string;
    status: string;
    publishedAt: string | null;
    createdAt: string;
    space: {
      id: string;
      name: string;
      type: string;
    } | null;
  }>;
};

type DashboardResponse = {
  success: boolean;
  generatedAt: string;
  message?: string;
  error?: string;

  overview: {
    reservations: {
      pending: number;
    };
    contacts: {
      new: number;
    };
    reviews: {
      pending: number;
      published: number;
    };
    news: {
      published: number;
      drafts: number;
    };
  };

  recent: DashboardRecent;
};

type JournalKind =
  | "reservation"
  | "contact"
  | "review"
  | "news";

type JournalEntry = {
  key: string;
  kind: JournalKind;
  title: string;
  description: string | null;
  meta: string | null;
  status: string;
  at: string;
  href: string;
  externalHref?: string;
};

/* Les filtres proposés au-dessus du journal. */
const filters: Array<{
  value: JournalKind | "all";
  label: string;
}> = [
  { value: "all", label: "Tout" },
  { value: "reservation", label: "Réservations" },
  { value: "contact", label: "Messages" },
  { value: "review", label: "Avis" },
  { value: "news", label: "Actualités" },
];

const kindConfig: Record<
  JournalKind,
  {
    label: string;
    icon: typeof CalendarDays;
    badgeClassName: string;
  }
> = {
  reservation: {
    label: "Réservation",
    icon: CalendarDays,
    badgeClassName:
      "bg-[#D4A44B]/10 text-[#A27820]",
  },
  contact: {
    label: "Message",
    icon: MessageSquare,
    badgeClassName:
      "bg-sky-500/[0.08] text-sky-700",
  },
  review: {
    label: "Avis",
    icon: Star,
    badgeClassName:
      "bg-emerald-500/[0.08] text-emerald-700",
  },
  news: {
    label: "Actualité",
    icon: FileText,
    badgeClassName:
      "bg-black/[0.05] text-black/55",
  },
};

const statusLabels: Record<string, string> = {
  PENDING: "En attente",
  CONFIRMED: "Confirmée",
  COMPLETED: "Terminée",
  CANCELLED: "Annulée",
  NO_SHOW: "Absent",
  NEW: "Nouveau",
  READ: "Lu",
  ANSWERED: "Répondu",
  PUBLISHED: "Publié",
  DRAFT: "Brouillon",
  ARCHIVED: "Archivé",
};

/* ============================================================
   PAGE
============================================================ */

export default function AdminActivityPage() {
  const [recent, setRecent] =
    useState<DashboardRecent | null>(null);

  const [overview, setOverview] =
    useState<DashboardResponse["overview"] | null>(
      null
    );

  const [generatedAt, setGeneratedAt] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(
    null
  );

  const [activeFilter, setActiveFilter] =
    useState<JournalKind | "all">("all");

  const loadActivity = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError(null);

        const response = await fetch(
          "/api/admin/dashboard",
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const payload: DashboardResponse =
          await response.json();

        if (!response.ok || !payload?.success) {
          throw new Error(
            payload?.error ||
              payload?.message ||
              "Impossible de charger l'activité récente."
          );
        }

        setRecent(payload.recent);
        setOverview(payload.overview);
        setGeneratedAt(payload.generatedAt);
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Impossible de charger l'activité récente."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  /*
   * Le journal est la réunion des quatre listes « recent »
   * renvoyées par le dashboard, triée par date décroissante.
   */
  const entries = useMemo(
    () => buildJournal(recent),
    [recent]
  );

  const counts = useMemo(() => {
    const base: Record<JournalKind | "all", number> = {
      all: entries.length,
      reservation: 0,
      contact: 0,
      review: 0,
      news: 0,
    };

    for (const entry of entries) {
      base[entry.kind] += 1;
    }

    return base;
  }, [entries]);

  const visibleEntries =
    activeFilter === "all"
      ? entries
      : entries.filter(
          (entry) => entry.kind === activeFilter
        );

  const days = useMemo(
    () => groupByDay(visibleEntries),
    [visibleEntries]
  );

  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1200px]">
        {/* ==================================================
            HEADER
        ================================================== */}

        <header className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4A44B]" />

              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-black/40">
                Administration
              </span>

              <span className="text-black/20">
                /
              </span>

              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-black/40">
                Activité
              </span>
            </div>

            <h1 className="text-[32px] font-medium tracking-[-0.035em] text-[#1C1B1A] sm:text-[38px]">
              Activité récente
            </h1>

            <p className="mt-2 max-w-xl text-[13px] leading-6 text-black/45">
              Les dernières réservations, messages, avis et
              actualités enregistrés par NUBI. Cette liste est
              reconstruite à partir du tableau de bord&nbsp;:
              elle couvre les contenus les plus récents de
              chaque rubrique, pas l&apos;historique complet.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-[10px] uppercase tracking-[0.15em] text-black/30">
                Dernière actualisation
              </p>

              <p className="mt-1 text-[11px] text-black/50">
                {generatedAt
                  ? formatTime(generatedAt)
                  : "—"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadActivity(true)}
              disabled={loading || refreshing}
              className="flex h-10 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-medium text-black/60 transition hover:border-black/20 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={
                  refreshing || loading
                    ? "animate-spin"
                    : ""
                }
              />
              Actualiser
            </button>
          </div>
        </header>

        {/* ==================================================
            ÉTATS
        ================================================== */}

        {loading ? (
          <ActivitySkeleton />
        ) : error ? (
          <div className="mt-10 flex min-h-[45vh] items-center justify-center">
            <div className="max-w-md text-center">
              <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#1C1B1A] text-white">
                <XCircle
                  size={20}
                  strokeWidth={1.5}
                />
              </div>

              <h2 className="text-[20px] font-medium tracking-[-0.02em]">
                Impossible de charger l&apos;activité
              </h2>

              <p className="mt-2 text-[13px] leading-6 text-black/45">
                {error}
              </p>

              <button
                type="button"
                onClick={() => loadActivity()}
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[#1C1B1A] px-5 text-[11px] font-medium text-white transition hover:bg-black"
              >
                <RefreshCw size={14} />
                Réessayer
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* ==================================================
                EN ATTENTE
            ================================================== */}

            {overview && (
              <section className="mt-8 grid gap-px overflow-hidden rounded-[18px] border border-black/[0.07] bg-black/[0.07] sm:grid-cols-2 xl:grid-cols-4">
                <AttentionStat
                  label="Réservations à traiter"
                  value={overview.reservations.pending}
                  href="/admin/reservations"
                  icon={CalendarDays}
                />

                <AttentionStat
                  label="Messages à lire"
                  value={overview.contacts.new}
                  href="/admin/contacts"
                  icon={MessageSquare}
                />

                <AttentionStat
                  label="Avis à modérer"
                  value={overview.reviews.pending}
                  href="/admin/reviews"
                  icon={Star}
                />

                <AttentionStat
                  label="Actualités publiées"
                  value={overview.news.published}
                  href="/admin/news"
                  icon={FileText}
                />
              </section>
            )}

            {/* ==================================================
                FILTRES
            ================================================== */}

            <div className="mt-7 flex gap-2 overflow-x-auto pb-1">
              {filters.map((filter) => {
                const active =
                  activeFilter === filter.value;

                return (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() =>
                      setActiveFilter(filter.value)
                    }
                    className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[11px] font-medium transition ${
                      active
                        ? "bg-[#1C1B1A] text-white"
                        : "border border-black/[0.08] bg-white text-black/55 hover:border-black/20 hover:text-black"
                    }`}
                  >
                    {filter.label}

                    <span
                      className={
                        active
                          ? "text-white/45"
                          : "text-black/30"
                      }
                    >
                      {counts[filter.value]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* ==================================================
                JOURNAL
            ================================================== */}

            {days.length === 0 ? (
              <div className="mt-7 flex min-h-[280px] flex-col items-center justify-center rounded-[18px] border border-black/[0.07] bg-white text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black/[0.04] text-black/30">
                  <Clock3
                    size={18}
                    strokeWidth={1.5}
                  />
                </div>

                <p className="mt-4 text-[13px] font-medium">
                  Rien à afficher pour le moment
                </p>

                <p className="mt-1.5 max-w-sm text-[11px] leading-5 text-black/40">
                  Aucune réservation, message, avis ou actualité
                  n&apos;est revenu du tableau de bord.
                </p>
              </div>
            ) : (
              <div className="mt-7 space-y-7">
                {days.map((day) => (
                  <section
                    key={day.label}
                    className="overflow-hidden rounded-[18px] border border-black/[0.07] bg-white"
                  >
                    <div className="flex items-center justify-between border-b border-black/[0.06] px-6 py-4">
                      <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-black/35">
                        {day.label}
                      </p>

                      <p className="text-[10px] text-black/30">
                        {day.entries.length}élément
                        {day.entries.length > 1
                          ? "s"
                          : ""}
                      </p>
                    </div>

                    <div className="divide-y divide-black/[0.06]">
                      {day.entries.map((entry) => (
                        <JournalRow
                          key={entry.key}
                          entry={entry}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}

            {/* ==================================================
                NOTE DE PORTÉE
            ================================================== */}

            <p className="mt-6 text-[11px] leading-5 text-black/35">
              Portée de cette page&nbsp;: le tableau de bord ne
              renvoie que les {recent?.news.length ?? 0} dernières
              actualités, {recent?.reviews.length ?? 0} derniers
              avis, {recent?.contacts.length ?? 0} derniers
              messages et {recent?.reservations.length ?? 0}{" "}
              dernières réservations. Les dates affichées sont
              celles d&apos;enregistrement en base. NUBI ne
              conserve pas pour l&apos;instant de journal
              d&apos;audit des actions de l&apos;administration.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   JOURNAL
============================================================ */

function buildJournal(
  recent: DashboardRecent | null
): JournalEntry[] {
  if (!recent) {
    return [];
  }

  const entries: JournalEntry[] = [
    ...recent.reservations.map((reservation) => ({
      key: `reservation-${reservation.id}`,
      kind: "reservation" as const,
      title: `Réservation ${reservation.reference}`,
      description: `${reservation.name} · ${reservation.guests} personne${
        reservation.guests > 1 ? "s" : ""
      }`,
      meta: `${formatSpace(reservation.space)} · ${formatDateLong(
        reservation.date
      )} ${reservation.time}`,
      status: reservation.status,
      at: reservation.createdAt,
      href: "/admin/reservations",
    })),

    ...recent.contacts.map((contact) => ({
      key: `contact-${contact.id}`,
      kind: "contact" as const,
      title: `Message de ${contact.name}`,
      description: contact.message,
      meta: contact.phone
        ? `${contact.email} · ${contact.phone}`
        : contact.email,
      status: contact.status,
      at: contact.createdAt,
      href: "/admin/contacts",
    })),

    ...recent.reviews.map((review) => ({
      key: `review-${review.id}`,
      kind: "review" as const,
      title: review.title
        ? `Avis de ${review.name} — ${review.title}`
        : `Avis de ${review.name}`,
      description: review.content,
      meta: [
        review.rating
          ? `${review.rating}/5`
          : "Sans note",
        review.space?.name,
      ]
        .filter(Boolean)
        .join(" · "),
      status: review.status,
      at: review.createdAt,
      href: "/admin/reviews",
    })),

    ...recent.news.map((news) => ({
      key: `news-${news.id}`,
      kind: "news" as const,
      title: news.title,
      description:
        news.status === "PUBLISHED"
          ? news.publishedAt
            ? `Publiée le ${formatDateLong(
                news.publishedAt
              )}`
            : "Actualité publiée"
          : news.status === "DRAFT"
            ? "Brouillon créé"
            : "Actualité archivée",
      meta: news.space?.name ?? null,
      status: news.status,
      at: news.createdAt,
      href: "/admin/news",
      externalHref:
        news.status === "PUBLISHED"
          ? `/events/${news.slug}`
          : undefined,
    })),
  ];

  return entries.sort(
    (a, b) =>
      new Date(b.at).getTime() -
      new Date(a.at).getTime()
  );
}

function groupByDay(entries: JournalEntry[]) {
  const groups = new Map<string, JournalEntry[]>();

  for (const entry of entries) {
    const key = new Date(entry.at).toDateString();

    const bucket = groups.get(key);

    if (bucket) {
      bucket.push(entry);
    } else {
      groups.set(key, [entry]);
    }
  }

  return Array.from(groups.entries()).map(
    ([key, dayEntries]) => ({
      label: formatDayHeading(new Date(key)),
      entries: dayEntries,
    })
  );
}

/* ============================================================
   LIGNE
============================================================ */

function JournalRow({
  entry,
}: {
  entry: JournalEntry;
}) {
  const config = kindConfig[entry.kind];

  const Icon = config.icon;

  return (
    <div className="flex gap-4 px-6 py-5">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${config.badgeClassName}`}
      >
        <Icon size={15} strokeWidth={1.5} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <p className="text-[12px] font-medium text-black/75">
            {entry.title}
          </p>

          <span className="shrink-0 text-[10px] text-black/30">
            {formatTime(entry.at)} ·{" "}
            {formatRelativeDate(entry.at)}
          </span>
        </div>

        {entry.description && (
          <p className="mt-1.5 line-clamp-2 text-[11px] leading-5 text-black/40">
            {entry.description}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-1 text-[9px] font-medium ${config.badgeClassName}`}
          >
            {config.label}
          </span>

          <span className="rounded-full border border-black/[0.07] bg-white px-2.5 py-1 text-[9px] font-medium text-black/50">
            {statusLabels[entry.status] ?? entry.status}
          </span>

          {entry.meta && (
            <span className="text-[10px] text-black/35">
              {entry.meta}
            </span>
          )}

          <Link
            href={entry.href}
            className="group inline-flex items-center gap-1.5 text-[10px] font-medium text-black/50 transition hover:text-black"
          >
            Traiter
            <ArrowRight
              size={11}
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>

          {entry.externalHref && (
            <Link
              href={entry.externalHref}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-[10px] font-medium text-black/50 transition hover:text-black"
            >
              <ExternalLink size={11} />
              Voir sur le site
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   STAT
============================================================ */

function AttentionStat({
  label,
  value,
  href,
  icon: Icon,
}: {
  label: string;
  value: number;
  href: string;
  icon: typeof CalendarDays;
}) {
  return (
    <Link
      href={href}
      className="group bg-white px-5 py-5 transition hover:bg-black/[0.015] sm:px-6"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.045] text-black/50">
          <Icon size={15} strokeWidth={1.5} />
        </div>

        {value > 0 && (
          <span className="h-1.5 w-1.5 rounded-full bg-[#D4A44B]" />
        )}
      </div>

      <p className="mt-6 text-[30px] font-medium leading-none tracking-[-0.04em]">
        {value}
      </p>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-black/70">
        {label}

        <ArrowRight
          size={12}
          className="text-black/20 transition-transform group-hover:translate-x-0.5 group-hover:text-black/50"
        />
      </p>
    </Link>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function ActivitySkeleton() {
  return (
    <div className="mt-8 animate-pulse">
      <div className="grid gap-px overflow-hidden rounded-[18px] bg-black/[0.06] sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-[160px] bg-white p-6"
          >
            <div className="h-8 w-8 rounded-full bg-black/[0.05]" />

            <div className="mt-7 h-8 w-14 rounded bg-black/[0.06]" />

            <div className="mt-4 h-3 w-32 rounded bg-black/[0.05]" />
          </div>
        ))}
      </div>

      <div className="mt-7 space-y-4">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-[150px] rounded-[18px] bg-white"
          />
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   FORMATTERS
============================================================ */

function formatTime(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatDateLong(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

function formatDayHeading(date: Date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const target = new Date(date);
  target.setHours(0, 0, 0, 0);

  const diffDays = Math.round(
    (today.getTime() - target.getTime()) / 86400000
  );

  if (diffDays === 0) {
    return "Aujourd'hui";
  }

  if (diffDays === 1) {
    return "Hier";
  }

  if (diffDays < 7) {
    return `Il y a ${diffDays} jours`;
  }

  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatRelativeDate(value: string) {
  const date = new Date(value);
  const now = new Date();

  const minutes = Math.floor(
    (now.getTime() - date.getTime()) / 60000
  );

  if (minutes < 1) {
    return "à l'instant";
  }

  if (minutes < 60) {
    return `il y a ${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `il y a ${hours} h`;
  }

  const days = Math.floor(hours / 24);

  if (days < 30) {
    return `il y a ${days} j`;
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
  })
    .format(date)
    .replace(".", "");
}

function formatSpace(space: string) {
  const values: Record<string, string> = {
    TERRASSE: "Terrasse",
    RESTAURANT: "Restaurant",
    BOITE: "La Boîte",
  };

  return values[space] ?? space;
}
