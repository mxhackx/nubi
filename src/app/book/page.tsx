"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from "lucide-react";

interface OrderItem {
  id: string;
  name: string;
  price: string;
  image: string;
  quantity: number;
}

interface RestaurantTable {
  id: string;
  seats: number;
  x: number;
  y: number;
  shape: "square";
  unavailable?: boolean;
}

type Step = 1 | 2 | 3;

/* =========================================================
   TABLES
   20 tables carrées
   Disposition : 5 colonnes × 4 rangées
   ========================================================= */

const tables: RestaurantTable[] = [
  // Rangée 1
  { id: "T1", seats: 2, x: 20, y: 22, shape: "square" },
  { id: "T2", seats: 4, x: 35, y: 22, shape: "square" },
  { id: "T3", seats: 2, x: 50, y: 22, shape: "square" },
  { id: "T4", seats: 4, x: 65, y: 22, shape: "square" },
  { id: "T5", seats: 2, x: 80, y: 22, shape: "square" },

  // Rangée 2
  { id: "T6", seats: 4, x: 20, y: 39, shape: "square" },
  { id: "T7", seats: 2, x: 35, y: 39, shape: "square" },
  { id: "T8", seats: 4, x: 50, y: 39, shape: "square" },
  {
    id: "T9",
    seats: 2,
    x: 65,
    y: 39,
    shape: "square",
    unavailable: true,
  },
  { id: "T10", seats: 4, x: 80, y: 39, shape: "square" },

  // Rangée 3
  { id: "T11", seats: 2, x: 20, y: 56, shape: "square" },
  { id: "T12", seats: 4, x: 35, y: 56, shape: "square" },
  { id: "T13", seats: 2, x: 50, y: 56, shape: "square" },
  {
    id: "T14",
    seats: 4,
    x: 65,
    y: 56,
    shape: "square",
    unavailable: true,
  },
  { id: "T15", seats: 2, x: 80, y: 56, shape: "square" },

  // Rangée 4
  { id: "T16", seats: 4, x: 20, y: 73, shape: "square" },
  { id: "T17", seats: 2, x: 35, y: 73, shape: "square" },
  { id: "T18", seats: 4, x: 50, y: 73, shape: "square" },
  { id: "T19", seats: 4, x: 65, y: 73, shape: "square" },
  {
    id: "T20",
    seats: 2,
    x: 80,
    y: 73,
    shape: "square",
    unavailable: true,
  },
];

/* =========================================================
   TYPES
   ========================================================= */

interface ProgressProps {
  step: Step;
}

interface RestaurantStepProps {
  onNext: () => void;
}

interface TableSelectionProps {
  tables: RestaurantTable[];
  selectedTable: RestaurantTable | null;
  onSelect: (table: RestaurantTable) => void;
  onBack: () => void;
  onNext: () => void;
}

interface BookingFormProps {
  selectedTable: RestaurantTable;
  order: OrderItem[];
  linkOrder: boolean;
  onToggleOrder: () => void;
  onRemoveOrderItem: (id: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

interface SelectedTableCardProps {
  table: RestaurantTable;
  onChange: () => void;
}

/* =========================================================
   PROGRESS
   ========================================================= */

function Progress({ step }: ProgressProps) {
  const items = [
    {
      number: 1,
      label: "Réservation",
    },
    {
      number: 2,
      label: "Placement",
    },
    {
      number: 3,
      label: "Informations",
    },
  ];

  return (
    <div className="mb-12 flex items-center justify-center">
      {items.map((item, index) => (
        <div
          key={item.number}
          className="flex items-center"
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all ${
                step >= item.number
                  ? "bg-neutral-950 text-white"
                  : "bg-neutral-100 text-neutral-400"
              }`}
            >
              {step > item.number ? (
                <Check className="h-4 w-4" />
              ) : (
                item.number
              )}
            </div>

            <span
              className={`hidden text-[10px] font-bold uppercase tracking-[0.16em] sm:block ${
                step >= item.number
                  ? "text-neutral-950"
                  : "text-neutral-400"
              }`}
            >
              {item.label}
            </span>
          </div>

          {index < items.length - 1 && (
            <div
              className={`mx-4 h-px w-10 transition-all sm:w-20 ${
                step > item.number
                  ? "bg-neutral-950"
                  : "bg-neutral-200"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/* =========================================================
   SUCCESS
   ========================================================= */

function Success() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f6f3] px-6">
      <div className="w-full max-w-xl rounded-[2rem] border border-neutral-200 bg-white p-10 text-center shadow-[0_25px_80px_rgba(0,0,0,.07)] sm:p-14">
        <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-950 text-white">
          <Check className="h-7 w-7" />
        </div>

        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-neutral-400">
          Confirmation
        </p>

        <h1 className="text-3xl font-semibold tracking-tight text-neutral-950">
          Réservation confirmée
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-neutral-500">
          Votre table est réservée. Nous avons également enregistré
          les informations associées à votre réservation.
        </p>

        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-3 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:bg-neutral-800"
        >
          Retour à l'accueil
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}

/* =========================================================
   STEP 1 — RÉSERVATION
   ========================================================= */

function RestaurantStep({
  onNext,
}: RestaurantStepProps) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-10 text-center">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-neutral-400">
          Étape 01
        </p>

        <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
          Votre réservation
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-neutral-500">
          Choisissez le nombre de personnes, la date et l'heure de
          votre visite.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Nombre de personnes */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100">
            <Users className="h-5 w-5 text-neutral-950" />
          </div>

          <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-400">
            Nombre de personnes
          </label>

          <select className="mt-3 w-full appearance-none rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm font-medium outline-none transition focus:border-neutral-950">
            <option>2 personnes</option>
            <option>3 personnes</option>
            <option>4 personnes</option>
            <option>5 personnes</option>
            <option>6 personnes</option>
            <option>7 personnes</option>
            <option>8 personnes</option>
          </select>
        </div>

        {/* Date */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100">
            <CalendarDays className="h-5 w-5 text-neutral-950" />
          </div>

          <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-400">
            Date
          </label>

          <input
            type="date"
            className="mt-3 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm font-medium outline-none transition focus:border-neutral-950"
          />
        </div>

        {/* Heure */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:col-span-2">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-100">
            <Clock3 className="h-5 w-5 text-neutral-950" />
          </div>

          <label className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-400">
            Heure
          </label>

          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {[
              "12:00",
              "13:00",
              "18:00",
              "19:00",
              "20:00",
              "21:00",
            ].map((time, index) => (
              <button
                key={time}
                type="button"
                className={`rounded-xl border px-3 py-3 text-xs font-semibold transition ${
                  index === 3
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-950"
                }`}
              >
                {time}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:bg-neutral-800"
      >
        Choisir ma table
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}

/* =========================================================
   TABLE BUTTON
   ========================================================= */

function RestaurantTableButton({
  table,
  index,
  selected,
  onSelect,
}: {
  table: RestaurantTable;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      disabled={table.unavailable}
      onClick={onSelect}
      aria-label={
        table.unavailable
          ? `Table ${table.id}, indisponible`
          : `Sélectionner la table ${table.id}`
      }
      style={{
        left: `${table.x}%`,
        top: `${table.y}%`,
        animationDelay: `${index * 50}ms`,
      }}
      className={`group absolute z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center animate-[tableIn_.55s_cubic-bezier(.22,1,.36,1)_both] ${
        table.unavailable
          ? "cursor-not-allowed"
          : "cursor-pointer"
      }`}
    >
      {/* Halo au survol */}
      {!table.unavailable && (
        <span
          className={`pointer-events-none absolute -inset-6 rounded-full blur-xl transition-all duration-300 ${
            selected
              ? "bg-black/10 opacity-100"
              : "bg-black/5 opacity-0 group-hover:opacity-100"
          }`}
        />
      )}

      {/* TABLE CARRÉE */}
      <div
        className={`relative flex h-[52px] w-[52px] items-center justify-center rounded-[9px] border transition-all duration-300 sm:h-[58px] sm:w-[58px] ${
          selected
            ? "scale-110 border-neutral-950 bg-neutral-950 text-white shadow-[0_15px_35px_rgba(0,0,0,.22)]"
            : table.unavailable
              ? "border-neutral-300 bg-neutral-200 text-neutral-400"
              : "border-neutral-300 bg-white text-neutral-950 shadow-[0_6px_20px_rgba(0,0,0,.06)] group-hover:scale-105 group-hover:border-neutral-800 group-hover:shadow-[0_12px_28px_rgba(0,0,0,.12)]"
        }`}
      >
        {/* Contour intérieur */}
        <div
          className={`absolute inset-[4px] rounded-[6px] border ${
            selected
              ? "border-white/10"
              : table.unavailable
                ? "border-neutral-300"
                : "border-neutral-100"
          }`}
        />

        {/* Numéro */}
        <div className="relative z-10 text-center">
          <span
            className={`mx-auto flex h-5 w-5 items-center justify-center rounded-[5px] text-[8px] font-bold ${
              selected
                ? "bg-white text-neutral-950"
                : table.unavailable
                  ? "bg-neutral-300 text-neutral-500"
                  : "bg-neutral-950 text-white"
            }`}
          >
            {table.id.replace("T", "")}
          </span>

          <p
            className={`mt-1 text-[6px] font-semibold uppercase tracking-[0.08em] ${
              selected
                ? "text-white/45"
                : "text-neutral-400"
            }`}
          >
            {table.seats} places
          </p>
        </div>

        {/* Sélection */}
        {selected && (
          <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-neutral-950 shadow-md ring-2 ring-neutral-950">
            <Check className="h-2.5 w-2.5" />
          </span>
        )}

        {/* Indisponible */}
        {table.unavailable && (
          <span className="pointer-events-none absolute left-1/2 top-1/2 h-px w-10 -translate-x-1/2 -rotate-45 bg-neutral-400" />
        )}
      </div>

      {/* Label */}
      <span
        className={`mt-2 rounded-full px-2 py-1 text-[6px] font-bold uppercase tracking-[0.12em] transition-all duration-200 ${
          selected
            ? "bg-neutral-950 text-white opacity-100"
            : table.unavailable
              ? "bg-white text-neutral-300 opacity-100"
              : "translate-y-1 border border-neutral-200 bg-white text-neutral-500 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
        }`}
      >
        {table.unavailable
          ? "Indisponible"
          : selected
            ? "Votre table"
            : "Choisir"}
      </span>
    </button>
  );
}

/* =========================================================
   STEP 2 — PLAN DE SALLE
   ========================================================= */

function TableSelection({
  tables,
  selectedTable,
  onSelect,
  onBack,
  onNext,
}: TableSelectionProps) {
  const availableTables = useMemo(
    () =>
      tables.filter(
        (table) => !table.unavailable,
      ),
    [tables],
  );

  return (
    <div>
      <div className="mb-8 text-center">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-neutral-400">
          Étape 02
        </p>

        <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
          Choisissez votre table
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-neutral-500">
          Sélectionnez une table directement sur le plan de la salle.
        </p>
      </div>

      {/* Légende */}
      <div className="mb-6 flex items-center justify-center gap-5 text-[9px] font-bold uppercase tracking-[0.14em] text-neutral-400">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-[3px] border border-neutral-300 bg-white" />
          Disponible
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-[3px] bg-neutral-200" />
          Occupée
        </div>

        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-[3px] bg-neutral-950" />
          Sélectionnée
        </div>
      </div>

      {/* =====================================================
          PLAN
          ===================================================== */}

      <div className="relative min-h-[650px] overflow-hidden rounded-[2rem] border border-neutral-200 bg-[#eeeeea] shadow-[0_20px_60px_rgba(0,0,0,.06)] sm:min-h-[700px]">

        {/* Surface de la salle */}
        <div className="absolute inset-[5%] rounded-[1.75rem] bg-white/65" />

        {/* =================================================
            TABLES
            ================================================= */}

        <div className="absolute inset-[7%]">
          {tables.map((table, index) => (
            <RestaurantTableButton
              key={table.id}
              table={table}
              index={index}
              selected={
                selectedTable?.id === table.id
              }
              onSelect={() => onSelect(table)}
            />
          ))}
        </div>

        {/* =================================================
            BAR
            ================================================= */}

        <div className="absolute bottom-[7%] right-[4%] top-[7%] z-20 w-[12%] min-w-[75px] rounded-[1.4rem] bg-[#deded8]">
          <div className="absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap">
            <span className="text-[8px] font-bold uppercase tracking-[0.22em] text-neutral-500">
              Bar
            </span>
          </div>

          <div className="absolute left-1/2 top-1/2 h-[55%] w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d1d1cb]" />
        </div>

        {/* Informations */}
        <div className="absolute bottom-5 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/90 px-4 py-2 text-[8px] font-bold uppercase tracking-[0.15em] text-neutral-400 shadow-sm">
          {availableTables.length} disponibles · 20 tables
        </div>
      </div>

      {/* Boutons */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onBack}
          className="flex flex-1 items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] text-neutral-700 transition hover:border-neutral-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </button>

        <button
          type="button"
          disabled={!selectedTable}
          onClick={onNext}
          className={`flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-4 text-xs font-bold uppercase tracking-[0.16em] transition ${
            selectedTable
              ? "bg-neutral-950 text-white hover:bg-neutral-800"
              : "cursor-not-allowed bg-neutral-200 text-neutral-400"
          }`}
        >
          Continuer
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   TABLE SÉLECTIONNÉE
   ========================================================= */

function SelectedTableCard({
  table,
  onChange,
}: SelectedTableCardProps) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_10px_35px_rgba(0,0,0,.06)]">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-950 text-white">
            <span className="text-xs font-bold">
              {table.id.replace("T", "")}
            </span>
          </div>

          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-400">
              Table sélectionnée
            </p>

            <p className="mt-1 text-sm font-semibold text-neutral-950">
              Table {table.id.replace("T", "")}
            </p>

            <p className="mt-0.5 text-xs text-neutral-500">
              {table.seats} places
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onChange}
          className="rounded-full border border-neutral-200 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.14em] text-neutral-600 transition hover:border-neutral-950 hover:text-neutral-950"
        >
          Modifier
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   ORDER
   ========================================================= */

function OrderSection({
  order,
  linkOrder,
  onToggleOrder,
  onRemoveOrderItem,
}: {
  order: OrderItem[];
  linkOrder: boolean;
  onToggleOrder: () => void;
  onRemoveOrderItem: (id: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-neutral-950" />

            <h3 className="text-sm font-semibold text-neutral-950">
              Pré-commande
            </h3>
          </div>

          <p className="mt-1 text-xs leading-5 text-neutral-500">
            Préparez votre commande avant votre arrivée.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleOrder}
          className={`relative h-6 w-11 rounded-full transition ${
            linkOrder
              ? "bg-neutral-950"
              : "bg-neutral-200"
          }`}
          aria-label="Activer la pré-commande"
        >
          <span
            className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
              linkOrder ? "left-6" : "left-1"
            }`}
          />
        </button>
      </div>

      {linkOrder && (
        <div className="mt-5 space-y-3">
          {order.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-neutral-50 p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-12 w-12 rounded-lg object-cover"
                />

                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-neutral-950">
                    {item.name}
                  </p>

                  <p className="mt-1 text-[10px] text-neutral-400">
                    {item.quantity} × {item.price}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onRemoveOrderItem(item.id)
                }
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-400 transition hover:text-neutral-950"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}

          {order.length === 0 && (
            <div className="rounded-xl border border-dashed border-neutral-200 py-6 text-center">
              <p className="text-xs text-neutral-400">
                Aucun article pré-commandé.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   INPUT
   ========================================================= */

const inputClass =
  "mt-2 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-950 outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white";

/* =========================================================
   BOOKING FORM
   ========================================================= */

function BookingForm({
  order,
  linkOrder,
  onToggleOrder,
  onRemoveOrderItem,
  onSubmit,
}: BookingFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5"
    >
      <div className="rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="mb-5">
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-400">
            Vos coordonnées
          </p>

          <h2 className="mt-2 text-lg font-semibold text-neutral-950">
            Informations de contact
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* Nom */}
          <div>
            <label
              htmlFor="name"
              className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500"
            >
              Nom complet
            </label>

            <input
              id="name"
              name="name"
              required
              placeholder="Votre nom"
              className={inputClass}
            />
          </div>

          {/* Téléphone */}
          <div>
            <label
              htmlFor="phone"
              className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500"
            >
              Téléphone
            </label>

            <input
              id="phone"
              name="phone"
              required
              placeholder="+229 XX XX XX XX"
              className={inputClass}
            />
          </div>

          {/* Email */}
          <div className="sm:col-span-2">
            <label
              htmlFor="email"
              className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500"
            >
              Adresse email
            </label>

            <input
              id="email"
              type="email"
              name="email"
              required
              placeholder="vous@example.com"
              className={inputClass}
            />
          </div>

          {/* Message */}
          <div className="sm:col-span-2">
            <label
              htmlFor="message"
              className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500"
            >
              Message
            </label>

            <textarea
              id="message"
              name="message"
              rows={4}
              placeholder="Une demande particulière ?"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <OrderSection
        order={order}
        linkOrder={linkOrder}
        onToggleOrder={onToggleOrder}
        onRemoveOrderItem={onRemoveOrderItem}
      />

      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-4 text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:bg-neutral-800"
      >
        Confirmer la réservation
        <Check className="h-4 w-4" />
      </button>
    </form>
  );
}

/* =========================================================
   STEP 3 — INFORMATIONS
   ========================================================= */

function InformationStep({
  selectedTable,
  order,
  linkOrder,
  onToggleOrder,
  onRemoveOrderItem,
  onSubmit,
  onChangeTable,
}: {
  selectedTable: RestaurantTable;
  order: OrderItem[];
  linkOrder: boolean;
  onToggleOrder: () => void;
  onRemoveOrderItem: (id: string) => void;
  onSubmit: (
    event: React.FormEvent<HTMLFormElement>,
  ) => void;
  onChangeTable: () => void;
}) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 text-center">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-neutral-400">
          Étape 03
        </p>

        <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
          Finalisez votre réservation
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-neutral-500">
          Ajoutez vos coordonnées afin de confirmer votre réservation.
        </p>
      </div>

      <div className="mb-5">
        <SelectedTableCard
          table={selectedTable}
          onChange={onChangeTable}
        />
      </div>

      <BookingForm
        selectedTable={selectedTable}
        order={order}
        linkOrder={linkOrder}
        onToggleOrder={onToggleOrder}
        onRemoveOrderItem={onRemoveOrderItem}
        onSubmit={onSubmit}
      />
    </div>
  );
}

/* =========================================================
   PAGE
   ========================================================= */

export default function BookPage() {
  const [step, setStep] = useState<Step>(1);

  const [selectedTable, setSelectedTable] =
    useState<RestaurantTable | null>(null);

  const [submitted, setSubmitted] =
    useState(false);

  const [linkOrder, setLinkOrder] =
    useState(false);

  const [order, setOrder] =
    useState<OrderItem[]>([
      {
        id: "1",
        name: "Menu dégustation",
        price: "12 000 FCFA",
        image:
          "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=300&q=80",
        quantity: 1,
      },
      {
        id: "2",
        name: "Dessert signature",
        price: "4 500 FCFA",
        image:
          "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=300&q=80",
        quantity: 2,
      },
    ]);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [step]);

  const removeOrderItem = (id: string) => {
    setOrder((current) =>
      current.filter(
        (item) => item.id !== id,
      ),
    );
  };

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return <Success />;
  }

  return (
    <main className="min-h-screen bg-[#f6f6f3] text-neutral-950">
      {/* ===================================================
          HEADER
          =================================================== */}

      <header className="border-b border-neutral-200 bg-[#f6f6f3]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </Link>

          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />

            <span className="text-sm font-semibold tracking-tight">
              Restaurant
            </span>
          </div>

          <div className="hidden items-center gap-5 text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400 sm:flex">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3 w-3" />
              Cotonou
            </span>

            <span className="flex items-center gap-1.5">
              <Phone className="h-3 w-3" />
              +229
            </span>
          </div>
        </div>
      </header>

      {/* ===================================================
          CONTENT
          =================================================== */}

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
        <Progress step={step} />

        {/* STEP 1 */}
        {step === 1 && (
          <RestaurantStep
            onNext={() => setStep(2)}
          />
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <TableSelection
            tables={tables}
            selectedTable={selectedTable}
            onSelect={setSelectedTable}
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
          />
        )}

        {/* STEP 3 */}
        {step === 3 && selectedTable && (
          <InformationStep
            selectedTable={selectedTable}
            order={order}
            linkOrder={linkOrder}
            onToggleOrder={() =>
              setLinkOrder(
                (value) => !value,
              )
            }
            onRemoveOrderItem={
              removeOrderItem
            }
            onSubmit={handleSubmit}
            onChangeTable={() =>
              setStep(2)
            }
          />
        )}
      </div>
    </main>
  );
}

/* =========================================================
   ANIMATION
   ========================================================= */

const styles = `
@keyframes tableIn {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(.72);
  }

  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}
`;

if (typeof document !== "undefined") {
  const styleId =
    "restaurant-booking-animations";

  if (!document.getElementById(styleId)) {
    const style =
      document.createElement("style");

    style.id = styleId;
    style.innerHTML = styles;

    document.head.appendChild(style);
  }
}
