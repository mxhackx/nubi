"use client";

/* -------------------------------------------------------------------------- */
/*                    CONSOLE — ÉCRAN RÉSERVATIONS                            */
/* -------------------------------------------------------------------------- */
/*
 * Le carnet de la salle. Trois gestes y sont engagés, et chacun appelle la
 * route qui a raison de le porter :
 *
 *   1. Lire : `GET /api/reservations` filtre côté serveur (jour, période,
 *      espace, statut, paiement, recherche libre). La console ne télécharge
 *      jamais tout le carnet pour n'en afficher une trentaine.
 *   2. Faire avancer : `confirm`, `cancel`, `complete` sont des routes
 *      dédiées parce qu'elles portent les règles du parcours — une
 *      réservation annulée ne se confirme pas, une terminée ne s'annule pas.
 *      Écrire le statut à la main ici ferait sauter ces garde-fous.
 *   3. Corriger : le no-show, l'acompte payé à la main et la fiche (jour,
 *      heure, couverts, notes) passent par le `PATCH`, parce qu'ils n'ont
 *      pas de parcours, seulement une décision d'agence.
 *
 * Le montant d'un acompte se lit sur la ligne, jamais recompté ici : c'est
 * `Reservation.depositAmount`, copié de l'espace au moment de la réservation.
 * L'endroit où il change est l'écran Espaces.
 */

import { ChevronRight, RefreshCw, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  formatDay,
  formatMoney,
  shiftDay,
  spaceLabel,
  todayKey,
  type ReservationQuery,
} from "@/lib/admin/console";
import { useReservationList } from "@/lib/admin/use-reservation-list";
import {
  SPACE_LABELS,
  type PaymentStatusValue,
  type ReservationStatusValue,
  type SpaceType,
} from "@/lib/nubi/api";
import {
  Button,
  Cell,
  EmptyState,
  ErrorNote,
  Input,
  Note,
  PageHeader,
  Panel,
  ReportStrip,
  Row,
  Select,
  Skeleton,
  StatusBadge,
  Table,
} from "../ui";
import { ReservationDrawer } from "./drawer";

/* La fenêtre de jour, en quatre lectures du carnet plus un jour choisi.
   `past` trie à l'envers : on y cherche la veille, pas l'aube des temps. */
type RangeKey = "today" | "upcoming" | "past" | "all" | "day";

const RANGES: { key: RangeKey; label: string }[] = [
  { key: "today", label: "Aujourd'hui" },
  { key: "upcoming", label: "À venir" },
  { key: "past", label: "Passées" },
  { key: "all", label: "Tout le carnet" },
];

const STATUS_OPTIONS: {
  value: ReservationStatusValue | "";
  label: string;
}[] = [
  { value: "", label: "Tous les états" },
  { value: "PENDING", label: "En attente" },
  { value: "CONFIRMED", label: "Confirmées" },
  { value: "COMPLETED", label: "Terminées" },
  { value: "CANCELLED", label: "Annulées" },
  { value: "NO_SHOW", label: "No-show" },
];

const PAYMENT_OPTIONS: {
  value: PaymentStatusValue | "";
  label: string;
}[] = [
  { value: "", label: "Tous les paiements" },
  { value: "PENDING", label: "Acompte dû" },
  { value: "PAID", label: "Acompte payé" },
  { value: "FAILED", label: "Paiement échoué" },
  { value: "REFUNDED", label: "Remboursé" },
];

const SPACE_OPTIONS: { value: SpaceType | ""; label: string }[] = [
  { value: "", label: "Les trois espaces" },
  { value: "TERRASSE", label: SPACE_LABELS.TERRASSE },
  { value: "RESTAURANT", label: SPACE_LABELS.RESTAURANT },
  { value: "BOITE", label: SPACE_LABELS.BOITE },
];

/* Une page de carnet par tranche de 200 lignes : le plafond de la route. */
const PAGE_STEP = 200;

/* Un `select` ne peut répondre qu'une valeur de sa propre liste d'options :
   la vérifier ici plutôt que la mouler aveuglément garde la promesse
   lisible par le compilateur — et renvoie l'option vide (« tous ») si
   quelqu'un ajoute un jeton que la route ne connaît pas. */
function asChoice<T extends string>(
  value: string,
  options: { value: T }[]
): T {
  return options.some((option) => option.value === value)
    ? (value as T)
    : ("" as T);
}

/* ============================================================
   ÉCRAN
   ============================================================ */

export function ReservationsScreen() {
  const [range, setRange] = useState<RangeKey>("today");
  const [day, setDay] = useState(todayKey);
  const [searchField, setSearchField] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  /* Les trois listes d'options ci-dessus bornent l'ensemble de valeurs :
     le `select` ne peut répondre qu'un de ces jetons, et la route refuse
     le reste par un 400. */
  const [status, setStatus] = useState<ReservationStatusValue | "">("");
  const [payment, setPayment] = useState<PaymentStatusValue | "">("");
  const [space, setSpace] = useState<SpaceType | "">("");

  const [limit, setLimit] = useState(PAGE_STEP);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  /* La frappe libre ne doit pas déclencher un appel par caractère. */
  useEffect(() => {
    const timer = setTimeout(() => setSearchTerm(searchField.trim()), 350);

    return () => clearTimeout(timer);
  }, [searchField]);

  const query = useMemo<ReservationQuery>(() => {
    const today = todayKey();

    const filters: ReservationQuery = {
      q: searchTerm || undefined,
      status: status || undefined,
      paymentStatus: payment || undefined,
      space: space || undefined,
      limit,
    };

    if (range === "today") {
      filters.date = today;
      filters.sort = "date-asc";
    } else if (range === "upcoming") {
      filters.from = today;
      filters.sort = "date-asc";
    } else if (range === "past") {
      filters.to = shiftDay(today, -1);
      filters.sort = "date-desc";
    } else if (range === "day") {
      filters.date = day;
      filters.sort = "date-asc";
    } else {
      filters.sort = "created-desc";
    }

    return filters;
  }, [range, day, searchTerm, status, payment, space, limit]);

  /* Lecture, gestes et rapport viennent du crochet partagé avec le Planning :
     la fiche latérale y trouve `act` et `apply` tels quels. */
  const {
    rows,
    total,
    isLoading,
    loadError,
    busyId,
    report,
    apply,
    act,
    refresh,
    setLoading: setIsLoading,
  } = useReservationList(query);

  const selected = rows.find((row) => row.id === selectedId) ?? null;

  return (
    <>
      <PageHeader
        title="Réservations"
        note={
          isLoading
            ? "Lecture du carnet…"
            : `${total} réservation${total > 1 ? "s" : ""} dans cette fenêtre`
        }
        actions={
          <Button onClick={refresh} disabled={isLoading}>
            <RefreshCw size={14} strokeWidth={1.8} />
            Actualiser
          </Button>
        }
      />

      {/* =====================================================
          FILTRES
      ===================================================== */}

      <div className="mb-4 rounded-lg border border-console-line bg-console-fond p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {RANGES.map((item) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={range === item.key}
              onClick={() => {
                /* Repousser la fenêtre déjà lue ne relance rien : la query
                   garde son identité, et un `isLoading` posé pour rien
                   laisserait l'écran figé sur son squelette. */
                if (range === item.key) return;

                setIsLoading(true);
                setRange(item.key);
              }}
              className={`h-8 rounded-md px-3 text-[12px] font-medium transition-colors ${
                range === item.key
                  ? "bg-console-accent-pale text-console-accent-fonce"
                  : "text-console-note hover:bg-console-nuage hover:text-console-encre"
              }`}
            >
              {item.label}
            </button>
          ))}

          <span className="mx-1 hidden h-6 w-px bg-console-line sm:block" />

          <label className="flex items-center gap-2 text-[12px] text-console-note">
            <span className="hidden sm:inline">Jour</span>

            <span className="block w-[168px] shrink-0">
              <Input
                type="date"
                value={day}
                aria-label="Jour précis"
                onChange={(event) => {
                  setIsLoading(true);
                  setDay(event.target.value);
                  setRange("day");
                }}
              />
            </span>
          </label>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              size={15}
              strokeWidth={1.7}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-console-note-claire"
            />

            <Input
              value={searchField}
              aria-label="Rechercher une réservation"
              placeholder="Référence, nom, téléphone…"
              className="pl-9"
              onChange={(event) => setSearchField(event.target.value)}
            />
          </div>

          <Select
            value={status}
            aria-label="État de la réservation"
            onChange={(event) => {
              setIsLoading(true);
              setStatus(asChoice(event.target.value, STATUS_OPTIONS));
            }}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <Select
            value={payment}
            aria-label="Statut de l'acompte"
            onChange={(event) => {
              setIsLoading(true);
              setPayment(asChoice(event.target.value, PAYMENT_OPTIONS));
            }}
          >
            {PAYMENT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          <Select
            value={space}
            aria-label="Espace"
            onChange={(event) => {
              setIsLoading(true);
              setSpace(asChoice(event.target.value, SPACE_OPTIONS));
            }}
          >
            {SPACE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <ReportStrip report={report} />

      {/* =====================================================
          LISTE
      ===================================================== */}

      <Panel>
        {isLoading ? (
          <Skeleton rows={8} />
        ) : loadError ? (
          <ErrorNote>{loadError}</ErrorNote>
        ) : rows.length === 0 ? (
          <EmptyState
            title="Aucune réservation dans cette fenêtre"
            note="Changez de jour ou videz la recherche : le carnet est peut-être plein ailleurs."
          />
        ) : (
          <Table
            head={[
              "Jour",
              "Espace",
              "Client",
              "Couverts",
              "Acompte",
              "État",
              "",
            ]}
            foot={
              rows.length < total ? (
                <Button
                  size="sm"
                  disabled={isLoading}
                  onClick={() => {
                    setIsLoading(true);
                    setLimit((current) => current + PAGE_STEP);
                  }}
                >
                  Charger {Math.min(PAGE_STEP, total - rows.length)} lignes de
                  plus
                </Button>
              ) : (
                <Note>
                  Fin du carnet · {rows.length} ligne
                  {rows.length > 1 ? "s" : ""} affichée
                  {rows.length > 1 ? "s" : ""} sur {total}
                </Note>
              )
            }
          >
            {rows.map((reservation) => (
              <Row
                key={reservation.id}
                active={reservation.id === selectedId}
                onClick={() => setSelectedId(reservation.id)}
              >
                <Cell className="whitespace-nowrap">
                  <span className="block font-medium capitalize">
                    {formatDay(reservation.date)}
                  </span>

                  <span className="block text-[12px] text-console-note">
                    {reservation.time}
                  </span>
                </Cell>

                <Cell className="whitespace-nowrap">
                  {spaceLabel(reservation.space)}
                </Cell>

                <Cell>
                  <span className="block truncate font-medium">
                    {reservation.name}
                  </span>

                  <span className="block truncate text-[12px] text-console-note">
                    {reservation.telephone} · {reservation.reference}
                  </span>
                </Cell>

                <Cell className="whitespace-nowrap tabular-nums">
                  {reservation.guests}
                </Cell>

                <Cell className="whitespace-nowrap">
                  <span className="block tabular-nums">
                    {formatMoney(
                      reservation.depositAmount,
                      reservation.currency
                    )}
                  </span>

                  <StatusBadge kind="payment" value={reservation.paymentStatus} />
                </Cell>

                <Cell className="whitespace-nowrap">
                  <StatusBadge kind="reservation" value={reservation.status} />
                </Cell>

                <Cell className="w-8">
                  <ChevronRight
                    size={16}
                    strokeWidth={1.6}
                    className="text-console-note-claire"
                  />
                </Cell>
              </Row>
            ))}
          </Table>
        )}
      </Panel>

      {/* La fiche se remonte à chaque ligne (`key`) : son formulaire ne peut
          pas garder les valeurs de la réservation précédente. */}
      {selected ? (
        <ReservationDrawer
          key={selected.id}
          reservation={selected}
          isBusy={busyId === selected.id}
          onClose={() => setSelectedId(null)}
          onAction={act}
          onApply={apply}
        />
      ) : null}
    </>
  );
}
