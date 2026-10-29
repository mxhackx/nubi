"use client";

import Link from "next/link";
import { Check, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

/* =========================================================
   SÉLECTION DE LA CARTE

   Le visiteur compose sa commande depuis la carte, puis repart
   vers /book avec sa sélection en mémoire. Rien n'est envoyé au
   serveur : le localStorage sert uniquement à retrouver ses
   verres et ses plats d'une page à l'autre.
========================================================= */

const STORAGE_KEY = "nubi-selection";
const SYNC_EVENT = "nubi-selection:change";

export type SelectionEntry = {
  slug: string;
  name: string;
  quantity: number;
};

function read(): SelectionEntry[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (entry): entry is SelectionEntry =>
        typeof entry?.slug === "string" &&
        typeof entry?.name === "string" &&
        Number.isFinite(entry?.quantity)
    );
  } catch {
    return [];
  }
}

function write(entries: SelectionEntry[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  window.dispatchEvent(new Event(SYNC_EVENT));
}

export function useSelection() {
  const [entries, setEntries] = useState<SelectionEntry[]>([]);

  useEffect(() => {
    const sync = () => setEntries(read());

    sync();

    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const add = useCallback((entry: { slug: string; name: string }) => {
    const current = read();
    const existing = current.find((item) => item.slug === entry.slug);

    write(
      existing
        ? current.map((item) =>
            item.slug === entry.slug
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        : [...current, { ...entry, quantity: 1 }]
    );
  }, []);

  const decrease = useCallback((slug: string) => {
    const current = read();
    const target = current.find((item) => item.slug === slug);

    if (!target) {
      return;
    }

    write(
      target.quantity > 1
        ? current.map((item) =>
            item.slug === slug
              ? { ...item, quantity: item.quantity - 1 }
              : item
          )
        : current.filter((item) => item.slug !== slug)
    );
  }, []);

  const clear = useCallback(() => write([]), []);

  const quantityOf = useCallback(
    (slug: string) =>
      entries.find((entry) => entry.slug === slug)?.quantity ?? 0,
    [entries]
  );

  const count = entries.reduce((total, entry) => total + entry.quantity, 0);

  return { entries, count, quantityOf, add, decrease, clear };
}

/* --- Bouton ajouter / retirer, posé sur chaque ligne de la carte --- */

export function AddToSelection({
  item,
  compact = false,
}: {
  item: { slug: string; name: string };
  compact?: boolean;
}) {
  const { quantityOf, add, decrease } = useSelection();

  const quantity = quantityOf(item.slug);

  if (!quantity) {
    return (
      <button
        type="button"
        onClick={() => add({ slug: item.slug, name: item.name })}
        aria-label={`Ajouter ${item.name} à ma sélection`}
        className={
          compact
            ? "nubi-bouton nubi-bouton-fruste flex h-9 w-9 shrink-0 items-center justify-center"
            : "nubi-bouton nubi-bouton-fruste group/btn inline-flex items-center gap-3 px-5 py-3 text-[9px] font-medium uppercase tracking-[0.25em]"
        }
      >
        <Plus size={13} />

        {!compact && <span>Ajouter</span>}
      </button>
    );
  }

  return (
    <div
      className={
        compact
          ? "flex h-9 shrink-0 items-center border border-or bg-or/10 text-or"
          : "inline-flex items-center border border-or bg-or/10 text-or"
      }
    >
      <button
        type="button"
        onClick={() => decrease(item.slug)}
        aria-label={`Retirer un ${item.name}`}
        className="flex h-9 w-9 items-center justify-center transition-colors duration-300 hover:bg-or"
      >
        <Minus size={13} />
      </button>

      <span className="min-w-9 text-center text-[10px] font-medium uppercase tracking-[0.2em]">
        {quantity}
      </span>

      <button
        type="button"
        onClick={() => add({ slug: item.slug, name: item.name })}
        aria-label={`Ajouter un ${item.name} de plus`}
        className="flex h-9 w-9 items-center justify-center transition-colors duration-300 hover:bg-or"
      >
        <Plus size={13} />
      </button>
    </div>
  );
}

/* --- Barre basse : ce que le visiteur a retenu --- */

export function SelectionTray() {
  const { entries, count, clear } = useSelection();
  const [open, setOpen] = useState(false);

  if (!count) {
    return null;
  }

  /* `z-[75]` : la sélection passe devant le store d'ouverture (70). Une
     assiette posée dans l'angle ne se laisse pas masquer par un bouton. La
     réservation rapide reste au-dessus (fond 78, tiroir 80) : elle prend
     tout l'écran, la sélection n'a rien à y faire. Depuis le 2026-10-29 il
     n'y a plus de plaque WhatsApp à 72 pour arbitrer sous elle. */
  return (
    <div className="fixed inset-x-0 bottom-0 z-[75] px-4 pb-4 sm:px-6 sm:pb-6">
      <div className="nubi-nuit mx-auto max-w-[680px] border border-metal/30 bg-noir-profond/95 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        >
          <span className="flex items-center gap-4">
            <span className="flex h-9 w-9 items-center justify-center border border-or/40 text-or">
              <ShoppingBag size={14} />
            </span>

            <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-ivoire">
              {count} sélection{count > 1 ? "s" : ""}
            </span>
          </span>

          <span className="text-[9px] uppercase tracking-[0.25em] text-ivoire/60">
            {open ? "Réduire" : "Voir"}
          </span>
        </button>

        {open && (
          <div className="border-t border-ivoire/10 px-5 py-5">
            <ul className="space-y-3">
              {entries.map((entry) => (
                <li
                  key={entry.slug}
                  className="flex items-center justify-between gap-4 text-[11px] text-ivoire/70"
                >
                  <span className="truncate">
                    {entry.name}
                    <span className="ml-2 text-or">×{entry.quantity}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={clear}
                className="inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.25em] text-ivoire/60 transition-colors duration-300 hover:text-rouge-clair"
              >
                <X size={12} />
                Vider
              </button>

              <Link
                href="/book"
                className="nubi-bouton inline-flex items-center gap-3 px-5 py-3 text-[9px] font-medium uppercase tracking-[0.25em]"
              >
                <Check size={13} />
                Réserver avec cette sélection
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
