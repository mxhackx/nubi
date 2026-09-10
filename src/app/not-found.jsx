"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ChefHat,
  ClipboardList,
  Utensils,
} from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6 text-neutral-950">
      <section className="flex w-full max-w-3xl flex-col items-center text-center">

        {/* Illustration */}
        <div className="relative mb-10 flex h-64 w-full max-w-xl items-center justify-center">

          {/* Table */}
          <div className="absolute bottom-6 h-3 w-64 rounded-full bg-neutral-200" />
          <div className="absolute bottom-0 h-16 w-2 rounded-full bg-neutral-300" />

          {/* Plate */}
          <div className="absolute bottom-14 left-1/2 h-14 w-36 -translate-x-1/2 rounded-full border-4 border-neutral-300 bg-white shadow-sm" />

          {/* Server */}
          <div className="absolute bottom-12 left-1/2 flex -translate-x-1/2 flex-col items-center">

            {/* Head */}
            <div className="relative h-16 w-16 rounded-full bg-neutral-400">
              <div className="absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rounded-full bg-neutral-800" />

              <div className="absolute left-4 top-7 h-1.5 w-1.5 rounded-full bg-neutral-950" />
              <div className="absolute right-4 top-7 h-1.5 w-1.5 rounded-full bg-neutral-950" />

              <div className="absolute left-1/2 top-10 h-1 w-5 -translate-x-1/2 rounded-full bg-neutral-700" />
            </div>

            {/* Body */}
            <div className="mt-2 h-24 w-24 rounded-t-3xl bg-neutral-900">
              <div className="absolute left-1/2 mt-3 h-12 w-1 -translate-x-1/2 bg-neutral-100" />
            </div>

            {/* Arms */}
            <div className="absolute left-[-45px] top-20 h-5 w-20 rotate-[-20deg] rounded-full bg-neutral-900" />
            <div className="absolute right-[-45px] top-20 h-5 w-20 rotate-[20deg] rounded-full bg-neutral-900" />

            {/* Order papers */}
            <div className="absolute -left-20 top-12 rotate-[-15deg] rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs shadow-md">
              Table 4
            </div>

            <div className="absolute -right-20 top-12 rotate-[12deg] rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs shadow-md">
              Table 7
            </div>
          </div>

          {/* Floating question marks */}
          <span className="absolute left-16 top-8 text-3xl font-bold text-neutral-300">
            ?
          </span>

          <span className="absolute right-16 top-16 text-4xl font-bold text-neutral-300">
            ?
          </span>

        </div>

        <div className="flex items-center gap-2 text-sm font-medium text-neutral-400">
          <ClipboardList className="h-4 w-4" />
          <span>Commande introuvable</span>
        </div>

        <h1 className="mt-3 text-7xl font-bold tracking-tighter sm:text-8xl">
          404
        </h1>

        <h2 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
          Oups... quelle était votre commande ?
        </h2>

        <p className="mt-4 max-w-md text-base leading-7 text-neutral-500">
          Notre serveur cherche encore votre table.
          Il semblerait qu&apos;il ait mélangé quelques commandes en chemin.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-800 hover:shadow-md"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour à l&apos;accueil
          </Link>

          <Link
            href="/menu"
            className="flex items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-medium text-neutral-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:bg-neutral-50"
          >
            <Utensils className="h-4 w-4" />
            Voir le menu
          </Link>
        </div>

        <div className="mt-10 flex items-center gap-2 text-xs text-neutral-400">
          <ChefHat className="h-4 w-4" />
          <span>La cuisine attend toujours les instructions.</span>
        </div>

      </section>
    </main>
  );
}
