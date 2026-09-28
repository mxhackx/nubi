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
    <header className="flex flex-col gap-6 border-b border-black/[0.07] pb-7 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
          {eyebrow}
        </div>

        <h1 className="text-[30px] font-semibold tracking-[-0.035em] sm:text-[36px]">
          {title}
        </h1>

        <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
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
      className={`grid grid-cols-2 border-b border-black/[0.07] sm:grid-cols-4 ${items.length > 4 ? "lg:grid-cols-4" : ""}`}
    >
      {items.map((item, index) => (
        <div
          key={item.label}
          className={`px-5 py-6 ${index === 0 ? "pl-0" : ""} ${
            index < items.length - 1
              ? "border-r border-black/[0.07]"
              : ""
          } ${index >= 2 ? "border-t border-black/[0.07] sm:border-t-0" : ""}`}
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/30">
            {item.label}
          </p>

          <p className="mt-2 text-[25px] font-semibold tracking-[-0.03em]">
            {item.value}
          </p>

          {item.detail && (
            <p className="mt-1 text-[10px] text-black/35">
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
  const tones = {
    info: "border-black/[0.07] bg-white text-black/55",
    success:
      "border-[#D4A44B]/25 bg-[#D4A44B]/[0.07] text-[#7C5A16]",
    error:
      "border-[#9B2C2C]/20 bg-[#9B2C2C]/[0.04] text-[#9B2C2C]",
  } as const;

  return (
    <div
      className={`flex items-start gap-3 rounded-[12px] border px-4 py-3 text-[12px] leading-5 ${tones[tone]}`}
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
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.04]">
        <Icon
          size={20}
          strokeWidth={1.5}
          className="text-black/25"
        />
      </div>

      <h2 className="mt-5 text-[15px] font-semibold">
        {title}
      </h2>

      <p className="mt-2 max-w-md text-[12px] leading-5 text-black/40">
        {text}
      </p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ============================================================
   ADMIN — PASTILLE
============================================================ */

export function Chip({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "gold" | "muted" | "danger";
}) {
  const tones = {
    neutral:
      "border border-black/[0.07] bg-white text-black/55",
    gold: "bg-[#D4A44B]/10 text-[#A27820]",
    muted: "bg-black/[0.05] text-black/40",
    danger: "bg-[#9B2C2C]/[0.07] text-[#9B2C2C]",
  } as const;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium ${tones[tone]}`}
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
        className="absolute inset-0 bg-[#1C1B1A]/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative flex max-h-[92vh] w-full ${width} flex-col overflow-hidden rounded-t-[20px] border border-black/[0.08] bg-[#F5F3EE] shadow-[0_30px_80px_rgba(0,0,0,0.22)] sm:rounded-[20px]`}
      >
        <div className="flex shrink-0 items-start justify-between gap-6 border-b border-black/[0.07] px-6 py-5">
          <div>
            <h2 className="text-[17px] font-semibold tracking-[-0.02em]">
              {title}
            </h2>

            {description && (
              <p className="mt-1 text-[11px] leading-5 text-black/40">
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

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          {children}
        </div>

        {footer && (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-black/[0.07] bg-white px-6 py-4">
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
      <p className="text-[13px] leading-6 text-black/55">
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
