"use client";

/*                  CONSOLE — LECTURE ET ÉCRITURE D'UNE LISTE                 */

import { useCallback, useEffect, useState } from "react";

import {
  consoleListSearch,
  createConsoleRow,
  fetchConsoleList,
  messageFrom,
  patchConsoleRow,
  type ConsoleListPath,
} from "@/lib/admin/console";
import type { ReservationReport } from "@/lib/admin/use-reservation-list";

type ConsoleRow = { id: string };

export function useConsoleTable<T extends ConsoleRow>(
  route: ConsoleListPath,
  params: Record<string, string | number | undefined> = {}
) {
  const search = consoleListSearch(params);

  const [rows, setRows] = useState<T[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [report, setReport] = useState<ReservationReport>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [settled, setSettled] = useState<string | null>(null);

  const token = `${search}#${reloadKey}`;
  const isLoading = settled !== token;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const next = await fetchConsoleList<T>(route, search);

        if (cancelled) return;

        setRows(next);
        setLoadError(null);
      } catch (error) {
        if (cancelled) return;

        setRows([]);
        setLoadError(messageFrom(error));
      } finally {
        if (!cancelled) setSettled(token);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [route, search, token]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  async function write(
    label: string,
    run: () => Promise<T>,
    settle: (row: T) => void
  ): Promise<T | null> {
    setReport(null);

    try {
      const row = await run();

      settle(row);
      setReport({ kind: "ok", text: label });

      return row;
    } catch (error) {
      setReport({ kind: "err", text: messageFrom(error) });

      return null;
    }
  }

  async function patch(
    id: string,
    body: Record<string, unknown>,
    label: string
  ): Promise<T | null> {
    setBusyId(id);

    const row = await write(
      `${label} · ${id.slice(-6)}`,
      () => patchConsoleRow<T>(route, id, body),
      (next) =>
        setRows((current) =>
          current.map((item) => (item.id === next.id ? next : item))
        )
    );

    setBusyId(null);

    return row;
  }

  async function create(
    body: Record<string, unknown>,
    label: string
  ): Promise<T | null> {
    setBusyId("new");

    const row = await write(
      label,
      () => createConsoleRow<T>(route, body),
      () => setReloadKey((key) => key + 1)
    );

    setBusyId(null);

    return row;
  }

  function apply(row: T) {
    setRows((current) =>
      current.some((item) => item.id === row.id)
        ? current.map((item) => (item.id === row.id ? row : item))
        : [row, ...current]
    );
  }

  return {
    rows,
    setRows,
    isLoading,
    loadError,
    busyId,
    report,
    setReport,
    clearReport: () => setReport(null),
    reload,
    patch,
    create,
    apply,
  };
}
