"use client";

/* -------------------------------------------------------------------------- */
/*                    PRIMITIVES DE LA CONSOLE D'ADMINISTRATION                */
/* -------------------------------------------------------------------------- */
/*
 * Un seul kit pour les neuf écrans de /admin, dans la langue déclarée par le
 * bloc CONSOLE D'ADMINISTRATION de `globals.css` : blanc, gris, un bleu, et
 * trois couleurs d'état qui ne servent qu'à dire un état.
 *
 * Ce fichier ne pose aucune donnée : il pose des formes. Les statuts y sont
 * listés parce qu'ils doivent se lire de la même façon sur la liste, sur la
 * fiche et sur le tableau de bord — un « CONFIRMED » ne peut pas être vert
 * ici et bleu là.
 */

import { X } from "lucide-react";
import type { ReservationReport } from "@/lib/admin/use-reservation-list";
import {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  useEffect,
} from "react";

/* ============================================================
   FORME DE PAGE
   ============================================================ */

export function PageHeader({
  title,
  note,
  actions,
}: {
  title: string;
  note?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[20px] font-semibold leading-7 tracking-[-0.01em] text-console-encre">
          {title}
        </h1>

        {note ? (
          <p className="mt-1 max-w-2xl text-[13px] leading-5 text-console-note">
            {note}
          </p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}

export function Panel({
  title,
  note,
  actions,
  children,
  className = "",
  padded = true,
}: {
  title?: ReactNode;
  note?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section
      className={`rounded-lg border border-console-line bg-console-fond ${className}`}
    >
      {title || actions ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-console-line-pale px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-[14px] font-semibold leading-5 text-console-encre">
              {title}
            </h2>

            {note ? (
              <p className="mt-0.5 text-[12px] leading-4 text-console-note">
                {note}
              </p>
            ) : null}
          </div>

          {actions ? (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          ) : null}
        </div>
      ) : null}

      <div className={padded ? "p-4" : ""}>{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  note,
  tone = "neutre",
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  tone?: "neutre" | "accent" | "vert" | "rouge" | "orange";
}) {
  const valueTone: Record<string, string> = {
    neutre: "text-console-encre",
    accent: "text-console-accent",
    vert: "text-console-vert",
    rouge: "text-console-rouge",
    orange: "text-console-orange",
  };

  return (
    <div className="rounded-lg border border-console-line bg-console-fond px-4 py-3">
      <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-console-note-claire">
        {label}
      </p>

      <p
        className={`mt-1.5 text-[min(24px,var(--nubi-plainte))] font-semibold leading-8 tracking-[-0.02em] ${valueTone[tone]}`}
      >
        {value}
      </p>

      {note ? (
        <p className="mt-0.5 text-[12px] leading-4 text-console-note">{note}</p>
      ) : null}
    </div>
  );
}

/* ============================================================
   ÉTATS
   ============================================================ */

export type Tone = "neutre" | "accent" | "vert" | "rouge" | "orange";

const badgeTone: Record<Tone, string> = {
  neutre: "border-console-line bg-console-nuage text-console-note",
  accent:
    "border-console-accent/25 bg-console-accent-pale text-console-accent-fonce",
  vert: "border-console-vert/25 bg-console-vert-pale text-console-vert",
  rouge: "border-console-rouge/25 bg-console-rouge-pale text-console-rouge",
  orange:
    "border-console-orange/25 bg-console-orange-pale text-console-orange",
};

export function Badge({
  children,
  tone = "neutre",
}: {
  children: ReactNode;
  tone?: Tone;
}) {
  return (
    <span
      className={`inline-flex h-[22px] items-center gap-1.5 whitespace-nowrap rounded-md border px-2 text-[11px] font-medium ${badgeTone[tone]}`}
    >
      {children}
    </span>
  );
}

/* Les statuts métier, une seule fois, avec leur couleur d'état. */
export const reservationStatus: Record<string, { label: string; tone: Tone }> =
  {
    PENDING: { label: "En attente", tone: "orange" },
    CONFIRMED: { label: "Confirmée", tone: "vert" },
    CANCELLED: { label: "Annulée", tone: "neutre" },
    COMPLETED: { label: "Terminée", tone: "accent" },
    NO_SHOW: { label: "No-show", tone: "rouge" },
  };

export const paymentStatus: Record<string, { label: string; tone: Tone }> = {
  PENDING: { label: "Acompte dû", tone: "orange" },
  PAID: { label: "Acompte payé", tone: "vert" },
  FAILED: { label: "Paiement échoué", tone: "rouge" },
  REFUNDED: { label: "Remboursé", tone: "neutre" },
};

export const contactStatus: Record<string, { label: string; tone: Tone }> = {
  NEW: { label: "Nouveau", tone: "orange" },
  READ: { label: "Lu", tone: "neutre" },
  REPLIED: { label: "Répondu", tone: "vert" },
  ARCHIVED: { label: "Archivé", tone: "neutre" },
};

/* Les trois jetons de `ReviewStatus`, et pas un de plus : la route
   `/api/reviews/[id]` refuse toute autre valeur. « Masqué » est le mot du
   serveur pour un avis qu'on ne montre pas — il ne se supprime pas. */
export const reviewStatus: Record<string, { label: string; tone: Tone }> = {
  PENDING: { label: "À modérer", tone: "orange" },
  PUBLISHED: { label: "Publié", tone: "vert" },
  HIDDEN: { label: "Masqué", tone: "neutre" },
};

/* Les trois jetons de `NewsStatus`. « Brouillon » est l'état de naissance
   d'une actualité — `POST /api/news` écrit `DRAFT` quand le corps ne dit
   rien — et un article dépublié y revient, sa date de publication repartant
   à `null` avec lui. */
export const newsStatus: Record<string, { label: string; tone: Tone }> = {
  DRAFT: { label: "Brouillon", tone: "orange" },
  PUBLISHED: { label: "En ligne", tone: "vert" },
  ARCHIVED: { label: "Archivé", tone: "neutre" },
};

export function StatusBadge({
  kind,
  value,
}: {
  kind: "reservation" | "payment" | "contact" | "review" | "news";
  value: string | null | undefined;
}) {
  const tables = {
    reservation: reservationStatus,
    payment: paymentStatus,
    contact: contactStatus,
    review: reviewStatus,
    news: newsStatus,
  } as const;

  const entry = tables[kind][value ?? ""];

  if (!entry) {
    return <Badge>{value ?? "—"}</Badge>;
  }

  return <Badge tone={entry.tone}>{entry.label}</Badge>;
}

/* ============================================================
   BOUTONS
   ============================================================ */

export const buttonClass = (
  variant: "primary" | "secondary" | "danger" | "ghost" = "secondary",
  size: "sm" | "md" = "md"
) => {
  const base =
    "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

  const sizes = {
    sm: "h-7 px-2.5 text-[12px]",
    md: "h-9 px-3.5 text-[13px]",
  };

  const variants = {
    primary:
      "bg-console-accent text-console-fond hover:bg-console-accent-fonce",
    secondary:
      "border border-console-line bg-console-fond text-console-encre hover:bg-console-nuage",
    danger:
      "border border-console-rouge/30 bg-console-fond text-console-rouge hover:bg-console-rouge-pale",
    ghost: "text-console-note hover:bg-console-nuage hover:text-console-encre",
  };

  return `${base} ${sizes[size]} ${variants[variant]}`;
};

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md";
}) {
  return (
    <button
      type={props.type ?? "button"}
      className={`${buttonClass(variant, size)} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/* ============================================================
   SAISIES
   ============================================================ */

const controlClass =
  "h-9 w-full rounded-md border border-console-line bg-console-fond px-3 text-[13px] text-console-encre outline-none transition-colors placeholder:text-console-note-claire focus:border-console-accent focus:ring-2 focus:ring-console-accent/15 disabled:bg-console-nuage";

const areaClass =
  "w-full rounded-md border border-console-line bg-console-fond px-3 py-2 text-[13px] leading-5 text-console-encre outline-none transition-colors placeholder:text-console-note-claire focus:border-console-accent focus:ring-2 focus:ring-console-accent/15";

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className = "",
}: {
  label?: string;
  hint?: ReactNode;
  error?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      {label ? (
        <label
          htmlFor={htmlFor}
          className="mb-1.5 block text-[12px] font-medium text-console-note"
        >
          {label}
        </label>
      ) : null}

      {children}

      {error ? (
        <p className="mt-1.5 text-[12px] leading-4 text-console-rouge">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[12px] leading-4 text-console-note-claire">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${controlClass} ${className}`} {...props} />;
}

export function Select({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${controlClass} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Textarea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${areaClass} ${className}`} {...props} />;
}

/* ============================================================
   TABLEAU
   ============================================================ */

export function Table({
  head,
  children,
  foot,
}: {
  head: ReactNode[];
  children: ReactNode;
  foot?: ReactNode;
}) {
  /* Le `-m-4` est la moitié d'une loi : une `Table` se pose dans un `Panel`
     laissé à son `padded` par défaut, et les deux se compensent — le tableau
     touche alors le liseré du cadre. Un `Panel padded={false}` garderait ce
     margin négatif sans la compensation : le tableau déborderait du cadre de
     seize pixels sur chaque bord. */
  return (
    <div className="-m-4 overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left">
        <thead>
          <tr className="border-b border-console-line bg-console-nuage">
            {head.map((cell, index) => (
              <th
                key={index}
                scope="col"
                className="whitespace-nowrap px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-console-note"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-console-line-pale">{children}</tbody>

        {foot ? (
          <tfoot>
            <tr className="border-t border-console-line">
              <td colSpan={head.length} className="px-4 py-3">
                {foot}
              </td>
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}

export function Row({
  children,
  onClick,
  active = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <tr
      onClick={onClick}
      className={`text-[13px] ${
        active
          ? "bg-console-accent-pale"
          : onClick
            ? "cursor-pointer hover:bg-console-nuage"
            : "hover:bg-console-nuage/60"
      }`}
    >
      {children}
    </tr>
  );
}

export function Cell({
  children,
  className = "",
  colSpan,
}: {
  children?: ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <td
      colSpan={colSpan}
      className={`px-4 py-3 align-middle text-console-encre ${className}`}
    >
      {children}
    </td>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <span className="text-console-note">{children}</span>;
}

/* ============================================================
   ÉTATS VIDES / CHARGEMENT
   ============================================================ */

export function EmptyState({
  title,
  note,
  action,
}: {
  title: string;
  note?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
      <p className="text-[14px] font-medium text-console-encre">{title}</p>

      {note ? (
        <p className="mt-1 max-w-sm text-[13px] leading-5 text-console-note">
          {note}
        </p>
      ) : null}

      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-busy="true" aria-live="polite">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-9 animate-pulse rounded-md bg-console-line-pale"
        />
      ))}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  if (!children) return null;

  return (
    <p
      role="alert"
      className="rounded-md border border-console-rouge/25 bg-console-rouge-pale px-3 py-2 text-[12px] leading-5 text-console-rouge"
    >
      {children}
    </p>
  );
}

/* ============================================================
   PANNEAU LATÉRAL DE FICHE
   ============================================================ */

export function Drawer({
  open,
  title,
  note,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: ReactNode;
  note?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", onKey);

    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      <div
        className="absolute inset-0 bg-console-encre/30"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        className="absolute inset-y-0 right-0 flex w-full max-w-[520px] flex-col border-l border-console-line bg-console-fond shadow-xl"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-console-line px-4">
          <div className="min-w-0">
            <h2 className="truncate text-[14px] font-semibold">{title}</h2>

            {note ? (
              <p className="truncate text-[12px] text-console-note">{note}</p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-md text-console-note transition-colors hover:bg-console-nuage hover:text-console-encre"
            aria-label="Fermer"
          >
            <X size={17} strokeWidth={1.8} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>

        {footer ? (
          <div className="shrink-0 border-t border-console-line bg-console-nuage px-4 py-3">
            {footer}
          </div>
        ) : null}
      </aside>
    </div>
  );
}

/* Le liseré de rapport, posé au-dessus de la liste : le succès comme le
   refus tiennent la même place. Un écran qui bouge sous chaque geste se
   relit mal, et un serveur qui vient de confirmer une table n'a pas à
   chercher où le message est passé. */
export function ReportStrip({ report }: { report: ReservationReport }) {
  if (!report) return null;

  return (
    <p
      role="status"
      className={`mb-4 rounded-md border px-3 py-2 text-[12px] leading-5 ${
        report.kind === "ok"
          ? "border-console-vert/25 bg-console-vert-pale text-console-vert"
          : "border-console-rouge/25 bg-console-rouge-pale text-console-rouge"
      }`}
    >
      {report.text}
    </p>
  );
}

/* Une ligne « clé : valeur » pour les fiches. */
export function Definition({
  items,
}: {
  items: { label: string; value: ReactNode }[];
}) {
  return (
    <dl className="divide-y divide-console-line-pale rounded-lg border border-console-line bg-console-fond">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-start justify-between gap-4 px-4 py-2.5"
        >
          <dt className="shrink-0 text-[12px] text-console-note">
            {item.label}
          </dt>

          <dd className="min-w-0 text-right text-[13px] text-console-encre">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
