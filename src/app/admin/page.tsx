"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  GalleryHorizontal,
  MessageSquare,
  RefreshCw,
  Star,
  Utensils,
  Users,
  XCircle,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

/* ============================================================
   TYPES
============================================================ */

type DashboardData = {
  success: boolean;
  generatedAt: string;

  overview: {
    reservations: {
      today: number;
      pending: number;
      confirmed: number;
      completed: number;
      cancelled: number;
      last30Days: number;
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

    menu: {
      sections: number;
      items: number;
    };

    gallery: {
      albums: number;
      images: number;
    };
  };

  spaces: Array<{
    id: string;
    name: string;
    type: string;
    capacity: number | null;
    isActive: boolean;
    _count: {
      reservations: number;
      menuSections: number;
      galleryAlbums: number;
      news: number;
      reviews: number;
    };
  }>;

  analytics: {
    reservationsBySpace: Array<{
      space: string;
      count: number;
    }>;

    reservationsByStatus: Array<{
      status: string;
      count: number;
    }>;

    reviewsByRating: Array<{
      rating: number;
      count: number;
    }>;
  };

  recent: {
    reservations: Reservation[];
    contacts: Contact[];
    reviews: Review[];
    news: News[];
  };

  activity: ActivityItem[];
};

type Reservation = {
  id: string;
  reference: string;
  date: string;
  time: string;
  space: string;
  guests: number;
  name: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
};

type Contact = {
  id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  createdAt: string;
};

type Review = {
  id: string;
  name: string;
  rating: number;
  title: string | null;
  content: string;
  status: string;
  createdAt: string;
};

type News = {
  id: string;
  title: string;
  slug: string;
  status: string;
  publishedAt: string | null;
  createdAt: string;
};

type ActivityItem = {
  type: string;
  id: string;
  title: string;
  description?: string;
  createdAt: string;
};

/* ============================================================
   PAGE
============================================================ */

export default function AdminDashboardPage() {
  const [data, setData] =
    useState<DashboardData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const loadDashboard = useCallback(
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

        if (!response.ok) {
          throw new Error(
            "Impossible de charger le tableau de bord."
          );
        }

        const result =
          await response.json();

        if (!result.success) {
          throw new Error(
            result.message ||
              "Une erreur est survenue."
          );
        }

        setData(result);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Une erreur est survenue."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <div className="px-5 py-8 sm:px-7 lg:px-10">
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="max-w-md text-center">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#171716] text-white">
              <XCircle
                size={20}
                strokeWidth={1.5}
              />
            </div>

            <h1 className="text-[20px] font-medium tracking-[-0.02em]">
              Impossible de charger le tableau de bord
            </h1>

            <p className="mt-2 text-[13px] leading-6 text-black/45">
              {error ||
                "Les données du tableau de bord sont indisponibles."}
            </p>

            <button
              type="button"
              onClick={() =>
                loadDashboard()
              }
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[#171716] px-5 text-[11px] font-medium text-white transition hover:bg-black"
            >
              <RefreshCw
                size={14}
              />
              Réessayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  const {
    overview,
    spaces,
    recent,
    activity,
  } = data;

  const attentionCount =
    overview.reservations.pending +
    overview.contacts.new +
    overview.reviews.pending;

  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1600px]">
        {/* ==================================================
            HEADER
        ================================================== */}

        <header className="mb-9 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4A44B]" />

              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-black/40">
                Administration
              </span>
            </div>

            <h1 className="text-[32px] font-medium tracking-[-0.035em] text-[#171716] sm:text-[38px]">
              Bonjour.
            </h1>

            <p className="mt-2 max-w-xl text-[13px] leading-6 text-black/45">
              Voici ce qui se passe actuellement
              chez NUBI.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-[10px] uppercase tracking-[0.15em] text-black/30">
                Dernière actualisation
              </p>

              <p className="mt-1 text-[11px] text-black/50">
                {formatTime(
                  data.generatedAt
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                loadDashboard(true)
              }
              disabled={refreshing}
              className="flex h-10 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-medium text-black/60 transition hover:border-black/20 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={
                  refreshing
                    ? "animate-spin"
                    : ""
                }
              />
              Actualiser
            </button>
          </div>
        </header>

        {/* ==================================================
            TOP METRICS
        ================================================== */}

        <section className="grid gap-px overflow-hidden rounded-[18px] border border-black/[0.07] bg-black/[0.07] md:grid-cols-2 xl:grid-cols-4">
          <Metric
            label="Réservations aujourd'hui"
            value={
              overview.reservations.today
            }
            detail={`${overview.reservations.last30Days} sur les 30 derniers jours`}
            icon={CalendarDays}
          />

          <Metric
            label="En attente"
            value={
              overview.reservations.pending
            }
            detail="réservations à traiter"
            icon={Clock3}
            accent={
              overview.reservations.pending >
              0
            }
          />

          <Metric
            label="Messages"
            value={
              overview.contacts.new
            }
            detail="nouveaux contacts"
            icon={MessageSquare}
            accent={
              overview.contacts.new > 0
            }
          />

          <Metric
            label="Avis à modérer"
            value={
              overview.reviews.pending
            }
            detail={`${overview.reviews.published} avis publiés`}
            icon={Star}
            accent={
              overview.reviews.pending > 0
            }
          />
        </section>

        {/* ==================================================
            ATTENTION STRIP
        ================================================== */}

        {attentionCount > 0 && (
          <div className="mt-5 flex flex-col gap-3 rounded-[14px] border border-[#D4A44B]/20 bg-[#D4A44B]/[0.07] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D4A44B]/15 text-[#A27820]">
                <Activity
                  size={15}
                  strokeWidth={1.7}
                />
              </div>

              <div>
                <p className="text-[12px] font-medium text-black/75">
                  {attentionCount} élément
                  {attentionCount > 1
                    ? "s"
                    : ""}{" "}
                  demande
                  {attentionCount > 1
                    ? "nt"
                    : ""}{" "}
                  votre attention
                </p>

                <p className="mt-0.5 text-[11px] text-black/40">
                  Réservations, messages et
                  avis en attente.
                </p>
              </div>
            </div>

            <Link
              href="/admin/activity"
              className="inline-flex items-center gap-2 text-[11px] font-medium text-[#80611D] transition hover:text-black"
            >
              Voir l'activité
              <ArrowRight size={13} />
            </Link>
          </div>
        )}

        {/* ==================================================
            MAIN GRID
        ================================================== */}

        <div className="mt-7 grid gap-7 xl:grid-cols-[minmax(0,1.65fr)_minmax(330px,0.8fr)]">
          {/* ------------------------------------------------
              RESERVATIONS
          ------------------------------------------------ */}

          <section className="overflow-hidden rounded-[18px] border border-black/[0.07] bg-white">
            <SectionHeader
              eyebrow="Réservations"
              title="Dernières réservations"
              href="/admin/reservations"
              action="Tout voir"
            />

            {recent.reservations.length ===
            0 ? (
              <EmptyState
                icon={CalendarDays}
                text="Aucune réservation récente."
              />
            ) : (
              <div className="divide-y divide-black/[0.06]">
                {recent.reservations
                  .slice(0, 7)
                  .map((reservation) => (
                    <ReservationRow
                      key={reservation.id}
                      reservation={
                        reservation
                      }
                    />
                  ))}
              </div>
            )}
          </section>

          {/* ------------------------------------------------
              SPACES
          ------------------------------------------------ */}

          <section className="rounded-[18px] border border-black/[0.07] bg-[#171716] text-white">
            <div className="border-b border-white/[0.08] px-6 py-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-white/30">
                    NUBI
                  </p>

                  <h2 className="mt-2 text-[18px] font-medium tracking-[-0.02em]">
                    Vos espaces
                  </h2>
                </div>

                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.1] text-[#D4A44B]">
                  <Users
                    size={14}
                    strokeWidth={1.5}
                  />
                </div>
              </div>
            </div>

            <div className="divide-y divide-white/[0.07]">
              {spaces.map((space) => (
                <SpaceRow
                  key={space.id}
                  space={space}
                />
              ))}
            </div>

            <div className="border-t border-white/[0.08] px-6 py-5">
              <div className="grid grid-cols-2 gap-4">
                <MiniStat
                  label="Sections menu"
                  value={
                    overview.menu.sections
                  }
                />

                <MiniStat
                  label="Plats"
                  value={
                    overview.menu.items
                  }
                />

                <MiniStat
                  label="Albums"
                  value={
                    overview.gallery.albums
                  }
                />

                <MiniStat
                  label="Photos"
                  value={
                    overview.gallery.images
                  }
                />
              </div>
            </div>
          </section>
        </div>

        {/* ==================================================
            LOWER GRID
        ================================================== */}

        <div className="mt-7 grid gap-7 lg:grid-cols-2">
          {/* ------------------------------------------------
              ACTIVITY
          ------------------------------------------------ */}

          <section className="rounded-[18px] border border-black/[0.07] bg-white">
            <SectionHeader
              eyebrow="Journal"
              title="Activité récente"
              href="/admin/activity"
              action="Tout voir"
            />

            {activity.length === 0 ? (
              <EmptyState
                icon={Activity}
                text="Aucune activité récente."
              />
            ) : (
              <div className="px-6 py-2">
                {activity
                  .slice(0, 7)
                  .map((item, index) => (
                    <ActivityRow
                      key={`${item.type}-${item.id}`}
                      item={item}
                      last={
                        index ===
                        Math.min(
                          activity.length,
                          7
                        ) -
                          1
                      }
                    />
                  ))}
              </div>
            )}
          </section>

          {/* ------------------------------------------------
              REVIEWS / NEWS
          ------------------------------------------------ */}

          <section className="rounded-[18px] border border-black/[0.07] bg-white">
            <SectionHeader
              eyebrow="Contenu"
              title="À surveiller"
            />

            <div className="grid divide-y divide-black/[0.06] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              {/* Reviews */}

              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D4A44B]/10 text-[#A27820]">
                    <Star
                      size={16}
                      strokeWidth={1.5}
                    />
                  </div>

                  <span className="text-[28px] font-medium tracking-[-0.04em]">
                    {
                      overview.reviews
                        .published
                    }
                  </span>
                </div>

                <p className="mt-5 text-[12px] font-medium">
                  Avis publiés
                </p>

                <p className="mt-1 text-[11px] leading-5 text-black/40">
                  {
                    overview.reviews
                      .pending
                  }{" "}
                  en attente de modération
                </p>

                <Link
                  href="/admin/reviews"
                  className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-medium text-black/55 transition hover:text-black"
                >
                  Gérer les avis
                  <ChevronRight size={12} />
                </Link>
              </div>

              {/* News */}

              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.045] text-black/60">
                    <FileText
                      size={16}
                      strokeWidth={1.5}
                    />
                  </div>

                  <span className="text-[28px] font-medium tracking-[-0.04em]">
                    {
                      overview.news
                        .published
                    }
                  </span>
                </div>

                <p className="mt-5 text-[12px] font-medium">
                  Actualités publiées
                </p>

                <p className="mt-1 text-[11px] leading-5 text-black/40">
                  {overview.news.drafts}{" "}
                  brouillon
                  {overview.news.drafts >
                  1
                    ? "s"
                    : ""}{" "}
                  disponible
                  {overview.news.drafts >
                  1
                    ? "s"
                    : ""}
                </p>

                <Link
                  href="/admin/news"
                  className="mt-5 inline-flex items-center gap-1.5 text-[10px] font-medium text-black/55 transition hover:text-black"
                >
                  Gérer les actualités
                  <ChevronRight size={12} />
                </Link>
              </div>
            </div>
          </section>
        </div>

        {/* ==================================================
            QUICK ACTIONS
        ================================================== */}

        <section className="mt-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-black/30">
                Raccourcis
              </p>

              <h2 className="mt-1 text-[15px] font-medium tracking-[-0.015em]">
                Actions rapides
              </h2>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <QuickAction
              href="/admin/news"
              icon={FileText}
              title="Nouvelle actualité"
              description="Publier une actualité"
            />

            <QuickAction
              href="/admin/menus"
              icon={Utensils}
              title="Gérer les menus"
              description="Plats et sections"
            />

            <QuickAction
              href="/admin/galleries"
              icon={GalleryHorizontal}
              title="Gérer les galeries"
              description="Ajouter des images"
            />

            <QuickAction
              href="/admin/reservations"
              icon={CalendarDays}
              title="Réservations"
              description="Consulter les demandes"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

/* ============================================================
   METRIC
============================================================ */

function Metric({
  label,
  value,
  detail,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: number;
  detail: string;
  icon: typeof CalendarDays;
  accent?: boolean;
}) {
  return (
    <div className="bg-white px-5 py-5 sm:px-6">
      <div className="flex items-start justify-between">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.045] text-black/50">
          <Icon
            size={15}
            strokeWidth={1.5}
          />
        </div>

        {accent && value > 0 && (
          <span className="h-1.5 w-1.5 rounded-full bg-[#D4A44B]" />
        )}
      </div>

      <p className="mt-6 text-[30px] font-medium leading-none tracking-[-0.04em]">
        {value}
      </p>

      <p className="mt-3 text-[11px] font-medium text-black/70">
        {label}
      </p>

      <p className="mt-1 text-[10px] text-black/35">
        {detail}
      </p>
    </div>
  );
}

/* ============================================================
   SECTION HEADER
============================================================ */

function SectionHeader({
  eyebrow,
  title,
  href,
  action,
}: {
  eyebrow: string;
  title: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="flex items-end justify-between border-b border-black/[0.06] px-6 py-5">
      <div>
        <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-black/30">
          {eyebrow}
        </p>

        <h2 className="mt-1.5 text-[16px] font-medium tracking-[-0.02em]">
          {title}
        </h2>
      </div>

      {href && action && (
        <Link
          href={href}
          className="group flex items-center gap-1.5 text-[10px] font-medium text-black/40 transition hover:text-black"
        >
          {action}

          <ArrowRight
            size={12}
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
      )}
    </div>
  );
}

/* ============================================================
   RESERVATION ROW
============================================================ */

function ReservationRow({
  reservation,
}: {
  reservation: Reservation;
}) {
  return (
    <Link
      href={`/admin/reservations/${reservation.id}`}
      className="group flex items-center gap-4 px-6 py-4 transition hover:bg-black/[0.018]"
    >
      <div className="hidden w-[75px] shrink-0 sm:block">
        <p className="text-[11px] font-medium text-black/70">
          {formatDate(
            reservation.date
          )}
        </p>

        <p className="mt-0.5 text-[10px] text-black/35">
          {reservation.time}
        </p>
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#171716] text-[10px] font-medium text-white">
          {getInitials(
            reservation.name
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate text-[12px] font-medium text-black/75">
            {reservation.name}
          </p>

          <p className="mt-0.5 truncate text-[10px] text-black/35">
            {formatSpace(
              reservation.space
            )}{" "}
            · {reservation.guests} pers.
          </p>
        </div>
      </div>

      <StatusBadge
        status={reservation.status}
      />

      <ChevronRight
        size={14}
        className="shrink-0 text-black/20 transition-transform group-hover:translate-x-0.5 group-hover:text-black/50"
      />
    </Link>
  );
}

/* ============================================================
   SPACE ROW
============================================================ */

function SpaceRow({
  space,
}: {
  space: DashboardData["spaces"][number];
}) {
  return (
    <div className="px-6 py-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[12px] font-medium text-white/90">
            {space.name}
          </p>

          <p className="mt-1 text-[10px] text-white/35">
            {space.capacity
              ? `${space.capacity} places`
              : "Capacité non définie"}
          </p>
        </div>

        <span
          className={`h-1.5 w-1.5 rounded-full ${
            space.isActive
              ? "bg-[#D4A44B]"
              : "bg-white/20"
          }`}
        />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <DarkMiniStat
          label="Réserv."
          value={
            space._count.reservations
          }
        />

        <DarkMiniStat
          label="Menus"
          value={
            space._count.menuSections
          }
        />

        <DarkMiniStat
          label="Galeries"
          value={
            space._count.galleryAlbums
          }
        />
      </div>
    </div>
  );
}

/* ============================================================
   ACTIVITY ROW
============================================================ */

function ActivityRow({
  item,
  last,
}: {
  item: ActivityItem;
  last: boolean;
}) {
  return (
    <div className="relative flex gap-4 py-4">
      {!last && (
        <span className="absolute bottom-0 left-[5px] top-[27px] w-px bg-black/[0.07]" />
      )}

      <span className="relative mt-1.5 h-[11px] w-[11px] shrink-0 rounded-full border-[3px] border-white bg-[#D4A44B] ring-1 ring-black/[0.08]" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-col justify-between gap-1 sm:flex-row">
          <p className="text-[11px] font-medium text-black/70">
            {item.title}
          </p>

          <span className="shrink-0 text-[9px] text-black/30">
            {formatRelativeDate(
              item.createdAt
            )}
          </span>
        </div>

        {item.description && (
          <p className="mt-1 line-clamp-1 text-[10px] leading-5 text-black/35">
            {item.description}
          </p>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   QUICK ACTION
============================================================ */

function QuickAction({
  href,
  icon: Icon,
  title,
  description,
}: {
  href: string;
  icon: typeof FileText;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-[14px] border border-black/[0.07] bg-white p-4 transition duration-200 hover:-translate-y-0.5 hover:border-black/[0.13] hover:shadow-[0_10px_30px_rgba(0,0,0,0.04)]"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/[0.045] text-black/55 transition group-hover:bg-[#171716] group-hover:text-[#D4A44B]">
        <Icon
          size={16}
          strokeWidth={1.5}
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium text-black/75">
          {title}
        </p>

        <p className="mt-1 text-[9px] text-black/35">
          {description}
        </p>
      </div>

      <ArrowRight
        size={13}
        className="text-black/20 transition-transform group-hover:translate-x-0.5 group-hover:text-black/50"
      />
    </Link>
  );
}

/* ============================================================
   MINI STATS
============================================================ */

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div>
      <p className="text-[20px] font-medium tracking-[-0.04em]">
        {value}
      </p>

      <p className="mt-1 text-[9px] text-black/35">
        {label}
      </p>
    </div>
  );
}

function DarkMiniStat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div>
      <p className="text-[15px] font-medium tracking-[-0.03em] text-white/80">
        {value}
      </p>

      <p className="mt-1 text-[8px] uppercase tracking-[0.08em] text-white/25">
        {label}
      </p>
    </div>
  );
}

/* ============================================================
   STATUS
============================================================ */

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const config: Record<
    string,
    {
      label: string;
      className: string;
    }
  > = {
    PENDING: {
      label: "En attente",
      className:
        "bg-[#D4A44B]/10 text-[#8C681E]",
    },

    CONFIRMED: {
      label: "Confirmée",
      className:
        "bg-emerald-500/[0.08] text-emerald-700",
    },

    COMPLETED: {
      label: "Terminée",
      className:
        "bg-black/[0.05] text-black/50",
    },

    CANCELLED: {
      label: "Annulée",
      className:
        "bg-red-500/[0.07] text-red-700",
    },

    NO_SHOW: {
      label: "Absent",
      className:
        "bg-black/[0.05] text-black/45",
    },
  };

  const current =
    config[status] || {
      label: status,
      className:
        "bg-black/[0.05] text-black/45",
    };

  return (
    <span
      className={`hidden shrink-0 rounded-full px-2.5 py-1 text-[9px] font-medium sm:inline-flex ${current.className}`}
    >
      {current.label}
    </span>
  );
}

/* ============================================================
   EMPTY
============================================================ */

function EmptyState({
  icon: Icon,
  text,
}: {
  icon: typeof CalendarDays;
  text: string;
}) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/[0.04] text-black/30">
        <Icon
          size={17}
          strokeWidth={1.5}
        />
      </div>

      <p className="mt-4 text-[11px] text-black/35">
        {text}
      </p>
    </div>
  );
}

/* ============================================================
   SKELETON
============================================================ */

function DashboardSkeleton() {
  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1600px] animate-pulse">
        <div className="mb-9">
          <div className="h-3 w-24 rounded bg-black/[0.06]" />

          <div className="mt-4 h-10 w-48 rounded bg-black/[0.07]" />

          <div className="mt-3 h-3 w-72 rounded bg-black/[0.05]" />
        </div>

        <div className="grid gap-px overflow-hidden rounded-[18px] bg-black/[0.06] md:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map(
            (item) => (
              <div
                key={item}
                className="h-[175px] bg-white p-6"
              >
                <div className="h-8 w-8 rounded-full bg-black/[0.05]" />

                <div className="mt-7 h-8 w-14 rounded bg-black/[0.06]" />

                <div className="mt-4 h-3 w-32 rounded bg-black/[0.05]" />

                <div className="mt-2 h-2 w-24 rounded bg-black/[0.04]" />
              </div>
            )
          )}
        </div>

        <div className="mt-7 grid gap-7 xl:grid-cols-[1.65fr_0.8fr]">
          <div className="h-[480px] rounded-[18px] bg-white" />

          <div className="h-[480px] rounded-[18px] bg-[#171716]" />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   FORMATTERS
============================================================ */

function formatDate(
  value: string
) {
  return new Intl.DateTimeFormat(
    "fr-FR",
    {
      day: "2-digit",
      month: "short",
    }
  )
    .format(new Date(value))
    .replace(".", "");
}

function formatTime(
  value: string
) {
  return new Intl.DateTimeFormat(
    "fr-FR",
    {
      hour: "2-digit",
      minute: "2-digit",
    }
  ).format(new Date(value));
}

function formatRelativeDate(
  value: string
) {
  const date = new Date(value);
  const now = new Date();

  const diff =
    now.getTime() - date.getTime();

  const minutes = Math.floor(
    diff / 60000
  );

  if (minutes < 1) {
    return "À l'instant";
  }

  if (minutes < 60) {
    return `Il y a ${minutes} min`;
  }

  const hours = Math.floor(
    minutes / 60
  );

  if (hours < 24) {
    return `Il y a ${hours} h`;
  }

  const days = Math.floor(
    hours / 24
  );

  if (days === 1) {
    return "Hier";
  }

  if (days < 7) {
    return `Il y a ${days} j`;
  }

  return new Intl.DateTimeFormat(
    "fr-FR",
    {
      day: "2-digit",
      month: "short",
    }
  )
    .format(date)
    .replace(".", "");
}

function formatSpace(
  space: string
) {
  const values: Record<
    string,
    string
  > = {
    TERRASSE: "Terrasse",
    RESTAURANT: "Restaurant",
    BOITE: "La Boîte",
  };

  return (
    values[space] ||
    space
  );
}

function getInitials(
  name: string
) {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!parts.length) {
    return "?";
  }

  if (parts.length === 1) {
    return parts[0]
      .slice(0, 2)
      .toUpperCase();
  }

  return (
    parts[0][0] +
    parts[parts.length - 1][0]
  ).toUpperCase();
}
