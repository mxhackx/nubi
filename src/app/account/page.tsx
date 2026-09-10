"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  LogOut,
  Settings,
  Sparkles,
  UserRound,
} from "lucide-react";

export default function AccountPage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");

    if (!token) {
      router.replace("/login?redirect=/account");
      return;
    }

    setCheckingAuth(false);
  }, [router]);

  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-950" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-neutral-950">
      <section className="mx-auto max-w-6xl px-6 py-16 md:px-10 md:py-20">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-8 border-b border-neutral-200 pb-10 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.3em] text-neutral-500">
              Espace personnel
            </p>

            <h1 className="mt-4 text-5xl font-semibold tracking-[-.07em] sm:text-7xl">
              Bonjour, Camille
              <span className="font-normal italic">.</span>
            </h1>

            <p className="mt-4 max-w-lg text-base leading-7 text-neutral-500">
              Gérez votre profil, vos préférences et vos prochaines visites.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="flex items-center gap-2 rounded-full border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-600 transition hover:border-neutral-950 hover:text-neutral-950"
            >
              <Settings className="h-4 w-4" />
              Préférences
            </button>

            <button
              type="button"
              aria-label="Se déconnecter"
              onClick={() => {
                localStorage.removeItem("auth_token");
                router.replace("/login");
              }}
              className="rounded-full border border-neutral-200 p-2.5 text-neutral-500 transition hover:border-neutral-950 hover:text-neutral-950"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* MAIN CARDS */}
        <div className="mt-10 grid gap-5 lg:grid-cols-[1.35fr_.65fr]">

          <div className="rounded-3xl bg-neutral-950 p-7 text-white sm:p-9">
            <p className="text-xs font-bold uppercase tracking-[.25em] text-neutral-400">
              Votre prochaine visite
            </p>

            <h2 className="mt-5 text-3xl font-semibold tracking-[-.04em]">
              Aucune réservation à venir
            </h2>

            <p className="mt-2 text-neutral-400">
              Choisissez une date et laissez-nous préparer votre table.
            </p>

            <Link
              href="/book"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-neutral-950 transition hover:bg-neutral-200"
            >
              Réserver une table
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-3xl border border-neutral-200 bg-neutral-50 p-7 sm:p-9">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm">
                <Sparkles className="h-5 w-5" />
              </span>

              <p className="text-xs font-bold uppercase tracking-[.2em] text-neutral-500">
                Maison privée
              </p>
            </div>

            <h2 className="mt-8 text-2xl font-semibold">
              Membre essentiel
            </h2>

            <p className="mt-3 text-sm leading-6 text-neutral-500">
              3 visites enregistrées. Encore 2 visites pour accéder à nos
              invitations saisonnières.
            </p>

            <div className="mt-7 h-1.5 overflow-hidden rounded-full bg-neutral-200">
              <div className="h-full w-3/5 rounded-full bg-neutral-950" />
            </div>
          </div>
        </div>

        {/* LINKS */}
        <div className="mt-16 grid gap-5 md:grid-cols-3">

          <Link
            href="/booking"
            className="rounded-2xl border border-neutral-200 p-6 transition hover:-translate-y-1 hover:shadow-lg"
          >
            <CalendarDays className="h-5 w-5" />

            <h2 className="mt-6 font-semibold">
              Mes réservations
            </h2>

            <p className="mt-2 text-sm leading-6 text-neutral-500">
              Consulter et gérer vos demandes.
            </p>
          </Link>

          <div className="rounded-2xl border border-neutral-200 p-6">
            <UserRound className="h-5 w-5" />

            <h2 className="mt-6 font-semibold">
              Mon profil
            </h2>

            <p className="mt-2 text-sm leading-6 text-neutral-500">
              camille.roux@example.com
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 p-6">
            <Settings className="h-5 w-5" />

            <h2 className="mt-6 font-semibold">
              Préférences
            </h2>

            <p className="mt-2 text-sm leading-6 text-neutral-500">
              Table calme · Sans allergie déclarée
            </p>
          </div>

        </div>
      </section>
    </main>
  );
}