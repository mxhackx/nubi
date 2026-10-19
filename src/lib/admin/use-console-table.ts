"use client";

/* -------------------------------------------------------------------------- */
/*                  CONSOLE — LECTURE ET ÉCRITURE D'UNE LISTE                 */
/* -------------------------------------------------------------------------- */
/*
 * Avis, contacts, carte, galerie, espaces : cinq écrans qui lisent une route
 * gardée, posent un geste d'écriture sur une ligne, et doivent le dire de la
 * même façon. Ce crochet porte cette mécanique une seule fois.
 *
 * Ce qu'il garantit :
 *
 *   - La ligne modifiée est remplacée par la réponse de la route, jamais
 *     réécrite à la main. Une `PATCH` qui change un statut change aussi
 *     `publishedAt` côté serveur : l'écran doit montrer l'heure du serveur.
 *   - Un même filtre posé deux fois ne relance rien : la clé de lecture est
 *     la chaîne de paramètres, pas l'identité de l'objet.
 *   - Une création recharge la liste plutôt que de la trier à la main :
 *     `position` et `orderBy` appartiennent au serveur.
 *   - L'état de chargement se déduit de la clé courante, il ne se pose pas à
 *     la main : un écran qui oublierait de le lever une seule fois resterait
 *     figé sur son squelette.
 *
 * Ce qu'il ne décide pas : les filtres, les libellés, et ce qu'un geste
 * signifie. Tout cela reste chez l'écran.
 */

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

export type ConsoleRow = { id: string };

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

  /* La dernière lecture terminée. Tant qu'elle ne porte pas la clé courante,
     l'écran est occupé à lire autre chose que ce qu'on lui demande. */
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
    /* `route` est une constante de module chez chaque écran ; `search` et
       `token` sont des chaînes, donc comparées par valeur. */
  }, [route, search, token]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  /* Une écriture, quel que soit son verbe, se termine de la même façon :
     la réponse remplace la ligne, et le rapport porte le verbe choisi par
     l'écran (« Avis publié », « Section enregistrée » …). */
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

  /* L'écran peut écrire une ligne qui n'était pas dans la liste ; il garde
     alors la main sur ses lignes. */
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
