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

   Le back-office a sa propre grammaire visuelle : blanc sur
   #F5F3EE, bordures noires très légères, or #D4A44B en signal.
============================================================ */

const inputClassName =
  "w-full rounded-[10px] border border-black/[0.09] bg-white px-3.5 py-2.5 text-[13px] leading-5 text-[#1C1B1A] outline-none transition placeholder:text-black/25 focus:border-black/25 focus:ring-2 focus:ring-[#D4A44B]/15 disabled:cursor-not-allowed disabled:bg-black/[0.03] disabled:text-black/35";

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
          className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40"
        >
          {label}

          {required && (
            <span className="ml-1 text-[#A27820]">*</span>
          )}
        </label>

        {hint && (
          <span className="text-[10px] text-black/35">
            {hint}
          </span>
        )}
      </div>

      {children}

      {error && (
        <p className="mt-2 text-[11px] leading-4 text-[#9B2C2C]">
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
      className="flex w-full items-center justify-between gap-4 rounded-[12px] border border-black/[0.08] bg-white px-4 py-3 text-left transition hover:border-black/15 disabled:cursor-not-allowed disabled:opacity-55"
    >
      <span className="min-w-0">
        <span className="block text-[12px] font-semibold text-black/75">
          {label}
        </span>

        {description && (
          <span className="mt-0.5 block text-[11px] leading-4 text-black/40">
            {description}
          </span>
        )}
      </span>

      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-[#D4A44B]" : "bg-black/[0.12]"
        }`}
      >
        <span
          className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-all ${
            checked ? "left-[23px]" : "left-[3px]"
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
    "bg-[#141312] text-white hover:bg-black disabled:bg-black/25",
  outline:
    "border border-black/[0.09] bg-white text-black/65 hover:border-black/20 hover:text-black disabled:opacity-50",
  gold: "bg-[#D4A44B] text-[#1C1B1A] hover:bg-[#c9963c] disabled:opacity-50",
  danger:
    "border border-[#9B2C2C]/20 bg-[#9B2C2C]/[0.05] text-[#9B2C2C] hover:bg-[#9B2C2C]/[0.09] disabled:opacity-50",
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
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition disabled:cursor-not-allowed ${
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
  tone?: "default" | "danger" | "gold";
  children: ReactNode;
}) {
  const tones = {
    default:
      "border-black/[0.08] text-black/35 hover:border-black/20 hover:text-black/75",
    danger:
      "border-[#9B2C2C]/15 text-[#9B2C2C]/60 hover:border-[#9B2C2C]/35 hover:text-[#9B2C2C]",
    gold: "border-[#D4A44B]/30 text-[#A27820] hover:bg-[#D4A44B]/10",
  } as const;

  return (
    <button
      {...props}
      type={type}
      title={label}
      aria-label={label}
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-white transition disabled:cursor-not-allowed disabled:opacity-30 ${tones[tone]} ${className ?? ""}`}
    >
      {children}
    </button>
  );
}
