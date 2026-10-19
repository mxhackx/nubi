"use client";

/* -------------------------------------------------------------------------- */
/*                        CONSOLE — PLANNING DE LA SEMAINE                    */
/* -------------------------------------------------------------------------- */
/*
 * La feuille de salle : sept jours, un créneau par ligne, une table par
 * case. Le Planning ne tient pas une seconde liste de réservations — il lit
 * le même crochet que le carnet (`useReservationList`), sur la même route
 * (`GET /api/reservations`), et il ouvre la même fiche (`ReservationDrawer`)
 * quand on pousse une case. Deux écrans, un seul vocabulaire de gestes.
 *
 * Ce que la grille retranche, et pourquoi :
 *
 *   1. Les annulations ne tiennent pas de table. Elles restent dans le
 *      compteur du carnet, pas dans la grille.
 *   2. Une case n'existe que si au moins une ligne s'y pose : les heures
 *      viennent des données, personne n'a à écrire un horizon 19:00-02:00
 *      que l'espace pourrait démentir.
 *
 * Le jour d'une ligne se lit sur `toReservationDateKey` — la même clé que le
 * site — pour qu'une table ne change pas de colonne entre deux écrans.
 */

import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";

import {
  formatDay,
  formatFullDay,
  shiftDay,
  spaceLabel,
  todayKey,
  weekWindow,
  type ReservationQuery,
} from "@/lib/admin/console";
import { useReservationList } from "@/lib/admin/use-reservation-list";
import {
  SPACE_LABELS,
  toReservationDateKey,
  type ApiReservation,
  type SpaceType,
} from "@/lib/nubi/api";
import {
  Button,
  EmptyState,
  ErrorNote,
  PageHeader,
  Panel,
  ReportStrip,
  Select,
  Skeleton,
} from "../ui";
import { ReservationDrawer } from "../reservations/drawer";

const SPACE_OPTIONS: { value: SpaceType | ""; label: string }[] = [
  { value: "", label: "Les trois espaces" },
  { value: "TERRASSE", label: SPACE_LABELS.TERRASSE },
  { value: "RESTAURANT", label: SPACE_LABELS.RESTAURANT },
  { value: "BOITE", label: SPACE_LABELS.BOITE },
];

/* La semaine se lit sur la grille : 500 lignes, le plafond de la route, et
   trois espaces à la fois. Une semaine complète dépasse rarement la
   trentaine ; la marge couvre les reports. */
const WEEK_LIMIT = 500;

/* Une teinte par espace, prise aux couleurs d'état déjà déclarées dans la
   langue de la console : le planning n'ajoute aucune teinte au gabarit. */
const SPACE_TONE: Record<SpaceType, string> = {
  TERRASSE: "border-console-vert/30 bg-console-vert-pale text-console-vert",
  RESTAURANT:
    "border-console-accent/30 bg-console-accent-pale text-console-accent-fonce",
  BOITE: "border-console-orange/30 bg-console-orange-pale text-console-orange",
};

const FALLBACK_TONE = "border-console-line bg-console-nuage text-console-note";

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

export function PlanningScreen() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [space, setSpace] = useState<SpaceType | "">("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const week = useMemo(() => {
    const window = weekWindow(shiftDay(todayKey(), weekOffset * 7));

    return {
      start: window.start,
      days: window.days,
      end: window.days[window.days.length - 1] ?? window.start,
    };
  }, [weekOffset]);

  const today = useMemo(() => todayKey(), []);

  const query = useMemo<ReservationQuery>(
    () => ({
      from: week.start,
      to: week.end,
      space: space || undefined,
      sort: "date-asc",
      limit: WEEK_LIMIT,
    }),
    [week.start, week.end, space]
  );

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

  /* Les annulations ne tiennent pas de table ; le reste se range en
     (jour, heure). Les heures de la grille viennent de ce tri : aucune
     colonne horaire n'est inventée côté écran. */
  const grid = useMemo(() => {
    const seated = rows.filter((row) => row.status !== "CANCELLED");

    const cells = new Map<string, ApiReservation[]>();
    const counters = new Map<string, number>();

    for (const row of seated) {
      const day = toReservationDateKey(row.date);
      const key = `${day}|${row.time}`;

      const cell = cells.get(key);

      if (cell) cell.push(row);
      else cells.set(key, [row]);

      counters.set(day, (counters.get(day) ?? 0) + row.guests);
    }

    const times = [...new Set(seated.map((row) => row.time))].sort();

    return { cells, counters, times, seated };
  }, [rows]);

  const selected = rows.find((row) => row.id === selectedId) ?? null;

  return (
    <>
      <PageHeader
        title="Planning"
        note={`${formatFullDay(week.start)} — ${formatFullDay(
          week.end
        )} · ${grid.seated.length} table${
          grid.seated.length > 1 ? "s" : ""
        } posée${grid.seated.length > 1 ? "s" : ""} sur ${total} ligne${
          total > 1 ? "s" : ""
        } de la semaine`}
        actions={
          <>
            <div className="flex items-center rounded-md border border-console-line bg-console-fond">
              <button
                type="button"
                aria-label="Semaine précédente"
                onClick={() => {
                  setIsLoading(true);
                  setWeekOffset((offset) => offset - 1);
                }}
                className="flex h-9 w-9 items-center justify-center text-console-note transition-colors hover:bg-console-nuage hover:text-console-encre"
              >
                <ChevronLeft size={16} strokeWidth={1.8} />
              </button>

              <span className="h-6 w-px bg-console-line" />

              <button
                type="button"
                onClick={() => {
                  if (weekOffset === 0) {
                    refresh();

                    return;
                  }

                  setIsLoading(true);
                  setWeekOffset(0);
                }}
                className="h-9 whitespace-nowrap px-3 text-[12px] font-medium text-console-note transition-colors hover:bg-console-nuage hover:text-console-encre"
              >
                Cette semaine
              </button>

              <span className="h-6 w-px bg-console-line" />

              <button
                type="button"
                aria-label="Semaine suivante"
                onClick={() => {
                  setIsLoading(true);
                  setWeekOffset((offset) => offset + 1);
                }}
                className="flex h-9 w-9 items-center justify-center text-console-note transition-colors hover:bg-console-nuage hover:text-console-encre"
              >
                <ChevronRight size={16} strokeWidth={1.8} />
              </button>
            </div>

            <Button onClick={refresh} disabled={isLoading}>
              <RefreshCw size={14} strokeWidth={1.8} />
              Actualiser
            </Button>
          </>
        }
      />

      {/* =====================================================
          FILTRE D'ESPACE
      ===================================================== */}

      <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-console-line bg-console-fond p-3">
        <div className="w-full sm:w-[220px]">
          <Select
            value={space}
            aria-label="Espace"
            onChange={(event) => {
              const next = asChoice(event.target.value, SPACE_OPTIONS);

              if (next === space) return;

              setIsLoading(true);
              setSpace(next);
            }}
          >
            {SPACE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SPACE_OPTIONS.filter((option) => option.value !== "").map(
            (option) => (
              <span
                key={option.value}
                className={`inline-flex h-[22px] items-center rounded-md border px-2 text-[11px] font-medium ${
                  SPACE_TONE[option.value as SpaceType]
                }`}
              >
                {option.label}
              </span>
            )
          )}

          <span className="text-[12px] text-console-note-claire">
            Une puce par table, sa couleur dit l&apos;espace.
          </span>
        </div>
      </div>

      <ReportStrip report={report} />

      {/* =====================================================
          GRILLE
      ===================================================== */}

      <Panel>
        {isLoading ? (
          <Skeleton rows={8} />
        ) : loadError ? (
          <ErrorNote>{loadError}</ErrorNote>
        ) : grid.times.length === 0 ? (
          <EmptyState
            title="Aucune table posée cette semaine"
            note="Changez de semaine, ou videz le filtre d'espace : la grille ne montre que les lignes qui tiennent encore."
          />
        ) : (
          <div className="-m-4 overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <caption className="sr-only">
                Réservations de la semaine, en heures et en jours
              </caption>

              <thead>
                <tr className="border-b border-console-line bg-console-nuage">
                  <th
                    scope="col"
                    className="w-[74px] px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-console-note"
                  >
                    Heure
                  </th>

                  {week.days.map((day) => (
                    <th
                      key={day}
                      scope="col"
                      className={`min-w-[130px] border-l border-console-line-pale px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.05em] ${
                        day === today
                          ? "bg-console-accent-pale text-console-accent-fonce"
                          : "text-console-note"
                      }`}
                    >
                      {formatDay(`${day}T12:00:00Z`)}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {grid.times.map((time) => (
                  <tr
                    key={time}
                    className="border-b border-console-line-pale align-top"
                  >
                    <th
                      scope="row"
                      className="px-3 py-2 text-right text-[12px] font-medium tabular-nums text-console-note"
                    >
                      {time}
                    </th>

                    {week.days.map((day) => {
                      const cell = grid.cells.get(`${day}|${time}`);

                      return (
                        <td
                          key={day}
                          className={`border-l border-console-line-pale px-1.5 py-1.5 align-top ${
                            day === today ? "bg-console-accent-pale/40" : ""
                          }`}
                        >
                          {cell ? (
                            <div className="space-y-1">
                              {cell.map((reservation) => (
                                <TableChip
                                  key={reservation.id}
                                  reservation={reservation}
                                  isActive={reservation.id === selectedId}
                                  isBusy={busyId === reservation.id}
                                  onSelect={() =>
                                    setSelectedId(reservation.id)
                                  }
                                />
                              ))}
                            </div>
                          ) : null}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>

              <tfoot>
                <tr className="border-t border-console-line bg-console-nuage">
                  <th
                    scope="row"
                    className="px-3 py-2.5 text-right text-[11px] font-semibold uppercase tracking-[0.05em] text-console-note"
                  >
                    Couverts
                  </th>

                  {week.days.map((day) => (
                    <td
                      key={day}
                      className="border-l border-console-line-pale px-3 py-2.5 text-[12px] tabular-nums text-console-encre"
                    >
                      {grid.counters.get(day) ?? 0}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Panel>

      <p className="mt-3 text-[12px] leading-4 text-console-note-claire">
        La fiche latérale ouvre les mêmes gestes que le carnet : confirmer,
        terminer, annuler, et corriger le jour ou l&apos;heure.
      </p>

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

/* ============================================================
   PUCE DE TABLE
   ============================================================ */

function TableChip({
  reservation,
  isActive,
  isBusy,
  onSelect,
}: {
  reservation: ApiReservation;
  isActive: boolean;
  isBusy: boolean;
  onSelect: () => void;
}) {
  const tone =
    SPACE_TONE[reservation.space as SpaceType] ?? FALLBACK_TONE;

  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={isBusy}
      title={`${reservation.reference} · ${spaceLabel(reservation.space)}`}
      className={`block w-full rounded-md border px-2 py-1.5 text-left transition-opacity disabled:opacity-60 ${tone} ${
        isActive ? "ring-2 ring-console-accent/40" : ""
      }`}
    >
      <span className="block truncate text-[12px] font-medium">
        {reservation.name}
      </span>

      <span className="mt-0.5 flex items-center gap-1.5 text-[11px] opacity-90">
        <span className="tabular-nums">{reservation.guests} couv.</span>

        <span aria-hidden="true">·</span>

        <span className="truncate">{reservation.reference}</span>
      </span>

      {reservation.paymentStatus === "PENDING" ? (
        <span className="mt-1 block text-[11px] font-medium">Acompte dû</span>
      ) : null}
    </button>
  );
}
