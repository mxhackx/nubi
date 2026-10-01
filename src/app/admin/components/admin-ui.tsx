"use client";

import {
  ReactNode,
  useEffect,
  useState,
} from "react";
import {
  CircleAlert,
  Loader2,
  TriangleAlert,
  X,
} from "lucide-react";
import { Display, Eyebrow } from "@/components/nubi-ui";
import { AdminButton, IconButton } from "./admin-fields";

/* ============================================================
   ADMIN — EN-TÊTE DE PAGE
============================================================ */

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: ReactNode;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-6 border-b border-encre/10 pb-7 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <div className="mb-3">
          <Eyebrow surface="clair">{eyebrow}</Eyebrow>
        </div>

        <Display as="h1" surface="clair" className="text-[clamp(1.9rem,3.4vw,2.5rem)]">
          {title}
        </Display>

        <p className="mt-2 max-w-2xl text-[13px] leading-6 text-encre/70">
          {description}
        </p>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}

/* ============================================================
   ADMIN — STATISTIQUES
============================================================ */

export function StatGroup({
  items,
}: {
  items: {
    label: string;
    value: number | string;
    detail?: string;
  }[];
}) {
  return (
    <div
      className={`grid grid-cols-2 border-b border-encre/10 sm:grid-cols-4 ${items.length > 4 ? "lg:grid-cols-4" : ""}`}
    >
      {items.map((item, index) => (
        <div
          key={item.label}
          className={`px-5 py-6 ${index === 0 ? "pl-0" : ""} ${
            index < items.length - 1
              ? "border-r border-encre/10"
              : ""
          } ${index >= 2 ? "border-t border-encre/10 sm:border-t-0" : ""}`}
        >
          <p className="text-[10px] uppercase tracking-[0.18em] text-encre/60">
            {item.label}
          </p>

          <p className="mt-2 font-revolve text-[25px] leading-none tracking-[-0.02em] text-encre">
            {item.value}
          </p>

          {item.detail && (
            <p className="mt-2 text-[10px] text-encre/60">
              {item.detail}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   ADMIN — BANDEAU
============================================================ */

export function Notice({
  tone = "info",
  children,
  onDismiss,
}: {
  tone?: "info" | "success" | "error";
  children: ReactNode;
  onDismiss?: () => void;
}) {
  /* Le succès n'a pas de vert dans cette palette : il prend le bleu
     profond du ciel de terrasse. L'erreur prend le vin. */
  const tones = {
    info: "border-encre/12 bg-white text-encre/70",
    success:
      "border-ciel-clair/30 bg-ciel-clair/[0.08] text-ciel-profond",
    error:
      "border-rouge-vin/25 bg-rouge-vin/[0.05] text-rouge-vin",
  } as const;

  return (
    <div
      className={`flex items-start gap-3 border px-4 py-3 text-[12px] leading-5 ${tones[tone]}`}
    >
      {tone === "error" ? (
        <TriangleAlert
          size={15}
          strokeWidth={1.7}
          className="mt-0.5 shrink-0"
        />
      ) : (
        <CircleAlert
          size={15}
          strokeWidth={1.7}
          className="mt-0.5 shrink-0"
        />
      )}

      <div className="min-w-0 flex-1">{children}</div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fermer"
          className="shrink-0 opacity-45 transition hover:opacity-80"
        >
          <X size={14} strokeWidth={1.8} />
        </button>
      )}
    </div>
  );
}

/* ============================================================
   ADMIN — ETAT VIDE
============================================================ */

export function EmptyState({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: typeof Loader2;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center border border-encre/12 bg-white">
        <Icon
          size={20}
          strokeWidth={1.5}
          className="text-encre/60"
        />
      </div>

      <Display as="h2" surface="clair" className="mt-5 text-[18px]">
        {title}
      </Display>

      <p className="mt-2 max-w-md text-[12px] leading-5 text-encre/70">
        {text}
      </p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ============================================================
   ADMIN — PASTILLE
============================================================ */

export type ChipTone =
  | "neutral"
  | "brand"
  | "muted"
  | "danger"
  | "calm"
  | "warm";

export function Chip({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: ChipTone;
}) {
  /* `feu` reste le seul signal de marque : les états de gestion
     utilisent le bleu (validé), le brun (à traiter) et le lie-de-vin
     (rompu). */
  const tones = {
    neutral: "border border-encre/12 bg-white text-encre/70",
    brand: "border border-feu/30 bg-feu/[0.10] text-brique",
    calm:
      "border border-ciel-clair/35 bg-ciel-clair/[0.10] text-ciel-profond",
    warm: "border border-cuir/25 bg-sable/[0.18] text-cuir",
    muted: "border border-transparent bg-encre/[0.06] text-encre/70",
    danger:
      "border border-rouge-vin/25 bg-rouge-vin/[0.06] text-rouge-vin",
  } as const;

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

/* ============================================================
   ADMIN — FENÊTRE
============================================================ */

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  width = "max-w-[720px]",
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}) {
  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-encre/60"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative flex max-h-[92vh] w-full ${width} flex-col overflow-hidden border border-encre/15 bg-blanc shadow-[0_30px_80px_rgba(0,0,0,0.22)]`}
      >
        <div className="flex shrink-0 items-start justify-between gap-6 border-b border-encre/10 bg-white px-6 py-5">
          <div>
            <Display as="h2" surface="clair" className="text-[19px]">
              {title}
            </Display>

            {description && (
              <p className="mt-1 text-[11px] leading-5 text-encre/70">
                {description}
              </p>
            )}
          </div>

          <IconButton
            label="Fermer"
            onClick={onClose}
          >
            <X size={16} strokeWidth={1.7} />
          </IconButton>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-white px-6 py-6">
          {children}
        </div>

        {footer && (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-encre/10 px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   ADMIN — CONFIRMATION
============================================================ */

export function ConfirmDialog({
  open,
  title,
  description,
  details,
  confirmLabel = "Supprimer",
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  details?: ReactNode;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      width="max-w-[480px]"
      footer={
        <>
          <AdminButton
            variant="outline"
            size="sm"
            onClick={onCancel}
          >
            Annuler
          </AdminButton>

          <AdminButton
            variant="danger"
            size="sm"
            disabled={busy}
            onClick={onConfirm}
          >
            {busy && (
              <Loader2
                size={14}
                className="animate-spin"
              />
            )}
            {confirmLabel}
          </AdminButton>
        </>
      }
    >
      <p className="text-[13px] leading-6 text-encre/70">
        {description}
      </p>

      {details && (
        <div className="mt-4">{details}</div>
      )}
    </Modal>
  );
}

/* ============================================================
   ADMIN — PASTILLE D'ENVOI
============================================================ */

export function useFlash() {
  const [flash, setFlash] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!flash) return;

    const timer = window.setTimeout(
      () => setFlash(null),
      6000
    );

    return () => window.clearTimeout(timer);
  }, [flash]);

  return {
    flash,
    setSuccess: (text: string) =>
      setFlash({ tone: "success", text }),
    setError: (text: string) =>
      setFlash({ tone: "error", text }),
    clear: () => setFlash(null),
  };
}
