"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Mail,
  Phone,
  ShoppingBag,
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

export default function BookPage() {
  const [sent, setSent] = useState(false);

  const [order, setOrder] = useState<OrderItem[]>([]);
  const [linkOrder, setLinkOrder] = useState(true);

  useEffect(() => {
    const storedOrder = localStorage.getItem("restaurant-order");

    if (!storedOrder) return;

    try {
      const parsedOrder = JSON.parse(storedOrder);

      if (Array.isArray(parsedOrder)) {
        setOrder(parsedOrder);
      }
    } catch (error) {
      console.error("Impossible de récupérer la commande :", error);
    }
  }, []);

  const removeOrderItem = (id: string) => {
    const updatedOrder = order.filter((item) => item.id !== id);

    setOrder(updatedOrder);

    if (updatedOrder.length === 0) {
      localStorage.removeItem("restaurant-order");
    } else {
      localStorage.setItem(
        "restaurant-order",
        JSON.stringify(updatedOrder)
      );
    }
  };

  const getTotal = () => {
    return order.reduce((total, item) => {
      const price = Number(
        item.price.replace(/[^\d.,]/g, "").replace(",", ".")
      );

      return total + price * item.quantity;
    }, 0);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const reservation = {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      date: formData.get("date"),
      time: formData.get("time"),
      guests: formData.get("guests"),
      message: formData.get("message"),

      // La commande est optionnelle
      order: linkOrder && order.length > 0 ? order : null,
    };

    console.log("Réservation :", reservation);

    /*
      Plus tard :
      fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reservation),
      });
    */

    // On considère la commande comme consommée
    // uniquement si elle est liée à la réservation.
    if (linkOrder && order.length > 0) {
      localStorage.removeItem("restaurant-order");
    }

    setSent(true);
  };

  return (
    <main className="min-h-screen bg-white text-neutral-950">
      <section className="mx-auto max-w-7xl px-6 py-8 md:px-10 md:py-12">

        {/* BACK */}
        <Link
          href="/"
          className="group inline-flex items-center gap-2 text-sm text-neutral-500 transition-colors duration-200 hover:text-neutral-950"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
          Retour à l&apos;accueil
        </Link>

        {/* HEADER */}
        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_.55fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-400">
              Réservation
            </p>

            <h1 className="mt-5 text-6xl font-semibold leading-[0.9] tracking-[-0.07em] sm:text-8xl">
              Votre table
              <span className="font-normal italic">.</span>
            </h1>
          </div>

          <div className="max-w-md lg:pb-2">
            <p className="text-base leading-7 text-neutral-500">
              Choisissez votre date, votre heure et le nombre de convives.
              Nous nous occupons du reste.
            </p>
          </div>
        </div>

        {/* CONTENT */}
        <div className="mt-16 grid gap-10 lg:grid-cols-[1.15fr_.85fr] lg:items-start">

          {/* FORM */}
          <div className="rounded-[2rem] border border-neutral-200 bg-neutral-50 p-6 sm:p-8 md:p-10">

            {sent ? (
              <div className="flex min-h-[560px] flex-col items-center justify-center text-center">

                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-950 text-white">
                  <Check className="h-7 w-7" />
                </div>

                <p className="mt-8 text-xs font-semibold uppercase tracking-[0.3em] text-neutral-400">
                  Demande envoyée
                </p>

                <h2 className="mt-4 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
                  C&apos;est réservé.
                </h2>

                <p className="mt-5 max-w-md text-base leading-7 text-neutral-500">
                  Votre demande a bien été enregistrée. Nous vous attendons
                  avec plaisir pour partager un bon moment à table.
                </p>

                <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/"
                    className="rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-800"
                  >
                    Retour à l&apos;accueil
                  </Link>

                  <Link
                    href="/menu"
                    className="rounded-full border border-neutral-200 bg-white px-6 py-3.5 text-sm font-medium text-neutral-950 transition-all duration-200 hover:bg-neutral-100"
                  >
                    Voir le menu
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-neutral-200 pb-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neutral-400">
                      Votre réservation
                    </p>

                    <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">
                      Réserver une table
                    </h2>
                  </div>

                  <CalendarDays className="h-6 w-6 text-neutral-400" />
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="mt-8 space-y-6"
                >

                  {/* NAME */}
                  <label className="block">
                    <span className="text-sm font-semibold">
                      Nom
                    </span>

                    <input
                      required
                      name="name"
                      type="text"
                      placeholder="Votre nom"
                      className="mt-2 h-12 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm text-neutral-950 outline-none transition focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                    />
                  </label>

                  {/* EMAIL + PHONE */}
                  <div className="grid gap-6 sm:grid-cols-2">

                    <label className="block">
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        Email
                        <Mail className="h-4 w-4 text-neutral-400" />
                      </span>

                      <input
                        required
                        name="email"
                        type="email"
                        placeholder="vous@email.com"
                        className="mt-2 h-12 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none transition focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                      />
                    </label>

                    <label className="block">
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        Téléphone
                        <Phone className="h-4 w-4 text-neutral-400" />
                      </span>

                      <input
                        required
                        name="phone"
                        type="tel"
                        placeholder="+229 00 00 00 00"
                        className="mt-2 h-12 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none transition focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                      />
                    </label>

                  </div>

                  {/* DATE + TIME */}
                  <div className="grid gap-6 sm:grid-cols-2">

                    <label className="block">
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        Date
                        <CalendarDays className="h-4 w-4 text-neutral-400" />
                      </span>

                      <input
                        required
                        name="date"
                        type="date"
                        className="mt-2 h-12 w-full rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none transition focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                      />
                    </label>

                    <label className="block">
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        Heure
                        <Clock3 className="h-4 w-4 text-neutral-400" />
                      </span>

                      <select
                        name="time"
                        defaultValue="19:30"
                        className="mt-2 h-12 w-full appearance-none rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none transition focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                      >
                        <option>19:00</option>
                        <option>19:30</option>
                        <option>20:00</option>
                        <option>20:30</option>
                        <option>21:00</option>
                        <option>21:30</option>
                      </select>
                    </label>

                  </div>

                  {/* GUESTS */}
                  <label className="block">
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      Nombre de personnes
                      <Users className="h-4 w-4 text-neutral-400" />
                    </span>

                    <select
                      name="guests"
                      defaultValue="2"
                      className="mt-2 h-12 w-full appearance-none rounded-xl border border-neutral-200 bg-white px-4 text-sm outline-none transition focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                    >
                      <option value="1">1 personne</option>
                      <option value="2">2 personnes</option>
                      <option value="3">3 personnes</option>
                      <option value="4">4 personnes</option>
                      <option value="5">5 personnes</option>
                      <option value="6">6 personnes</option>
                      <option value="7">7 personnes</option>
                      <option value="8">8 personnes</option>
                    </select>
                  </label>

                  {/* ORDER */}
                  {order.length > 0 && (
                    <div className="rounded-2xl border border-neutral-200 bg-white p-5">

                      <div className="flex items-start justify-between gap-4">

                        <div>
                          <div className="flex items-center gap-2">
                            <ShoppingBag className="h-4 w-4" />

                            <p className="text-sm font-semibold">
                              Votre commande
                            </p>
                          </div>

                          <p className="mt-1 text-xs leading-5 text-neutral-500">
                            Vous pouvez préparer votre commande à l&apos;avance
                            et l&apos;associer à votre réservation.
                          </p>
                        </div>

                        <Link
                          href="/menu"
                          className="text-xs font-semibold underline underline-offset-4"
                        >
                          Modifier
                        </Link>

                      </div>

                      {/* TOGGLE */}
                      <button
                        type="button"
                        onClick={() => setLinkOrder((value) => !value)}
                        className="mt-5 flex w-full items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-left transition hover:border-neutral-300"
                      >
                        <div>
                          <p className="text-sm font-medium">
                            Lier à cette réservation
                          </p>

                          <p className="mt-1 text-xs text-neutral-500">
                            {linkOrder
                              ? "Votre commande sera préparée pour cette table."
                              : "La commande restera indépendante."}
                          </p>
                        </div>

                        <div
                          className={`relative h-6 w-11 rounded-full transition ${
                            linkOrder
                              ? "bg-neutral-950"
                              : "bg-neutral-300"
                          }`}
                        >
                          <span
                            className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                              linkOrder
                                ? "left-6"
                                : "left-1"
                            }`}
                          />
                        </div>
                      </button>

                      {/* ITEMS */}
                      <div className="mt-5 divide-y divide-neutral-100 border-t border-neutral-100">

                        {order.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 py-4"
                          >

                            <div
                              className="h-14 w-14 shrink-0 rounded-xl bg-cover bg-center"
                              style={{
                                backgroundImage: `url("${item.image}")`,
                              }}
                            />

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium">
                                {item.name}
                              </p>

                              <p className="mt-1 text-xs text-neutral-500">
                                {item.quantity} × {item.price}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                removeOrderItem(item.id)
                              }
                              className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-950"
                              aria-label={`Supprimer ${item.name}`}
                            >
                              <X className="h-4 w-4" />
                            </button>

                          </div>
                        ))}

                      </div>

                      {/* TOTAL */}
                      <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-4">
                        <span className="text-sm text-neutral-500">
                          Total estimé
                        </span>

                        <span className="text-lg font-semibold">
                          {getTotal().toFixed(2)} €
                        </span>
                      </div>

                    </div>
                  )}

                  {/* SPECIAL REQUEST */}
                  <label className="block">
                    <span className="text-sm font-semibold">
                      Demande particulière
                      <span className="ml-2 font-normal text-neutral-400">
                        (optionnel)
                      </span>
                    </span>

                    <textarea
                      name="message"
                      rows={4}
                      placeholder="Anniversaire, allergie, occasion spéciale..."
                      className="mt-2 w-full resize-none rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm leading-6 outline-none transition focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950"
                    />
                  </label>

                  {/* SUBMIT */}
                  <button
                    type="submit"
                    className="group flex h-13 w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-4 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-800 hover:shadow-lg"
                  >
                    Confirmer la demande

                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>

                  <p className="text-center text-xs leading-5 text-neutral-400">
                    Votre réservation sera confirmée après validation par
                    notre équipe.
                  </p>

                </form>
              </>
            )}
          </div>

          {/* SIDE INFORMATION */}
          <aside className="lg:sticky lg:top-8">

            <div className="overflow-hidden rounded-[2rem] bg-neutral-950 text-white">

              <div
                className="h-64 bg-cover bg-center"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1000&q=85')",
                }}
              />

              <div className="p-7 sm:p-8">

                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-500">
                  Informations
                </p>

                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em]">
                  Prenez place.
                </h2>

                <p className="mt-4 text-sm leading-6 text-neutral-400">
                  Nous faisons de chaque service un moment simple, chaleureux
                  et soigneusement préparé.
                </p>

                <div className="mt-8 space-y-5 border-t border-white/10 pt-7">

                  <div>
                    <p className="text-sm font-medium">
                      Déjeuner
                    </p>

                    <p className="mt-1 text-sm text-neutral-500">
                      Mardi — Samedi · 12:00 — 14:30
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium">
                      Dîner
                    </p>

                    <p className="mt-1 text-sm text-neutral-500">
                      Mardi — Samedi · 19:00 — 23:30
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium">
                      Adresse
                    </p>

                    <p className="mt-1 text-sm text-neutral-500">
                      42 rue de la Table
                      <br />
                      75011 Paris
                    </p>
                  </div>

                </div>

                <Link
                  href="/menu"
                  className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-white"
                >
                  Découvrir le menu

                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>

              </div>
            </div>

          </aside>
        </div>
      </section>
    </main>
  );
}