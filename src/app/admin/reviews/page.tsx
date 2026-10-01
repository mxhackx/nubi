"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Clock,
  EyeOff,
  Loader2,
  MessageSquareQuote,
  RotateCcw,
  Star,
  Trash2,
} from "lucide-react";
import {
  adminFetch,
  errorMessage,
} from "@/app/admin/components/admin-api";
import {
  Chip,
  ConfirmDialog,
  EmptyState,
  Notice,
  PageHeader,
  StatGroup,
  type ChipTone,
} from "@/app/admin/components/admin-ui";
import { AdminButton } from "@/app/admin/components/admin-fields";

/* ------------------------------------------------------------------ */
/*  TYPES                                                              */
/*                                                                     */
/*  L'API renvoie des dates en ISO ; elles restent des chaînes ici,    */
/*  le temps de traitement est donc celui d'un simple Intl.DateTime-   */
/*  Format. Le fuseau est celui de Cotonou, comme sur le site public.  */
/* ------------------------------------------------------------------ */

type ReviewStatus = "PENDING" | "PUBLISHED" | "HIDDEN";

type Review = {
  id: string;
  name: string;
  rating: number | null;
  title: string | null;
  content: string;
  status: ReviewStatus;
  publishedAt: string | null;
  createdAt: string;
  image: { id: string; url: string; alt: string | null } | null;
  space: { id: string; name: string; type: string } | null;
};

const TIME_ZONE = "Africa/Porto-Novo";

const dateLabel = new Intl.DateTimeFormat("fr-FR", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const statusFilters: { value: ReviewStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "Tous" },
  { value: "PENDING", label: "En attente" },
  { value: "PUBLISHED", label: "Publiés" },
  { value: "HIDDEN", label: "Masqués" },
];

const spaceFilters: { value: string; label: string }[] = [
  { value: "", label: "Tous les espaces" },
  { value: "TERRASSE", label: "Terrasse" },
  { value: "RESTAURANT", label: "Restaurant" },
  { value: "BOITE", label: "Boîte de nuit" },
];

const statusChip: Record<
  ReviewStatus,
  { tone: ChipTone; label: string }
> = {
  PENDING: { tone: "warm", label: "En attente" },
  PUBLISHED: { tone: "calm", label: "Publié" },
  HIDDEN: { tone: "muted", label: "Masqué" },
};

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [counts, setCounts] = useState<Record<ReviewStatus, number>>({
    PENDING: 0,
    PUBLISHED: 0,
    HIDDEN: 0,
  });

  const [status, setStatus] = useState<ReviewStatus | "ALL">("ALL");
  const [space, setSpace] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Review | null>(null);
  const [deleting, setDeleting] = useState(false);

  /* La liste filtrée vient de l'API ; les compteurs viennent d'un
     second appel sans filtre, sinon ils suivraient le filtre et
     perdraient tout sens. */
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const query = new URLSearchParams();

    if (status !== "ALL") query.set("status", status);
    if (space) query.set("space", space);

    const suffix = query.size ? `?${query}` : "";

    try {
      const [filtered, all] = await Promise.all([
        adminFetch<{ reviews: Review[] }>(`/api/reviews${suffix}`),
        status === "ALL" && !space
          ? Promise.resolve(null)
          : adminFetch<{ reviews: Review[] }>("/api/reviews"),
      ]);

      setReviews(filtered.reviews ?? []);

      const source = all?.reviews ?? filtered.reviews ?? [];

      setCounts({
        PENDING: source.filter((r) => r.status === "PENDING").length,
        PUBLISHED: source.filter((r) => r.status === "PUBLISHED").length,
        HIDDEN: source.filter((r) => r.status === "HIDDEN").length,
      });
    } catch (cause) {
      setError(errorMessage(cause));
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [status, space]);

  useEffect(() => {
    (async () => {
      await load();
    })();
  }, [load]);

  async function changeStatus(review: Review, next: ReviewStatus) {
    setPendingId(review.id);
    setError(null);

    try {
      await adminFetch(`/api/reviews/${review.id}`, {
        method: "PATCH",
        body: { status: next },
      });

      setReviews((current) =>
        current.map((item) =>
          item.id === review.id ? { ...item, status: next } : item
        )
      );

      setCounts((current) => ({
        ...current,
        [review.status]: Math.max(0, current[review.status] - 1),
        [next]: current[next] + 1,
      }));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPendingId(null);
    }
  }

  /* La note est une saisie de l'équipe : un avis importé sans étoiles ne
     serait pas créditant, et l'accueil n'affiche que les avis notés. */
  async function changeRating(review: Review, rating: number) {
    if (review.rating === rating) return;

    setPendingId(review.id);
    setError(null);

    try {
      await adminFetch(`/api/reviews/${review.id}`, {
        method: "PATCH",
        body: { rating },
      });

      setReviews((current) =>
        current.map((item) =>
          item.id === review.id ? { ...item, rating } : item
        )
      );
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setPendingId(null);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;

    setDeleting(true);
    setError(null);

    try {
      await adminFetch(`/api/reviews/${toDelete.id}`, {
        method: "DELETE",
      });

      setReviews((current) => current.filter((r) => r.id !== toDelete.id));
      setCounts((current) => ({
        ...current,
        [toDelete.status]: Math.max(0, current[toDelete.status] - 1),
      }));
      setToDelete(null);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setDeleting(false);
    }
  }

  /* La recherche reste côté client : l'API n'expose pas de paramètre
     `q` pour les avis, et un avis est un texte court qu'on parcourt
     sans coût. */
  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();

    if (!needle) return reviews;

    return reviews.filter((review) =>
      `${review.name} ${review.title ?? ""} ${review.content}`
        .toLowerCase()
        .includes(needle)
    );
  }, [reviews, search]);

  return (
    <div className="pb-20">
      <PageHeader
        eyebrow="Modération"
        title="Avis clients"
        description="Publiez, masquez ou supprimez les avis laissés pour la terrasse, le restaurant et la boîte de nuit. Attribuez une note : seuls les avis notés apparaissent sur la page d'accueil."
      />

      <StatGroup
        items={[
          { label: "En attente", value: counts.PENDING },
          { label: "Publiés", value: counts.PUBLISHED },
          { label: "Masqués", value: counts.HIDDEN },
          {
            label: "Total",
            value: counts.PENDING + counts.PUBLISHED + counts.HIDDEN,
          },
        ]}
      />

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {statusFilters.map((filter) => {
            const active = status === filter.value;

            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatus(filter.value)}
                aria-pressed={active}
                className={`h-9 px-4 text-[11px] font-medium transition ${
                  active
                    ? "bg-encre text-blanc"
                    : "border border-encre/20 bg-white text-encre/70 hover:border-encre/20 hover:text-encre"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <select
          value={space}
          onChange={(event) => setSpace(event.target.value)}
          aria-label="Filtrer par espace"
          className="h-9 border border-encre/20 bg-white px-4 text-[11px] text-encre/70 outline-none transition focus:border-encre/20"
        >
          {spaceFilters.map((filter) => (
            <option key={filter.value} value={filter.value}>
              {filter.label}
            </option>
          ))}
        </select>

        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Rechercher un avis"
          aria-label="Rechercher dans les avis"
          className="h-9 min-w-[200px] flex-1 border border-encre/20 bg-white px-4 text-[12px] text-encre/85 outline-none transition placeholder:text-encre/60 focus:border-encre/20"
        />
      </div>

      {error && (
        <div className="mt-6">
          <Notice tone="error" onDismiss={() => setError(null)}>
            {error}
          </Notice>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {loading && (
          <div className="flex items-center gap-3 px-1 py-10 text-[12px] text-encre/60">
            <Loader2 size={15} className="animate-spin" />
            Chargement des avis…
          </div>
        )}

        {!loading && visible.length === 0 && (
          <EmptyState
            icon={MessageSquareQuote}
            title="Aucun avis dans cette vue"
            text="Modifiez le filtre de statut ou d'espace, ou attendez le premier retour d'un client."
          />
        )}

        {!loading &&
          visible.map((review) => {
            const busy = pendingId === review.id;
            const chip = statusChip[review.status];

            return (
              <article
                key={review.id}
                className="border border-encre/20 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start gap-5">
                  {review.image?.url && (
                    <img
                      src={review.image.url}
                      alt={review.image.alt ?? ""}
                      loading="lazy"
                      className="h-[72px] w-[100px] shrink-0 object-cover"
                    />
                  )}

                  <div className="min-w-[220px] flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-encre">
                        {review.name}
                      </h2>

                      <span
                        className="flex items-center gap-0.5"
                        role="group"
                        aria-label={`Note de ${review.name}`}
                        title={
                          review.rating === null
                            ? "Sans note — masqué sur l'accueil"
                            : `${review.rating} sur 5`
                        }
                      >
                        {Array.from({ length: 5 }, (_, index) => {
                          const rating = index + 1;

                          return (
                            <button
                              key={rating}
                              type="button"
                              disabled={busy}
                              onClick={() => changeRating(review, rating)}
                              aria-label={`${rating} étoile${
                                rating > 1 ? "s" : ""
                              }`}
                              aria-pressed={review.rating === rating}
                              className="p-0.5 transition disabled:opacity-40"
                            >
                              <Star
                                size={14}
                                className={
                                  review.rating !== null &&
                                  index < review.rating
                                    ? "fill-violet text-violet"
                                    : "text-encre/25 hover:text-violet"
                                }
                              />
                            </button>
                          );
                        })}
                      </span>

                      <Chip tone={chip.tone}>{chip.label}</Chip>

                      {review.space && (
                        <Chip tone="muted">{review.space.name}</Chip>
                      )}
                    </div>

                    {review.title && (
                      <p className="mt-2 text-[13px] font-medium text-encre/85">
                        {review.title}
                      </p>
                    )}

                    <p className="mt-2 text-[13px] leading-6 text-encre/70">
                      {review.content}
                    </p>

                    <p className="mt-3 text-[10px] uppercase tracking-[0.14em] text-encre/60">
                      Reçu le {dateLabel.format(new Date(review.createdAt))}
                      {review.publishedAt &&
                        ` · publié le ${dateLabel.format(
                          new Date(review.publishedAt)
                        )}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {review.status !== "PUBLISHED" && (
                      <AdminButton
                        size="sm"
                        disabled={busy}
                        onClick={() => changeStatus(review, "PUBLISHED")}
                      >
                        <Check size={14} className="mr-1.5" />
                        Publier
                      </AdminButton>
                    )}

                    {review.status !== "HIDDEN" && (
                      <AdminButton
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => changeStatus(review, "HIDDEN")}
                      >
                        <EyeOff size={14} className="mr-1.5" />
                        Masquer
                      </AdminButton>
                    )}

                    {review.status !== "PENDING" && (
                      <AdminButton
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => changeStatus(review, "PENDING")}
                      >
                        <RotateCcw size={14} className="mr-1.5" />
                        En attente
                      </AdminButton>
                    )}

                    <AdminButton
                      variant="danger"
                      size="sm"
                      disabled={busy}
                      onClick={() => setToDelete(review)}
                    >
                      <Trash2 size={14} />
                      <span className="sr-only">Supprimer</span>
                    </AdminButton>
                  </div>
                </div>
              </article>
            );
          })}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer cet avis"
        description="L'avis disparaît définitivement de la base et du site."
        details={
          toDelete ? (
            <p className="text-[12px] leading-5 text-encre/70">
              {toDelete.name} — «&nbsp;
              {toDelete.content.slice(0, 140)}
              {toDelete.content.length > 140 ? "…" : ""}&nbsp;»
            </p>
          ) : null
        }
        busy={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />

      {!loading && visible.length > 0 && (
        <p className="mt-6 flex items-center gap-2 text-[11px] text-encre/60">
          <Clock size={13} />
          {visible.length} avis affiché{visible.length > 1 ? "s" : ""}.
        </p>
      )}
    </div>
  );
}
