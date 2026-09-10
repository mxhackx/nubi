import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  ChevronRight,
  Clock3,
  MapPin,
} from "lucide-react";

export default function BookingPage() {
  return (
    <main className="min-h-screen bg-white text-neutral-950">
      <section className="mx-auto max-w-4xl px-6 py-10 md:px-10 md:py-16">
        {/* BACK */}
        <Link
          href="/"
          className="group inline-flex items-center gap-2 text-sm text-neutral-500 transition hover:text-neutral-950"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Retour à l&apos;accueil
        </Link>

        {/* HEADER */}
        <div className="mt-20 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-neutral-950" />
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-neutral-500">
                Réservations
              </p>
            </div>

            <h1 className="mt-5 text-5xl font-semibold tracking-[-0.07em] sm:text-7xl">
              Mes réservations
              <span className="font-normal italic">.</span>
            </h1>

            <p className="mt-5 max-w-md text-sm leading-6 text-neutral-500">
              Retrouvez ici vos prochaines tables et gérez facilement vos
              réservations.
            </p>
          </div>

          <Link
            href="/account"
            className="group hidden items-center gap-2 text-sm font-semibold sm:inline-flex"
          >
            Mon espace
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* CONTENT */}
        <div className="mt-14">
          <div className="overflow-hidden rounded-[2rem] border border-neutral-200 bg-neutral-50">
            {/* TOP */}
            <div className="border-b border-neutral-200 px-6 py-6 sm:px-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950 text-white">
                    <CalendarCheck className="h-4 w-4" />
                  </span>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
                      Votre espace
                    </p>
                    <p className="mt-1 text-sm font-medium">
                      Réservations
                    </p>
                  </div>
                </div>

                <span className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                  0 réservation
                </span>
              </div>
            </div>

            {/* EMPTY STATE */}
            <div className="px-6 py-14 text-center sm:px-8 sm:py-20">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-neutral-200 bg-white">
                <CalendarCheck className="h-6 w-6 text-neutral-400" />
              </div>

              <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.25em] text-neutral-400">
                Prochaine réservation
              </p>

              <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                Aucune réservation
              </h2>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-neutral-500">
                Vous n&apos;avez pas encore de réservation. Choisissez une
                date et une heure pour réserver votre table.
              </p>

              <Link
                href="/book"
                className="group mt-8 inline-flex items-center gap-3 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800"
              >
                Faire une réservation
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            {/* INFO */}
            <div className="grid border-t border-neutral-200 bg-white sm:grid-cols-2">
              <div className="flex items-center gap-3 px-6 py-5 sm:px-8">
                <Clock3 className="h-4 w-4 text-neutral-400" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Service
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    Déjeuner & dîner
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 border-t border-neutral-200 px-6 py-5 sm:border-l sm:border-t-0 sm:px-8">
                <MapPin className="h-4 w-4 text-neutral-400" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Restaurant
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    Notre adresse
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ACCOUNT LINK */}
          <Link
            href="/account"
            className="group mt-8 flex items-center justify-center gap-2 text-sm font-semibold sm:hidden"
          >
            Accéder à mon espace
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* FOOTER LINK */}
        <div className="mt-14 flex items-center justify-center">
          <Link
            href="/menu"
            className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-400 transition hover:text-neutral-950"
          >
            Découvrir le menu
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </main>
  );
}
