"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  CreditCard,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Settings,
  User,
  X,
} from "lucide-react";

type ReservationStatus =
  | "confirmed"
  | "pending"
  | "completed"
  | "cancelled";

type Reservation = {
  id: string;
  reference: string;
  date: string;
  time: string;
  guests: number;
  chair: number;
  status: ReservationStatus;
  amount: number;
  paymentStatus: "paid" | "pending" | "refunded";
};

const RESERVATIONS: Reservation[] = [
  {
    id: "1",
    reference: "NUB-000184",
    date: "2026-09-19",
    time: "20:00",
    guests: 4,
    chair: 4,
    status: "confirmed",
    amount: 10000,
    paymentStatus: "paid",
  },
  {
    id: "2",
    reference: "NUB-000157",
    date: "2026-08-30",
    time: "19:30",
    guests: 2,
    chair: 2,
    status: "completed",
    amount: 10000,
    paymentStatus: "paid",
  },
  {
    id: "3",
    reference: "NUB-000102",
    date: "2026-07-12",
    time: "21:00",
    guests: 3,
    chair: 5,
    status: "completed",
    amount: 10000,
    paymentStatus: "paid",
  },
];

const USER = {
  firstName: "Jean",
  lastName: "Dupont",
  email: "jean.dupont@email.com",
  phone: "+229 97 00 00 00",
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function formatShortDate(date: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

function formatAmount(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount);
}

function StatusBadge({
  status,
}: {
  status: ReservationStatus;
}) {
  const config = {
    confirmed: {
      label: "Confirmée",
      icon: Check,
    },
    pending: {
      label: "En attente",
      icon: Clock3,
    },
    completed: {
      label: "Terminée",
      icon: Check,
    },
    cancelled: {
      label: "Annulée",
      icon: X,
    },
  };

  const current = config[status];
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${
        status === "confirmed"
          ? "border-black bg-black text-white"
          : status === "completed"
            ? "border-neutral-200 bg-neutral-100 text-neutral-700"
            : status === "pending"
              ? "border-neutral-300 bg-white text-neutral-700"
              : "border-neutral-200 bg-neutral-100 text-neutral-500"
      }`}
    >
      <Icon size={12} strokeWidth={2} />
      {current.label}
    </span>
  );
}

function ReservationCard({
  reservation,
}: {
  reservation: Reservation;
}) {
  return (
    <div className="group border border-neutral-200 bg-white transition-colors hover:border-neutral-400">
      <div className="flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-5">
          <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center border border-neutral-200 bg-[#f7f7f4]">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
              {new Intl.DateTimeFormat("fr-FR", {
                month: "short",
              })
                .format(
                  new Date(`${reservation.date}T12:00:00`)
                )
                .replace(".", "")}
            </span>

            <span className="mt-0.5 text-xl font-semibold tracking-tight">
              {new Date(`${reservation.date}T12:00:00`).getDate()}
            </span>
          </div>

          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <StatusBadge status={reservation.status} />

              <span className="text-xs text-neutral-400">
                {reservation.reference}
              </span>
            </div>

            <h3 className="text-lg font-semibold tracking-tight text-black">
              {formatDate(reservation.date)}
            </h3>

            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-neutral-500">
              <span className="inline-flex items-center gap-2">
                <Clock3 size={15} />
                {reservation.time}
              </span>

              <span className="inline-flex items-center gap-2">
                <User size={15} />
                {reservation.guests}{" "}
                {reservation.guests > 1 ? "personnes" : "personne"}
              </span>

              <span className="inline-flex items-center gap-2">
                <span className="flex h-4 w-4 items-center justify-center rounded-full border border-neutral-400 text-[8px]">
                  {reservation.chair}
                </span>
                Chaise #{reservation.chair}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-6 border-t border-neutral-100 pt-5 lg:min-w-[230px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-neutral-400">
              Paiement
            </p>

            <p className="mt-1 text-sm font-medium">
              {reservation.paymentStatus === "paid"
                ? "Payé"
                : reservation.paymentStatus === "pending"
                  ? "En attente"
                  : "Remboursé"}
            </p>

            <p className="mt-0.5 text-sm text-neutral-500">
              {formatAmount(reservation.amount)} FCFA
            </p>
          </div>

          <button
            type="button"
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-neutral-200 transition-colors hover:border-black hover:bg-black hover:text-white"
            aria-label={`Voir ${reservation.reference}`}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState<
    "upcoming" | "history"
  >("upcoming");

  const upcomingReservations = useMemo(() => {
    return RESERVATIONS.filter(
      (reservation) =>
        reservation.status === "confirmed" ||
        reservation.status === "pending"
    );
  }, []);

  const historyReservations = useMemo(() => {
    return RESERVATIONS.filter(
      (reservation) =>
        reservation.status === "completed" ||
        reservation.status === "cancelled"
    );
  }, []);

  return (
    <main className="min-h-screen bg-white text-black">
      {/* HEADER */}

      {/* PAGE */}
      <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-10 sm:px-8 lg:px-12 lg:pt-14">
        {/* TITLE */}
        <section className="border-b border-black pb-10">
          <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:items-end">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400">
                Espace personnel
              </p>

              <h1 className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl lg:text-6xl">
                Mon compte
              </h1>
            </div>

            <div className="max-w-xl lg:justify-self-end">
              <p className="text-base leading-7 text-neutral-500">
                Retrouvez vos réservations, vos informations
                personnelles et votre historique chez NUBI.
              </p>
            </div>
          </div>
        </section>

        {/* ACCOUNT GRID */}
        <section className="grid gap-6 py-8 lg:grid-cols-[320px_1fr]">
          {/* PROFILE */}
          <aside className="h-fit border border-neutral-200 bg-[#f7f7f4]">
            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
                  {USER.firstName.charAt(0)}
                  {USER.lastName.charAt(0)}
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold">
                    {USER.firstName} {USER.lastName}
                  </h2>

                  <p className="truncate text-sm text-neutral-500">
                    Membre NUBI
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-neutral-200">
              <Link
                href="#reservations"
                className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 text-sm font-medium transition-colors hover:bg-white"
              >
                <span className="flex items-center gap-3">
                  <CalendarDays size={17} />
                  Réservations
                </span>

                <ChevronRight size={16} />
              </Link>

              <Link
                href="#profile"
                className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 text-sm font-medium transition-colors hover:bg-white"
              >
                <span className="flex items-center gap-3">
                  <User size={17} />
                  Informations personnelles
                </span>

                <ChevronRight size={16} />
              </Link>

              <Link
                href="#payments"
                className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 text-sm font-medium transition-colors hover:bg-white"
              >
                <span className="flex items-center gap-3">
                  <CreditCard size={17} />
                  Paiements
                </span>

                <ChevronRight size={16} />
              </Link>

              <Link
                href="#settings"
                className="flex items-center justify-between px-6 py-4 text-sm font-medium transition-colors hover:bg-white"
              >
                <span className="flex items-center gap-3">
                  <Settings size={17} />
                  Paramètres
                </span>

                <ChevronRight size={16} />
              </Link>
            </div>

            <div className="border-t border-neutral-200 p-6">
              <button
                type="button"
                className="flex w-full items-center gap-3 text-sm text-neutral-500 transition-colors hover:text-black"
              >
                <LogOut size={17} />
                Se déconnecter
              </button>
            </div>
          </aside>

          {/* CONTENT */}
          <div className="min-w-0">
            {/* RESERVATIONS */}
            <section id="reservations">
              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Votre activité
                  </p>

                  <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                    Réservations
                  </h2>
                </div>

                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
                >
                  Nouvelle réservation
                  <ArrowRight size={15} />
                </Link>
              </div>

              {/* TABS */}
              <div className="mb-5 flex border-b border-neutral-200">
                <button
                  type="button"
                  onClick={() => setActiveTab("upcoming")}
                  className={`border-b-2 px-1 pb-3 mr-7 text-sm font-medium transition-colors ${
                    activeTab === "upcoming"
                      ? "border-black text-black"
                      : "border-transparent text-neutral-400 hover:text-black"
                  }`}
                >
                  À venir
                  <span className="ml-2 text-xs text-neutral-400">
                    {upcomingReservations.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("history")}
                  className={`border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
                    activeTab === "history"
                      ? "border-black text-black"
                      : "border-transparent text-neutral-400 hover:text-black"
                  }`}
                >
                  Historique
                  <span className="ml-2 text-xs text-neutral-400">
                    {historyReservations.length}
                  </span>
                </button>
              </div>

              <div className="space-y-4">
                {activeTab === "upcoming" ? (
                  upcomingReservations.length > 0 ? (
                    upcomingReservations.map((reservation) => (
                      <ReservationCard
                        key={reservation.id}
                        reservation={reservation}
                      />
                    ))
                  ) : (
                    <EmptyReservations />
                  )
                ) : historyReservations.length > 0 ? (
                  historyReservations.map((reservation) => (
                    <ReservationCard
                      key={reservation.id}
                      reservation={reservation}
                    />
                  ))
                ) : (
                  <EmptyReservations />
                )}
              </div>
            </section>

            {/* PROFILE */}
            <section
              id="profile"
              className="mt-12 border-t border-neutral-200 pt-10"
            >
              <div className="mb-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Compte
                  </p>

                  <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                    Informations personnelles
                  </h2>
                </div>

                <button
                  type="button"
                  className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
                >
                  <Pencil size={15} />
                  Modifier
                </button>
              </div>

              <div className="grid border border-neutral-200 sm:grid-cols-2">
                <InfoItem
                  icon={<User size={17} />}
                  label="Nom"
                  value={`${USER.firstName} ${USER.lastName}`}
                />

                <InfoItem
                  icon={<Mail size={17} />}
                  label="Email"
                  value={USER.email}
                />

                <InfoItem
                  icon={<Phone size={17} />}
                  label="Téléphone"
                  value={USER.phone}
                />

                <InfoItem
                  icon={<MapPin size={17} />}
                  label="Localisation"
                  value="Cotonou, Bénin"
                />
              </div>
            </section>

            {/* PAYMENTS */}
            <section
              id="payments"
              className="mt-12 border-t border-neutral-200 pt-10"
            >
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
                  Transactions
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  Paiements
                </h2>
              </div>

              <div className="overflow-hidden border border-neutral-200">
                <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-neutral-200 bg-[#f7f7f4] px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400 sm:grid-cols-[1fr_150px_130px]">
                  <span>Réservation</span>
                  <span>Date</span>
                  <span className="text-right">Montant</span>
                </div>

                {RESERVATIONS.filter(
                  (reservation) =>
                    reservation.paymentStatus === "paid"
                ).map((reservation) => (
                  <div
                    key={reservation.id}
                    className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-neutral-100 px-5 py-5 last:border-b-0 sm:grid-cols-[1fr_150px_130px]"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {reservation.reference}
                      </p>

                      <p className="mt-1 text-xs text-neutral-400">
                        Paiement confirmé
                      </p>
                    </div>

                    <span className="text-sm text-neutral-500">
                      {formatShortDate(reservation.date)}
                    </span>

                    <span className="text-right text-sm font-medium">
                      {formatAmount(reservation.amount)} FCFA
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* SETTINGS */}
            <section
              id="settings"
              className="mt-12 border-t border-neutral-200 pt-10"
            >
              <div className="mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-400">
                  Préférences
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  Paramètres
                </h2>
              </div>

              <div className="divide-y divide-neutral-200 border border-neutral-200">
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-5 py-5 text-left transition-colors hover:bg-[#f7f7f4]"
                >
                  <div>
                    <p className="text-sm font-medium">
                      Notifications
                    </p>

                    <p className="mt-1 text-sm text-neutral-500">
                      Gérer les emails et rappels de réservation
                    </p>
                  </div>

                  <ChevronRight size={18} />
                </button>

                <button
                  type="button"
                  className="flex w-full items-center justify-between px-5 py-5 text-left transition-colors hover:bg-[#f7f7f4]"
                >
                  <div>
                    <p className="text-sm font-medium">
                      Sécurité
                    </p>

                    <p className="mt-1 text-sm text-neutral-500">
                      Mot de passe et sécurité du compte
                    </p>
                  </div>

                  <ChevronRight size={18} />
                </button>

                <button
                  type="button"
                  className="flex w-full items-center justify-between px-5 py-5 text-left transition-colors hover:bg-[#f7f7f4]"
                >
                  <div>
                    <p className="text-sm font-medium">
                      Confidentialité
                    </p>

                    <p className="mt-1 text-sm text-neutral-500">
                      Gérer vos données personnelles
                    </p>
                  </div>

                  <ChevronRight size={18} />
                </button>
              </div>
            </section>
          </div>
        </section>
      </div>

    </main>
  );
}

function InfoItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="border-b border-neutral-200 p-5 last:border-b-0 sm:nth-[2n+1]:border-r">
      <div className="flex items-start gap-4">
        <div className="mt-0.5 text-neutral-400">{icon}</div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
            {label}
          </p>

          <p className="mt-2 text-sm font-medium">{value}</p>
        </div>
      </div>
    </div>
  );
}

function EmptyReservations() {
  return (
    <div className="border border-neutral-200 bg-[#f7f7f4] px-6 py-12 text-center">
      <CalendarDays
        size={24}
        className="mx-auto text-neutral-400"
        strokeWidth={1.5}
      />

      <h3 className="mt-4 text-lg font-semibold">
        Aucune réservation
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-500">
        Vous n'avez aucune réservation dans cette section.
      </p>

      <Link
        href="/book"
        className="mt-6 inline-flex items-center gap-2 bg-black px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
      >
        Réserver une table
        <ArrowRight size={15} />
      </Link>
    </div>
  );
}
