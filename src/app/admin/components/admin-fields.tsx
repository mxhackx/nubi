"use client";

import {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

/* ============================================================
   ADMIN — CHAMPS DE FORMULAIRE

   La même grammaire que le site, côté bureau : le jour froid de
   `blanc` porte des cartes blanches, les filets sont de l'encre à
   faible alpha, `feu` reste le seul signal. Rien n'est arrondi.
============================================================ */

const inputClassName =
  "w-full border border-encre/[0.14] bg-white px-3.5 py-2.5 text-[13px] leading-5 text-encre outline-none transition placeholder:text-encre/60 focus:border-feu disabled:cursor-not-allowed disabled:bg-encre/[0.03] disabled:text-encre/60";

/* ------------------------------------------------------------
   FIELD
------------------------------------------------------------ */

export function Field({
  label,
  htmlFor,
  hint,
  required,
  error,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  required?: boolean;
  error?: string | null;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="text-[10px] uppercase tracking-[0.18em] text-encre/60"
        >
          {label}

          {required && (
            <span className="ml-1 text-brique">*</span>
          )}
        </label>

        {hint && (
          <span className="text-[10px] text-encre/60">
            {hint}
          </span>
        )}
      </div>

      {children}

      {error && (
        <p className="mt-2 text-[11px] leading-4 text-rouge-vin">
          {error}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------
   INPUTS
------------------------------------------------------------ */

export function TextInput({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`${inputClassName} ${className ?? ""}`}
    />
  );
}

export function TextArea({
  className,
  rows = 3,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      rows={rows}
      className={`${inputClassName} resize-y ${className ?? ""}`}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`${inputClassName} appearance-none bg-[right_0.9rem_center] bg-no-repeat pr-9 ${className ?? ""}`}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(0,0,0,0.4)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        backgroundPosition: "right 0.9rem center",
      }}
    >
      {children}
    </select>
  );
}

/* ------------------------------------------------------------
   TOGGLE
------------------------------------------------------------ */

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 border border-encre/[0.12] bg-white px-4 py-3 text-left transition hover:border-feu disabled:cursor-not-allowed disabled:opacity-55"
    >
      <span className="min-w-0">
        <span className="block text-[12px] font-semibold text-encre">
          {label}
        </span>

        {description && (
          <span className="mt-0.5 block text-[11px] leading-4 text-encre/70">
            {description}
          </span>
        )}
      </span>

      <span
        className={`relative h-6 w-11 shrink-0 border transition ${
          checked
            ? "border-feu bg-feu"
            : "border-encre/[0.2] bg-encre/[0.06]"
        }`}
      >
        <span
          className={`absolute top-[2px] h-[18px] w-[18px] bg-white transition-all ${
            checked ? "left-[23px]" : "left-[2px]"
          }`}
        />
      </span>
    </button>
  );
}

/* ------------------------------------------------------------
   BOUTON
------------------------------------------------------------ */

const buttonVariants = {
  primary:
    "bg-encre text-blanc hover:bg-rouge-vin disabled:bg-encre/25",
  outline:
    "border border-encre/[0.14] bg-white text-encre/70 hover:border-encre hover:text-encre disabled:opacity-50",
  brand: "bg-feu text-encre hover:bg-brique hover:text-blanc disabled:opacity-50",
  danger:
    "border border-rouge-vin/30 bg-rouge-vin/[0.06] text-rouge-vin hover:bg-rouge-vin hover:text-blanc disabled:opacity-50",
} as const;

export function AdminButton({
  variant = "primary",
  size = "md",
  type = "button",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof buttonVariants;
  size?: "sm" | "md";
  children: ReactNode;
}) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex items-center justify-center gap-2 border font-semibold uppercase tracking-[0.12em] transition disabled:cursor-not-allowed ${
        size === "sm"
          ? "h-9 px-4 text-[11px]"
          : "h-11 px-5 text-[12px]"
      } ${buttonVariants[variant]} ${className ?? ""}`}
    >
      {children}
    </button>
  );
}

/* Bouton icone carré, pour les lignes de liste. */
export function IconButton({
  label,
  tone = "default",
  type = "button",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  tone?: "default" | "danger" | "brand";
  children: ReactNode;
}) {
  const tones = {
    default:
      "border-encre/[0.12] text-encre/60 hover:border-encre/40 hover:text-encre",
    danger:
      "border-rouge-vin/20 text-rouge-vin/70 hover:border-rouge-vin/50 hover:text-rouge-vin",
    brand: "border-feu/35 text-brique hover:bg-feu/10",
  } as const;

  return (
    <button
      {...props}
      type={type}
      title={label}
      aria-label={label}
      className={`flex h-9 w-9 shrink-0 items-center justify-center border bg-white transition disabled:cursor-not-allowed disabled:opacity-30 ${tones[tone]} ${className ?? ""}`}
    >
      {children}
    </button>
  );
}
