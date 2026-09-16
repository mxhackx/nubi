"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  ChefHat,
  Utensils,
} from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#111214]">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-8 sm:px-10 lg:px-16">

        {/* Header */}
        <header className="flex items-center justify-between">
          <Link
            href="/"
            className="text-xl font-semibold tracking-[-0.04em] transition-opacity hover:opacity-60"
          >
            NUBI
          </Link>

          <Link
            href="/menu"
            className="group flex items-center gap-2 text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950"
          >
            Menu
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </header>

        {/* Main */}
        <section className="flex flex-1 flex-col items-center justify-center py-16 text-center">

          {/* Small label */}
          <div className="mb-8 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-neutral-400">
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-900" />
            Page introuvable
          </div>

          {/* Illustration */}
          <div className="relative mb-10 h-52 w-72 sm:h-60 sm:w-80">

            {/* Floating 404 */}
            <span className="absolute -left-1 top-2 rotate-[-8deg] text-xs font-medium text-neutral-300">
              404
            </span>

            <span className="absolute -right-2 top-10 rotate-[8deg] text-xs font-medium text-neutral-300">
              404
            </span>

            {/* Chair left */}
            <div className="absolute bottom-8 left-8">
              <div className="h-20 w-16 rounded-t-[22px] border-2 border-neutral-300 bg-white" />
              <div className="mx-2 h-10 border-l-2 border-r-2 border-neutral-300" />
            </div>

            {/* Chair right */}
            <div className="absolute bottom-8 right-8">
              <div className="h-20 w-16 rounded-t-[22px] border-2 border-neutral-300 bg-white" />
              <div className="mx-2 h-10 border-l-2 border-r-2 border-neutral-300" />
            </div>

            {/* Table */}
            <div className="absolute bottom-14 left-1/2 h-5 w-64 -translate-x-1/2 rounded-full bg-neutral-900" />

            {/* Table legs */}
            <div className="absolute bottom-0 left-[calc(50%-70px)] h-16 w-2 rounded-full bg-neutral-300" />
            <div className="absolute bottom-0 right-[calc(50%-70px)] h-16 w-2 rounded-full bg-neutral-300" />

            {/* Plate */}
            <div className="absolute bottom-[76px] left-1/2 h-12 w-28 -translate-x-1/2 rounded-full border-2 border-neutral-300 bg-white" />

            {/* Empty glass */}
            <div className="absolute bottom-[88px] left-[calc(50%+38px)] h-9 w-5 rounded-b-md border-2 border-neutral-300 bg-white/70">
              <div className="absolute left-1/2 top-full h-4 w-px -translate-x-1/2 bg-neutral-300" />
            </div>

            {/* Tiny question mark */}
            <span className="absolute left-1/2 top-3 -translate-x-1/2 text-5xl font-light tracking-tighter text-neutral-200">
              ?
            </span>
          </div>

          {/* Error number */}
          <p className="text-[7rem] font-semibold leading-none tracking-[-0.09em] text-neutral-950 sm:text-[9rem]">
            404
          </p>

          {/* Heading */}
          <h1 className="mt-5 max-w-xl text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
            Cette table n&apos;existe pas.
          </h1>

          {/* Description */}
          <p className="mt-4 max-w-md text-sm leading-6 text-neutral-500 sm:text-base">
            La page que vous cherchez semble avoir quitté la salle.
            Revenez à l&apos;accueil ou découvrez ce que NUBI vous réserve.
          </p>

          {/* Actions */}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">

            <Link
              href="/"
              className="group flex items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-800"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              Retour à l&apos;accueil
            </Link>

            <Link
              href="/menu"
              className="flex items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-6 py-3.5 text-sm font-medium text-neutral-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300"
            >
              <Utensils className="h-4 w-4" />
              Découvrir le menu
            </Link>

          </div>

          {/* Bottom note */}
          <div className="mt-12 flex items-center gap-2 text-xs text-neutral-400">
            <ChefHat className="h-3.5 w-3.5" />
            <span>NUBI · Togbin, Cotonou</span>
          </div>

        </section>

        {/* Footer */}
        <footer className="flex items-center justify-between border-t border-neutral-200 pt-5 text-xs text-neutral-400">
          <span>NUBI</span>
          <span>Restaurant · Cotonou</span>
        </footer>

      </div>
    </main>
  );
}
