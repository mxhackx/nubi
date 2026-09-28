"use client";

import {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Check,
  CheckCheck,
  ClipboardList,
  Clock3,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Users,
  X,
  XCircle,
} from "lucide-react";
import {
  adminFetch,
  errorMessage,
} from "@/app/admin/components/admin-api";
import {
  AdminButton,
  IconButton,
  Select,
  TextInput,
} from "@/app/admin/components/admin-fields";
import {
  Chip,
  ConfirmDialog,
  EmptyState,
  Modal,
  Notice,
  PageHeader,
  StatGroup,
  useFlash,
} from "@/app/admin/components/admin-ui";

/* ============================================================
   TYPES — projections de /api/reservations
============================================================ */

type ReservationRow = {
  id: string;
  reference: string | null;
  date: string | null;
  time: string | null;
  space: string | null;
  spaceId: string | null;
  spaceRelation: {
    id: string;
    name: string;
    type: string;
  } | null;
  guests: number | null;
  name: string | null;
  email: string | null;
  telephone: string | null;
  occasion: string | null;
  notes: string | null;
  depositAmount: number | null;
  currency: string | null;
  paymentStatus: string | null;
  fedapayTransactionId: string | null;
  status: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

type ReservationsPayload = {
  reservations: ReservationRow[];
};

type SpaceRow = {
  id: string;
  name: string;
  type: string;
  _count?: {
    reservations?: number;
  };
};

type SpacesPayload = { spaces: SpaceRow[] };

/* ============================================================
   RÉFÉRENTIELS — les valeurs que l'API accepte vraiment
============================================================ */

const STATUS_ORDER = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
] as const;

type ChipTone = "neutral" | "gold" | "muted" | "danger";

type StatusMeta = {
  label: string;
  tone: ChipTone;
  dot: string;
};

const STATUS_META: Record<string, StatusMeta> = {
  PENDING: {
    label: "En attente",
    tone: "gold",
    dot: "bg-[#D4A44B]",
  },
  CONFIRMED: {
    label: "Confirmée",
    tone: "neutral",
    dot: "bg-[#18382D]",
  },
  COMPLETED: {
    label: "Terminée",
    tone: "muted",
    dot: "bg-black/25",
  },
  CANCELLED: {
    label: "Annulée",
    tone: "danger",
    dot: "bg-[#A9444E]",
  },
  NO_SHOW: {
    label: "Non venu",
    tone: "danger",
    dot: "bg-[#A9444E]",
  },
};

const PAYMENT_ORDER = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
] as const;

const PAYMENT_META: Record<string, StatusMeta> = {
  PENDING: {
    label: "Paiement en attente",
    tone: "muted",
    dot: "bg-black/25",
  },
  PAID: {
    label: "Payé",
    tone: "gold",
    dot: "bg-[#18382D]",
  },
  FAILED: {
    label: "Échec de paiement",
    tone: "danger",
    dot: "bg-[#A9444E]",
  },
  REFUNDED: {
    label: "Remboursé",
    tone: "neutral",
    dot: "bg-[#F1C75B]",
  },
};

const SPACE_ORDER = ["RESTAURANT", "TERRASSE", "BOITE"] as const;

/* Noms de la maison, utilisés si /api/spaces ne répond pas. */
const SPACE_LABELS: Record<string, string> = {
  RESTAURANT: "La table",
  TERRASSE: "La terrasse",
  BOITE: "La nuit",
};

function metaFor(
  table: Record<string, StatusMeta>,
  value: string | null | undefined,
  fallbackLabel: string
): StatusMeta {
  const known =
    value === null || value === undefined
      ? undefined
      : table[value];

  if (known) {
    return known;
  }

  return {
    label: value?.trim() || fallbackLabel,
    tone: "muted",
    dot: "bg-black/25",
  };
}

function statusMeta(value: string | null | undefined) {
  return metaFor(
    STATUS_META,
    value,
    "Statut inconnu"
  );
}

function paymentMeta(value: string | null | undefined) {
  return metaFor(
    PAYMENT_META,
    value,
    "Paiement inconnu"
  );
}

function spaceLabel(row: ReservationRow) {
  const name = row.spaceRelation?.name?.trim();

  if (name) {
    return name;
  }

  const key = row.space?.trim().toUpperCase();

  return (key && SPACE_LABELS[key]) ?? "Espace inconnu";
}

/* ============================================================
   FORMATAGE — aucune colonne non vide n'est garantie
============================================================ */

const dayFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const longDayFormatter = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "2-digit",
  month: "long",
  year: "numeric",
});

const clockFormatter = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
});

function parseDate(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function text(value: string | null | undefined) {
  const clean = value?.trim();

  return clean && clean.length > 0 ? clean : null;
}

function formatDay(value: string | null | undefined) {
  const date = parseDate(value);

  return date ? dayFormatter.format(date) : null;
}

function formatLongDay(value: string | null | undefined) {
  const date = parseDate(value);

  if (!date) {
    return null;
  }

  const label = longDayFormatter.format(date);

  return label.charAt(0).toUpperCase() + label.slice(1);
}

function formatStamp(value: string | null | undefined) {
  const date = parseDate(value);

  if (!date) {
    return null;
  }

  return `${dayFormatter.format(date)} à ${clockFormatter.format(date)}`;
}

function formatTime(value: string | null | undefined) {
  const clean = text(value);

  if (!clean) {
    return null;
  }

  /* time est une colonne texte libre ("20:30", "20h30"…) : on
     n'essaie pas de la repasser par Date. */
  return clean;
}

function formatGuests(value: number | null | undefined) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }

  return `${value} ${value > 1 ? "personnes" : "personne"}`;
}

function formatAmount(
  amount: number | null | undefined,
  currency: string | null | undefined
) {
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount)
  ) {
    return null;
  }

  const number = new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(amount);

  const code = text(currency)?.toUpperCase() ?? "XOF";

  try {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: code,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    /* Un code de devise inconnu ne doit pas vider la cellule. */
    return `${number} ${code}`;
  }
}

function localDay(offsetDays = 0) {
  const now = new Date();

  now.setHours(12, 0, 0, 0);
  now.setDate(now.getDate() + offsetDays);

  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}

function isToday(value: string | null | undefined) {
  const date = parseDate(value);

  if (!date) {
    return false;
  }

  const now = new Date();

  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

/* ============================================================
   TRANSITIONS
============================================================ */

type ActionKind =
  | "confirm"
  | "complete"
  | "cancel"
  | "noShow";

/* Les routes de transition refusent CANCELLED et COMPLETED :
   on masque plutôt que de prendre un 400. */
function canRun(row: ReservationRow, kind: ActionKind) {
  const status = row.status;

  if (kind === "confirm") {
    return status === "PENDING" || status === "NO_SHOW";
  }

  if (kind === "complete") {
    return status === "PENDING" || status === "CONFIRMED";
  }

  if (kind === "cancel") {
    return (
      status !== "CANCELLED" && status !== "COMPLETED"
    );
  }

  return status !== "NO_SHOW";
}

function actionCopy(kind: ActionKind, row: ReservationRow) {
  const client = text(row.name) ?? "ce client";
  const when = formatDay(row.date) ?? "date inconnue";
  const place = spaceLabel(row);

  if (kind === "confirm") {
    return {
      title: "Confirmer la réservation",
      description: `La réservation de ${client}, le ${when} à ${place}, passe en confirmée.`,
      confirmLabel: "Confirmer",
      success: `Réservation de ${client} confirmée.`,
    };
  }

  if (kind === "complete") {
    return {
      title: "Marquer comme terminée",
      description: `La soirée de ${client}, le ${when} à ${place}, est close.`,
      confirmLabel: "Terminer",
      success: `Réservation de ${client} marquée terminée.`,
    };
  }

  if (kind === "cancel") {
    return {
      title: "Annuler la réservation",
      description: `La réservation de ${client}, le ${when} à ${place}, sera annulée.`,
      details:
        "Une réservation annulée ne peut plus être confirmée. Le client n'est pas averti automatiquement.",
      confirmLabel: "Annuler la réservation",
      success: `Réservation de ${client} annulée.`,
    };
  }

  return {
    title: "Marquer « non venu »",
    description: `${client} n'est pas venu le ${when} à ${place}.`,
    details:
      "À n'utiliser que si la table a été tenue sans le client. Elle reste confirmable ensuite.",
    confirmLabel: "Marquer non venu",
    success: `Réservation de ${client} marquée non venue.`,
  };
}

/* ============================================================
   PAGE
============================================================ */

export default function AdminReservationsPage() {
  const [loaded, setLoaded] = useState<ReservationRow[]>([]);
  /* Les totaux viennent d'un appel sans filtre : les statistiques et
     les compteurs des pastilles ne doivent pas suivre la sélection. */
  const [totals, setTotals] = useState<ReservationRow[]>([]);
  const [spaces, setSpaces] = useState<SpaceRow[]>([]);

  const [statusFilter, setStatusFilter] = useState("all");
  const [spaceFilter, setSpaceFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [query, setQuery] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [detailId, setDetailId] = useState<string | null>(null);
  const [detail, setDetail] =
    useState<ReservationRow | null>(null);

  const [action, setAction] = useState<{
    kind: ActionKind;
    row: ReservationRow;
  } | null>(null);
  const [acting, setActing] = useState(false);

  const flash = useFlash();

  /* ----------------------------------------------------------
      CHARGEMENT
  ---------------------------------------------------------- */

  const load = useCallback(
    async (mode: "initial" | "refresh" = "initial") => {
      if (mode === "refresh") {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setLoadError(null);

      try {
        const params = new URLSearchParams();

        if (statusFilter !== "all") {
          params.set("status", statusFilter);
        }

        if (spaceFilter !== "all") {
          params.set("space", spaceFilter);
        }

        if (paymentFilter !== "all") {
          params.set("paymentStatus", paymentFilter);
        }

        if (from) {
          params.set("from", from);
        }

        if (to) {
          params.set("to", to);
        }

        const search = params.toString();

        if (search === "") {
          const payload = await adminFetch<ReservationsPayload>(
            "/api/reservations"
          );

          const rows = payload.reservations ?? [];

          setLoaded(rows);
          setTotals(rows);
        } else {
          const [filtered, all] =
            await Promise.all([
              adminFetch<ReservationsPayload>(
                `/api/reservations?${search}`
              ),
              adminFetch<ReservationsPayload>(
                "/api/reservations"
              ),
            ]);

          setLoaded(filtered.reservations ?? []);
          setTotals(all.reservations ?? []);
        }
      } catch (error) {
        setLoadError(errorMessage(error));
        setLoaded([]);
        setTotals([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter, spaceFilter, paymentFilter, from, to]
  );

  useEffect(() => {
    adminFetch<SpacesPayload>("/api/spaces")
      .then((payload) => setSpaces(payload.spaces ?? []))
      .catch(() => setSpaces([]));
  }, []);

  useEffect(() => {
    void load("initial");
  }, [load]);

  /* ----------------------------------------------------------
      RECHERCHE — le GET ne filtre pas côté texte
  ---------------------------------------------------------- */

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();

    if (!needle) {
      return loaded;
    }

    return loaded.filter((row) => {
      const haystack = [
        row.name,
        row.email,
        row.telephone,
        row.reference,
        row.occasion,
        row.notes,
        row.spaceRelation?.name,
      ]
        .filter((value): value is string =>
          typeof value === "string"
        )
        .join(" ")
        .toLowerCase();

      return haystack.includes(needle);
    });
  }, [loaded, query]);

  const stats = useMemo(() => {
    const byStatus = (status: string) =>
      totals.filter((row) => row.status === status).length;

    return {
      total: totals.length,
      today: totals.filter((row) => isToday(row.date))
        .length,
      pending: byStatus("PENDING"),
      confirmed: byStatus("CONFIRMED"),
      completed: byStatus("COMPLETED"),
      cancelled: byStatus("CANCELLED"),
      noShow: byStatus("NO_SHOW"),
      paid: totals.filter(
        (row) => row.paymentStatus === "PAID"
      ).length,
    };
  }, [totals]);

  const spaceChips = useMemo(() => {
    return SPACE_ORDER.map((type) => {
      const known = spaces.find(
        (space) => space.type === type
      );

      return {
        value: type,
        label:
          text(known?.name) ?? SPACE_LABELS[type] ?? type,
        count: known?._count?.reservations,
      };
    });
  }, [spaces]);

  const filtersActive =
    statusFilter !== "all" ||
    spaceFilter !== "all" ||
    paymentFilter !== "all" ||
    from !== "" ||
    to !== "" ||
    query.trim() !== "";

  const detailRow = useMemo(() => {
    if (!detailId) {
      return null;
    }

    return (
      loaded.find((row) => row.id === detailId) ??
      totals.find((row) => row.id === detailId) ??
      detail
    );
  }, [detailId, loaded, totals, detail]);

  /* ----------------------------------------------------------
      ACTIONS
  ---------------------------------------------------------- */

  async function runAction(
    kind: ActionKind,
    row: ReservationRow
  ) {
    setActing(true);
    setBusyId(row.id);

    try {
      if (kind === "noShow") {
        /* NO_SHOW n'est atteignable que par le PATCH générique. */
        await adminFetch(`/api/reservations/${row.id}`, {
          method: "PATCH",
          body: { status: "NO_SHOW" },
        });
      } else {
        /* Les routes de transition sont en POST et ignorent le corps. */
        await adminFetch(
          `/api/reservations/${row.id}/${kind}`,
          { method: "POST" }
        );
      }

      await load("refresh");

      flash.setSuccess(actionCopy(kind, row).success);
      setAction(null);
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setActing(false);
      setBusyId(null);
    }
  }

  /* ----------------------------------------------------------
      RENDU
  ---------------------------------------------------------- */

  if (loading) {
    return <ReservationsSkeleton />;
  }

  if (loadError) {
    return (
      <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
        <div className="mx-auto flex min-h-[50vh] w-full max-w-[720px] flex-col items-center justify-center text-center">
          <h1 className="text-[22px] font-semibold tracking-[-0.03em]">
            {"Les réservations n'ont pas pu être chargées"}
          </h1>

          <div className="mt-4 w-full text-left">
            <Notice tone="error">{loadError}</Notice>
          </div>

          <button
            type="button"
            onClick={() => void load("initial")}
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-noir px-5 text-[11px] font-semibold text-ivoire"
          >
            <RefreshCw size={14} />
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const copy = action
    ? actionCopy(action.kind, action.row)
    : null;

  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-[1500px]">
        <PageHeader
          eyebrow={
            <>
              <ClipboardList
                size={13}
                strokeWidth={1.7}
              />

              <span>Administration</span>

              <span>/</span>

              <span>Réservations</span>
            </>
          }
          title="Les réservations"
          description="Les demandes reçues pour La table, La terrasse et La nuit. On confirme, on termine, on annule — la caisse suit le paiement de la caution."
          actions={
            <AdminButton
              variant="outline"
              onClick={() => void load("refresh")}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "animate-spin" : ""}
              />
              Actualiser
            </AdminButton>
          }
        />

        <StatGroup
          items={[
            {
              label: "Réservations",
              value: stats.total,
              detail: `${stats.today} aujourd'hui`,
            },
            {
              label: "En attente",
              value: stats.pending,
              detail: "à confirmer",
            },
            {
              label: "Confirmées",
              value: stats.confirmed,
              detail: `${stats.completed} terminées`,
            },
            {
              label: "Annulées",
              value: stats.cancelled,
              detail: `${stats.noShow} non venus · ${stats.paid} caution${stats.paid > 1 ? "s" : ""} payée${stats.paid > 1 ? "s" : ""}`,
            },
          ]}
        />

        {/* ------------------------------------------------------
            FILTRES
        ------------------------------------------------------ */}

        <div className="flex flex-col gap-4 border-b border-black/[0.07] py-5">
          <div className="flex gap-2 overflow-x-auto">
            <FilterPill
              active={statusFilter === "all"}
              onClick={() => setStatusFilter("all")}
              label="Tous les statuts"
              count={stats.total}
            />

            {STATUS_ORDER.map((status) => (
              <FilterPill
                key={status}
                active={statusFilter === status}
                onClick={() => setStatusFilter(status)}
                label={STATUS_META[status].label}
                count={totals.filter(
                  (row) => row.status === status
                ).length}
              />
            ))}
          </div>

          <div className="flex gap-2 overflow-x-auto">
            <FilterPill
              active={spaceFilter === "all"}
              onClick={() => setSpaceFilter("all")}
              label="Tous les espaces"
            />

            {spaceChips.map((space) => (
              <FilterPill
                key={space.value}
                active={spaceFilter === space.value}
                onClick={() => setSpaceFilter(space.value)}
                label={space.label}
                count={space.count}
              />
            ))}
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
            <div className="relative w-full lg:max-w-[340px]">
              <Search
                size={16}
                strokeWidth={1.7}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black/30"
              />

              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nom, email, téléphone, référence…"
                className="h-10 w-full rounded-full border border-black/[0.08] bg-white pl-10 pr-10 text-[12px] outline-none transition placeholder:text-black/30 focus:border-black/20"
              />

              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Effacer la recherche"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-black/30 transition hover:text-black/60"
                >
                  <X size={15} strokeWidth={1.8} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <LabeledInput
                label="Du"
                value={from}
                onChange={setFrom}
              />

              <LabeledInput
                label="Au"
                value={to}
                onChange={setTo}
              />

              <button
                type="button"
                onClick={() => {
                  setFrom(localDay());
                  setTo(localDay());
                }}
                className="h-10 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-semibold text-black/55 transition hover:border-black/20 hover:text-black"
              >
                {"Aujourd'hui"}
              </button>

              <div className="w-[190px]">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40">
                  Paiement
                </p>

                <Select
                  value={paymentFilter}
                  onChange={(event) =>
                    setPaymentFilter(event.target.value)
                  }
                >
                  <option value="all">Tous</option>

                  {PAYMENT_ORDER.map((payment) => (
                    <option
                      key={payment}
                      value={payment}
                    >
                      {PAYMENT_META[payment].label}
                    </option>
                  ))}
                </Select>
              </div>

              {filtersActive && (
                <AdminButton
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStatusFilter("all");
                    setSpaceFilter("all");
                    setPaymentFilter("all");
                    setFrom("");
                    setTo("");
                    setQuery("");
                  }}
                >
                  <X size={14} strokeWidth={1.8} />
                  Réinitialiser
                </AdminButton>
              )}
            </div>
          </div>

          <p className="text-[10px] leading-5 text-black/35">
            {
              "La recherche s'applique à la liste affichée : l'API ne filtre pas côté texte. Les compteurs des pastilles portent sur l'ensemble des réservations."
            }
          </p>
        </div>

        {flash.flash && (
          <div className="mt-5">
            <Notice
              tone={flash.flash.tone}
              onDismiss={flash.clear}
            >
              {flash.flash.text}
            </Notice>
          </div>
        )}

        {/* ------------------------------------------------------
            LISTE
        ------------------------------------------------------ */}

        {rows.length === 0 ? (
          <div className="mt-7 rounded-[18px] border border-black/[0.07] bg-white">
            <EmptyState
              icon={ClipboardList}
              title={
                filtersActive
                  ? "Aucune réservation avec ces filtres"
                  : "Aucune réservation"
              }
              text={
                filtersActive
                  ? "Aucune demande ne correspond à la sélection en cours. Élargissez la période ou retirez un filtre."
                  : "Les demandes reçues par le site apparaîtront ici, par date de soirée décroissante côté API."
              }
              action={
                filtersActive ? (
                  <AdminButton
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setStatusFilter("all");
                      setSpaceFilter("all");
                      setPaymentFilter("all");
                      setFrom("");
                      setTo("");
                      setQuery("");
                    }}
                  >
                    Tout afficher
                  </AdminButton>
                ) : null
              }
            />
          </div>
        ) : (
          <div className="mt-7">
            <div className="hidden grid-cols-[minmax(0,1.5fr)_170px_minmax(0,0.9fr)_150px_160px_132px] gap-4 border-b border-black/[0.07] px-2 pb-3 lg:grid">
              {["Client", "Créneau", "Espace", "Statut", "Paiement", "Actions"].map(
                (label) => (
                  <p
                    key={label}
                    className={`text-[9px] font-medium uppercase tracking-[0.25em] text-black/30 ${
                      label === "Actions" ? "text-right" : ""
                    }`}
                  >
                    {label}
                  </p>
                )
              )}
            </div>

            <div className="divide-y divide-black/[0.06]">
              {rows.map((row) => {
                const status = statusMeta(row.status);
                const payment = paymentMeta(row.paymentStatus);
                const busy = busyId === row.id;

                const actions = (["confirm", "complete", "cancel"] as const).filter(
                  (kind) => canRun(row, kind)
                );

                return (
                  <div
                    key={row.id}
                    className="grid gap-4 px-2 py-5 transition hover:bg-black/[0.012] lg:grid-cols-[minmax(0,1.5fr)_170px_minmax(0,0.9fr)_150px_160px_132px] lg:items-center"
                  >
                    {/* Client */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDetail(row);
                            setDetailId(row.id);
                          }}
                          className="truncate text-[14px] font-semibold tracking-[-0.02em] transition hover:text-or"
                        >
                          {text(row.name) ?? "Client non nommé"}
                        </button>

                        {busy && (
                          <Loader2
                            size={13}
                            className="animate-spin text-black/25"
                          />
                        )}
                      </div>

                      <p className="mt-1 truncate text-[11px] text-black/40">
                        {text(row.email) ?? "email inconnu"}
                        {text(row.telephone)
                          ? ` · ${row.telephone}`
                          : ""}
                      </p>

                      <p className="mt-1 font-mono text-[10px] text-black/25">
                        {text(row.reference) ??
                          "référence indisponible"}
                      </p>
                    </div>

                    {/* Créneau */}
                    <div>
                      <MobileLabel>Créneau</MobileLabel>

                      <p className="text-[12px] font-medium text-black/70">
                        {formatDay(row.date) ?? "date inconnue"}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-black/40">
                        <span className="inline-flex items-center gap-1">
                          <Clock3
                            size={10}
                            strokeWidth={1.7}
                          />
                          {formatTime(row.time) ?? "—"}
                        </span>

                        <span className="inline-flex items-center gap-1">
                          <Users
                            size={10}
                            strokeWidth={1.7}
                          />
                          {formatGuests(row.guests) ??
                            "convives inconnus"}
                        </span>
                      </div>
                    </div>

                    {/* Espace */}
                    <div>
                      <MobileLabel>Espace</MobileLabel>

                      <p className="text-[12px] text-black/60">
                        {spaceLabel(row)}
                      </p>

                      {text(row.occasion) && (
                        <p className="mt-1 truncate text-[10px] text-black/35">
                          {row.occasion}
                        </p>
                      )}
                    </div>

                    {/* Statut */}
                    <div>
                      <MobileLabel>Statut</MobileLabel>

                      <Chip tone={status.tone}>
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                        />
                        {status.label}
                      </Chip>

                      <p className="mt-1.5 text-[10px] text-black/30">
                        Reçue le{" "}
                        {formatStamp(row.createdAt) ?? "date inconnue"}
                      </p>
                    </div>

                    {/* Paiement */}
                    <div>
                      <MobileLabel>Paiement</MobileLabel>

                      <Chip tone={payment.tone}>
                        {payment.label}
                      </Chip>

                      <p className="mt-1.5 text-[10px] text-black/35">
                        {formatAmount(
                          row.depositAmount,
                          row.currency
                        ) ?? "caution non saisie"}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 lg:justify-end">
                      <IconButton
                        label="Voir le détail"
                        disabled={busy}
                        onClick={() => {
                          setDetail(row);
                          setDetailId(row.id);
                        }}
                      >
                        <Eye size={14} strokeWidth={1.7} />
                      </IconButton>

                      {actions.includes("confirm") && (
                        <IconButton
                          label="Confirmer la réservation"
                          tone="gold"
                          disabled={busy}
                          onClick={() =>
                            setAction({
                              kind: "confirm",
                              row,
                            })
                          }
                        >
                          <Check size={14} strokeWidth={2} />
                        </IconButton>
                      )}

                      {actions.includes("complete") && (
                        <IconButton
                          label="Marquer comme terminée"
                          disabled={busy}
                          onClick={() =>
                            setAction({
                              kind: "complete",
                              row,
                            })
                          }
                        >
                          <CheckCheck
                            size={14}
                            strokeWidth={1.7}
                          />
                        </IconButton>
                      )}

                      {actions.includes("cancel") && (
                        <IconButton
                          label="Annuler la réservation"
                          tone="danger"
                          disabled={busy}
                          onClick={() =>
                            setAction({
                              kind: "cancel",
                              row,
                            })
                          }
                        >
                          <XCircle
                            size={14}
                            strokeWidth={1.7}
                          />
                        </IconButton>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col gap-1 border-t border-black/[0.07] pt-5 text-[11px] text-black/35 sm:flex-row sm:items-center sm:justify-between">
              <p>
                {rows.length}
                {" "}
                {rows.length > 1
                  ? "réservations affichées"
                  : "réservation affichée"}
                {filtersActive
                  ? ` sur ${totals.length} au total`
                  : ""}
              </p>

              <p>{"L'API renvoie la liste complète, sans pagination."}</p>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------
            DÉTAIL
        ------------------------------------------------------ */}

        {detailRow && (
          <ReservationDetail
            row={detailRow}
            busy={busyId === detailRow.id}
            onClose={() => {
              setDetailId(null);
              setDetail(null);
            }}
            onAction={(kind) =>
              setAction({ kind, row: detailRow })
            }
          />
        )}

        <ConfirmDialog
          open={action !== null}
          title={copy?.title ?? ""}
          description={copy?.description ?? ""}
          confirmLabel={copy?.confirmLabel}
          details={
            copy?.details ? (
              <Notice tone="info">{copy.details}</Notice>
            ) : null
          }
          busy={acting}
          onCancel={() => setAction(null)}
          onConfirm={() => {
            if (action) {
              void runAction(action.kind, action.row);
            }
          }}
        />
      </div>
    </div>
  );
}

/* ============================================================
   PASTILLE DE FILTRE
============================================================ */

function FilterPill({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[11px] font-semibold transition ${
        active
          ? "bg-noir text-ivoire"
          : "border border-black/[0.08] bg-white text-black/55 hover:border-black/15 hover:text-black"
      }`}
    >
      {label}

      {typeof count === "number" && (
        <span
          className={
            active ? "text-or/70" : "text-black/30"
          }
        >
          {count}
        </span>
      )}
    </button>
  );
}

/* ============================================================
   CHAMP DE DATE LIBELLÉ
============================================================ */

function LabeledInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = `reservation-${label.toLowerCase()}`;

  return (
    <div className="w-[150px]">
      <label
        htmlFor={id}
        className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40"
      >
        {label}
      </label>

      <TextInput
        id={id}
        type="date"
        value={value}
        max={localDay(3650)}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function MobileLabel({ children }: { children: string }) {
  return (
    <p className="mb-1.5 text-[9px] font-medium uppercase tracking-[0.25em] text-black/30 lg:hidden">
      {children}
    </p>
  );
}

/* ============================================================
   BLOC DE DÉTAIL
============================================================ */

function DetailBlock({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-[14px] border border-black/[0.07] bg-white px-5 py-4">
      <p className="text-[9px] font-medium uppercase tracking-[0.25em] text-black/30">
        {label}
      </p>

      <div className="mt-2.5 text-[12px] leading-6 text-black/65">
        {children}
      </div>
    </div>
  );
}

function DetailLine({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <span className="text-[10px] uppercase tracking-[0.16em] text-black/30">
        {label}
      </span>

      <span className="min-w-0 text-right font-medium text-black/70">
        {value ?? "—"}
      </span>
    </div>
  );
}

/* ============================================================
   FENÊTRE DE DÉTAIL
============================================================ */

function ReservationDetail({
  row,
  busy,
  onClose,
  onAction,
}: {
  row: ReservationRow;
  busy: boolean;
  onClose: () => void;
  onAction: (kind: ActionKind) => void;
}) {
  const status = statusMeta(row.status);
  const payment = paymentMeta(row.paymentStatus);
  const deposit = formatAmount(
    row.depositAmount,
    row.currency
  );

  return (
    <Modal
      open
      title={text(row.name) ?? "Réservation"}
      description={`${spaceLabel(row)} · ${formatLongDay(row.date) ?? "date inconnue"} · ${formatTime(row.time) ?? "heure inconnue"}`}
      onClose={onClose}
      width="max-w-[640px]"
      footer={
        <>
          {canRun(row, "noShow") && (
            <AdminButton
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => onAction("noShow")}
            >
              Marquer non venu
            </AdminButton>
          )}

          {canRun(row, "cancel") && (
            <AdminButton
              variant="danger"
              size="sm"
              disabled={busy}
              onClick={() => onAction("cancel")}
            >
              <XCircle size={14} strokeWidth={1.7} />
              Annuler
            </AdminButton>
          )}

          {canRun(row, "complete") && (
            <AdminButton
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => onAction("complete")}
            >
              <CheckCheck size={14} strokeWidth={1.7} />
              Terminer
            </AdminButton>
          )}

          {canRun(row, "confirm") && (
            <AdminButton
              variant="gold"
              size="sm"
              disabled={busy}
              onClick={() => onAction("confirm")}
            >
              {busy ? (
                <Loader2
                  size={14}
                  className="animate-spin"
                />
              ) : (
                <Check size={14} strokeWidth={2} />
              )}
              Confirmer
            </AdminButton>
          )}

          <AdminButton
            variant="outline"
            size="sm"
            onClick={onClose}
          >
            Fermer
          </AdminButton>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone={status.tone}>
          <span
            className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
          />
          {status.label}
        </Chip>

        <Chip tone={payment.tone}>{payment.label}</Chip>

        <span className="font-mono text-[10px] text-black/30">
          {text(row.reference) ?? "référence indisponible"}
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <DetailBlock label="Client">
          <div className="space-y-1.5">
            <DetailLine
              label="Nom"
              value={text(row.name)}
            />

            <DetailLine
              label="Email"
              value={text(row.email)}
            />

            <DetailLine
              label="Téléphone"
              value={text(row.telephone)}
            />
          </div>
        </DetailBlock>

        <DetailBlock label="Créneau">
          <div className="space-y-1.5">
            <DetailLine
              label="Date"
              value={formatDay(row.date)}
            />

            <DetailLine
              label="Heure"
              value={formatTime(row.time)}
            />

            <DetailLine
              label="Convives"
              value={formatGuests(row.guests)}
            />

            <DetailLine
              label="Espace"
              value={spaceLabel(row)}
            />
          </div>
        </DetailBlock>

        <DetailBlock label="Occasion">
          {text(row.occasion) ??
            "Aucune occasion précisée"}
        </DetailBlock>

        {/* Reservation n'a aucune liaison vers un menu : la carte
            choisie ne vit que dans notes, et l'API ne renvoie aucun
            champ menu. Rien d'autre à afficher ici. */}
        <DetailBlock label="Sélection de menu">
          {text(row.notes) ??
            "Aucune sélection enregistrée — la carte se note dans les notes de la réservation."}
        </DetailBlock>

        <DetailBlock label="Notes">
          <p className="whitespace-pre-line">
            {text(row.notes) ?? "Aucune note"}
          </p>
        </DetailBlock>

        <DetailBlock label="Paiement">
          <div className="space-y-1.5">
            <DetailLine
              label="Caution"
              value={deposit ?? "Aucun montant"}
            />

            <DetailLine
              label="Devise"
              value={text(row.currency) ?? "XOF"}
            />

            <DetailLine
              label="Statut"
              value={payment.label}
            />

            <DetailLine
              label="Transaction"
              value={text(row.fedapayTransactionId)}
            />
          </div>
        </DetailBlock>

        <DetailBlock label="Suivi">
          <div className="space-y-1.5">
            <DetailLine
              label="Reçue le"
              value={formatStamp(row.createdAt)}
            />

            <DetailLine
              label="Modifiée le"
              value={formatStamp(row.updatedAt)}
            />
          </div>
        </DetailBlock>
      </div>
    </Modal>
  );
}

/* ============================================================
   SQUELETTE
============================================================ */

function ReservationsSkeleton() {
  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1500px] animate-pulse">
        <div className="h-3 w-28 rounded bg-black/[0.06]" />

        <div className="mt-4 h-10 w-72 rounded bg-black/[0.07]" />

        <div className="mt-3 h-3 w-96 rounded bg-black/[0.05]" />

        <div className="mt-11 h-24 rounded bg-black/[0.04]" />

        <div className="mt-9 space-y-3">
          {[1, 2, 3, 4, 5].map((row) => (
            <div
              key={row}
              className="h-24 rounded-[14px] bg-white"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
