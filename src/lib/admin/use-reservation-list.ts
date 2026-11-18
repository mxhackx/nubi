"use client";

/*                 CONSOLE — LISTE DE RÉSERVATIONS PARTAGÉE                   */

import { useEffect, useState } from "react";

import {
  fetchReservations,
  messageFrom,
  type ReservationQuery,
} from "@/lib/admin/console";
import type { ApiReservation } from "@/lib/nubi/api";

export type ReservationReport = {
  kind: "ok" | "err";
  text: string;
} | null;

export function useReservationList(query: ReservationQuery) {
  const [rows, setRows] = useState<ApiReservation[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [report, setReport] = useState<ReservationReport>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const list = await fetchReservations(query);

        if (cancelled) return;

        setRows(list.reservations);
        setTotal(list.total);
        setLoadError(null);
      } catch (error) {
        if (cancelled) return;

        setRows([]);
        setTotal(0);
        setLoadError(messageFrom(error));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [query, reloadKey]);

  function apply(updated: ApiReservation, label: string) {
    setRows((current) =>
      current.map((row) => (row.id === updated.id ? updated : row))
    );
    setReport({ kind: "ok", text: `${label} · ${updated.reference}` });
  }

  async function act(
    reservation: ApiReservation,
    label: string,
    run: () => Promise<ApiReservation>
  ) {
    setBusyId(reservation.id);
    setReport(null);

    try {
      const updated = await run();

      apply(updated, label);

      return updated;
    } catch (error) {
      setReport({ kind: "err", text: messageFrom(error) });

      return null;
    } finally {
      setBusyId(null);
    }
  }

  function refresh() {
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  }

  function clearReport() {
    setReport(null);
  }

  return {
    rows,
    total,
    isLoading,
    loadError,
    busyId,
    report,
    apply,
    act,
    refresh,
    clearReport,
    setLoading: setIsLoading,
  };
}
