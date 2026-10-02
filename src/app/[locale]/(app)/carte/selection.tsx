"use client";

import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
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
  const { t } = useI18n();
  const { quantityOf, add, decrease } = useSelection();

  const quantity = quantityOf(item.slug);

  if (!quantity) {
    return (
      <button
        type="button"
        onClick={() => add({ slug: item.slug, name: item.name })}
        aria-label={t.carte.addToSelectionAria.replace("{name}", item.name)}
        className={
          compact
            ? "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-encre/25 text-encre transition-colors duration-500 hover:border-violet hover:bg-violet hover:text-blanc"
            : "group/btn inline-flex items-center gap-3 rounded-full border border-encre/25 px-5 py-3 text-[9px] font-medium uppercase tracking-[0.25em] text-encre transition-colors duration-500 hover:border-violet hover:bg-violet hover:text-blanc"
        }
      >
        <Plus size={13} />

        {!compact && <span>{t.carte.addToSelection}</span>}
      </button>
    );
  }

  return (
    <div
      className={
        compact
          ? "flex h-9 shrink-0 items-center rounded-full border border-violet bg-violet/8 text-violet"
          : "inline-flex items-center rounded-full border border-violet bg-violet/8 text-violet"
      }
    >
      <button
        type="button"
        onClick={() => decrease(item.slug)}
        aria-label={t.carte.removeOneAria.replace("{name}", item.name)}
        className="flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-300 hover:bg-violet hover:text-blanc"
      >
        <Minus size={13} />
      </button>

      <span className="min-w-9 text-center text-[10px] font-medium uppercase tracking-[0.2em]">
        {quantity}
      </span>

      <button
        type="button"
        onClick={() => add({ slug: item.slug, name: item.name })}
        aria-label={t.carte.addOneMoreAria.replace("{name}", item.name)}
        className="flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-300 hover:bg-violet hover:text-blanc"
      >
        <Plus size={13} />
      </button>
    </div>
  );
}

/* --- Barre basse : ce que le visiteur a retenu --- */

export function SelectionTray() {
  const { t } = useI18n();
  const { entries, count, clear } = useSelection();
  const [open, setOpen] = useState(false);

  if (!count) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] px-4 pb-4 sm:px-6 sm:pb-6">
      <div className="nubi-glass mx-auto max-w-[680px] rounded-carte border-violet/35 bg-encre/92 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
        >
          <span className="flex items-center gap-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-clair/45 text-violet-clair">
              <ShoppingBag size={14} />
            </span>

            <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-blanc">
              {(count > 1 ? t.carte.trayCountMany : t.carte.trayCountOne).replace(
                "{n}",
                String(count)
              )}
            </span>
          </span>

          <span className="text-[9px] uppercase tracking-[0.25em] text-mauve-clair/75">
            {open ? t.carte.trayReduce : t.carte.trayView}
          </span>
        </button>

        {open && (
          <div className="border-t border-mauve/25 px-5 py-5">
            <ul className="space-y-3">
              {entries.map((entry) => (
                <li
                  key={entry.slug}
                  className="flex items-center justify-between gap-4 text-[11px] text-mauve-clair/75"
                >
                  <span className="truncate">
                    {entry.name}
                    <span className="ml-2 text-violet-clair">×{entry.quantity}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={clear}
                className="inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.25em] text-mauve-clair/75 transition-colors duration-300 hover:text-blanc"
              >
                <X size={12} />
                {t.carte.trayClear}
              </button>

              <Link
                href="/book"
                className="inline-flex items-center gap-3 rounded-full bg-violet px-5 py-3 text-[9px] font-medium uppercase tracking-[0.25em] text-blanc transition-colors duration-500 hover:bg-violet-clair hover:text-encre"
              >
                <Check size={13} />
                {t.carte.trayReserve}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
