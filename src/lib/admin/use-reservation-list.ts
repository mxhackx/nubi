"use client";

/* -------------------------------------------------------------------------- */
/*                 CONSOLE — LISTE DE RÉSERVATIONS PARTAGÉE                   */
/* -------------------------------------------------------------------------- */
/*
 * Deux écrans lisent et font avancer les mêmes lignes : le carnet
 * (`/admin/reservations`) et la grille de la semaine (`/admin/planning`).
 * Ce crochet leur donne la même lecture, les mêmes gestes et le même
 * vocabulaire de rapport — un « Réservation confirmée » écrit par l'un doit
 * se lire exactement comme l'autre.
 *
 * Ce qu'elle ne fait pas : décider de la fenêtre. Le filtre (jour, semaine,
 * espace, recherche) se construit chez l'écran et arrive ici en `query` déjà
 * borné. La route `GET /api/reservations` garde la main sur ce qu'elle
 * accepte ; aucun filtre n'est inventé de ce côté-ci.
 *
 * La ligne modifiée est remplacée par la réponse de la route, jamais
 * réécrite à la main : `confirm` renvoie par exemple l'heure à laquelle le
 * statut a bougé, et c'est cette heure-là que la console doit montrer.
 */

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

  /* Une action ne recharge pas tout le carnet : la route répond la ligne à
     jour, et cette ligne remplace son ancienne image. */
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
