"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  ShoppingBag,
} from "lucide-react";

interface OrderItem {
  id: string;
  name: string;
  price: string;
  image: string;
  quantity: number;
}

interface Order {
  id: string;
  createdAt: string;
  status:
    | "pending"
    | "confirmed"
    | "preparing"
    | "completed"
    | "cancelled";
  items: OrderItem[];
  total: number;
  reservation?: {
    date: string;
    time: string;
    guests: number;
  } | null;
}

const statusLabels: Record<Order["status"], string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  preparing: "En préparation",
  completed: "Terminée",
  cancelled: "Annulée",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedOrders = localStorage.getItem("restaurant-orders");

    if (storedOrders) {
      try {
        const parsed = JSON.parse(storedOrders);

        if (Array.isArray(parsed)) {
          setOrders(parsed);
        }
      } catch (error) {
        console.error("Impossible de récupérer les commandes :", error);
      }
    }

    setLoading(false);
  }, []);

  const activeOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          order.status !== "completed" &&
          order.status !== "cancelled"
      ),
    [orders]
  );

  const pastOrders = useMemo(
    () =>
      orders.filter(
        (order) =>
          order.status === "completed" ||
          order.status === "cancelled"
      ),
    [orders]
  );

  const formatDate = (date: string) => {
    try {
      return new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(date));
    } catch {
      return date;
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#fafaf9] text-neutral-950">
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-4 w-4 animate-pulse rounded-full bg-neutral-950" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafaf9] text-neutral-950">
      <section className="mx-auto max-w-5xl px-6 py-8 md:px-10 md:py-12">

        {/* TOP NAV */}
        <div className="flex items-center justify-between">
          <Link
            href="/account"
            className="group inline-flex items-center gap-2 text-[13px] text-neutral-500 transition-colors hover:text-neutral-950"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
            Compte
          </Link>

          <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-neutral-400">
            Maison
          </span>
        </div>

        {/* HEADER */}
        <header className="mt-24 border-b border-neutral-200 pb-10 md:mt-32">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-neutral-400">
            Espace personnel
          </p>

          <div className="mt-5 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <h1 className="max-w-3xl text-5xl font-medium leading-[0.92] tracking-[-0.065em] sm:text-7xl md:text-8xl">
              Vos commandes
              <span className="font-normal italic">.</span>
            </h1>

            <Link
              href="/menu"
              className="group mb-1 inline-flex items-center gap-2 text-[13px] font-medium underline decoration-neutral-300 underline-offset-8 transition-colors hover:decoration-neutral-950"
            >
              Voir le menu
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </header>

        {orders.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="mt-14 md:mt-20">

            {/* ACTIVE */}
            {activeOrders.length > 0 && (
              <section>
                <SectionLabel>
                  Commande actuelle
                </SectionLabel>

                <div className="mt-7">
                  {activeOrders.map((order) => (
                    <OrderDetail
                      key={order.id}
                      order={order}
                      formatDate={formatDate}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* HISTORY */}
            {pastOrders.length > 0 && (
              <section
                className={
                  activeOrders.length > 0
                    ? "mt-24"
                    : ""
                }
              >
                <SectionLabel>
                  Historique
                </SectionLabel>

                <div className="mt-7">
                  {pastOrders.map((order) => (
                    <OrderDetail
                      key={order.id}
                      order={order}
                      formatDate={formatDate}
                      historical
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* FOOTER */}
        <footer className="mt-28 border-t border-neutral-200 pt-8 pb-12">
          <div className="flex flex-col justify-between gap-4 text-[12px] text-neutral-400 sm:flex-row">
            <span>
              Votre maison, votre table.
            </span>

            <div className="flex gap-6">
              <Link
                href="/book"
                className="transition-colors hover:text-neutral-950"
              >
                Réserver
              </Link>

              <Link
                href="/menu"
                className="transition-colors hover:text-neutral-950"
              >
                Menu
              </Link>
            </div>
          </div>
        </footer>

      </section>
    </main>
  );
}

function SectionLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-neutral-400">
        {children}
      </span>

      <span className="h-px flex-1 bg-neutral-200" />
    </div>
  );
}

interface OrderDetailProps {
  order: Order;
  formatDate: (date: string) => string;
  historical?: boolean;
}

function OrderDetail({
  order,
  formatDate,
  historical = false,
}: OrderDetailProps) {
  return (
    <article
      className={`border-b border-neutral-200 ${
        historical ? "pb-8" : "pb-12"
      }`}
    >

      {/* ORDER TOP */}
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">

        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-400">
              #{order.id}
            </span>

            <span className="h-1 w-1 rounded-full bg-neutral-300" />

            <span
              className={`text-[11px] font-medium ${
                order.status === "cancelled"
                  ? "text-neutral-400"
                  : order.status === "completed"
                    ? "text-neutral-500"
                    : "text-neutral-950"
              }`}
            >
              {statusLabels[order.status]}
            </span>
          </div>

          <p className="mt-3 text-sm text-neutral-500">
            {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="text-left md:text-right">
          <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-400">
            Total
          </p>

          <p className="mt-1 text-2xl font-medium tracking-[-0.04em]">
            {order.total.toFixed(2)} €
          </p>
        </div>

      </div>

      {/* ITEMS */}
      <div className="mt-8">
        {order.items.map((item) => (
          <div
            key={item.id}
            className="group flex items-center gap-5 border-t border-neutral-100 py-5"
          >
            <div
              className="h-16 w-16 shrink-0 bg-cover bg-center grayscale-[15%] transition duration-500 group-hover:grayscale-0"
              style={{
                backgroundImage: `url("${item.image}")`,
              }}
            />

            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium tracking-[-0.01em]">
                {item.name}
              </p>

              <p className="mt-1 text-[12px] text-neutral-400">
                {item.quantity} × {item.price}
              </p>
            </div>

            <p className="text-sm font-medium">
              {(
                Number(
                  item.price
                    .replace(/[^\d.,]/g, "")
                    .replace(",", ".")
                ) * item.quantity
              ).toFixed(2)} €
            </p>
          </div>
        ))}
      </div>

      {/* RESERVATION */}
      {order.reservation && (
        <div className="mt-5 border-t border-neutral-200 pt-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-center gap-3">
              <CalendarDays className="h-4 w-4 text-neutral-400" />

              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                  Table réservée
                </p>

                <p className="mt-1 text-sm font-medium">
                  {formatDate(order.reservation.date)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-8">

              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                  Heure
                </p>

                <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
                  <Clock3 className="h-3.5 w-3.5 text-neutral-400" />
                  {order.reservation.time}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                  Convives
                </p>

                <p className="mt-1 text-sm font-medium">
                  {order.reservation.guests}
                </p>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* STATUS LINE */}
      {!historical && (
        <div className="mt-7 flex items-center gap-2 text-[12px] text-neutral-400">
          <Check className="h-3.5 w-3.5 text-neutral-950" />

          {order.reservation
            ? "Commande associée à votre réservation."
            : "Commande enregistrée sans réservation."}
        </div>
      )}
    </article>
  );
}

function EmptyState() {
  return (
    <div className="mt-20 grid min-h-[420px] place-items-center border-y border-neutral-200">
      <div className="max-w-md py-20 text-center">

        <ShoppingBag className="mx-auto h-6 w-6 stroke-[1.25] text-neutral-400" />

        <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.28em] text-neutral-400">
          Aucun historique
        </p>

        <h2 className="mt-4 text-3xl font-medium tracking-[-0.04em]">
          Rien ici pour le moment.
        </h2>

        <p className="mt-4 text-sm leading-6 text-neutral-500">
          Votre prochaine commande apparaîtra ici.
        </p>

        <Link
          href="/menu"
          className="mt-8 inline-flex items-center gap-2 text-sm font-medium underline decoration-neutral-300 underline-offset-8 transition hover:decoration-neutral-950"
        >
          Découvrir le menu
          <ArrowRightSmall />
        </Link>

      </div>
    </div>
  );
}

function ArrowRightSmall() {
  return (
    <span className="transition-transform duration-200 group-hover:translate-x-1">
      →
    </span>
  );
}
