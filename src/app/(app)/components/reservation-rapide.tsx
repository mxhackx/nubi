"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { porteeChrome, reservationOuverte } from "@/lib/nubi/chrome";
import {
  ESPACES_OUVERTS,
  MAX_ONLINE_GUESTS,
  creneauxPour,
  grouperCreneaux,
  type SpaceType,
} from "@/lib/nubi/reservation";

/* La porte d'en haut : réserver sans descendre */

const DEJA_A_LA_PORTE = ["/book", "/reservation"];

function aujourdhui() {
  const date = new Date();

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

function surDefilement(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

export function ReservationRapide() {
  const pathname = usePathname();
  const router = useRouter();

  const [ouverte, setOuverte] = useState(false);

  const [sortie, setSortie] = useState(false);
  const minuteurSortie = useRef<number | null>(null);

  function fermer() {
    if (minuteurSortie.current !== null) return;

    setSortie(true);

    minuteurSortie.current = window.setTimeout(() => {
      minuteurSortie.current = null;
      setOuverte(false);
      setSortie(false);
    }, 220);
  }

  useEffect(
    () => () => {
      if (minuteurSortie.current !== null) window.clearTimeout(minuteurSortie.current);
    },
    []
  );

  const dansHero = useSyncExternalStore(
    surDefilement,
    () => pathname === "/" && window.scrollY < window.innerHeight * 0.8,
    () => pathname === "/"
  );

  const [espace, setEspace] = useState<SpaceType | null>(null);
  const [date, setDate] = useState("");
  const [couverts, setCouverts] = useState(2);
  const [heure, setHeure] = useState("");

  const [tente, setTente] = useState(false);

  const panneauRef = useRef<HTMLDivElement>(null);

  const portee = porteeChrome(pathname);
  const dejasDedans = DEJA_A_LA_PORTE.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const porteFermee = !reservationOuverte(pathname);

  const [pathnameVu, setPathnameVu] = useState(pathname);
  if (pathnameVu !== pathname) {
    setPathnameVu(pathname);
    setOuverte(false);
  }

  useEffect(() => {
    if (!ouverte) return;

    const avant = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = avant;
    };
  }, [ouverte]);

  useFocusTrap(panneauRef, ouverte, fermer);

  if (dejasDedans || porteFermee) return null;

  const heures = espace ? creneauxPour(espace, date) : [];

  function choisitEspace(id: SpaceType) {
    setEspace(id);

    if (heure && !creneauxPour(id, date).includes(heure)) setHeure("");
  }

  function poursuit() {
    setTente(true);

    if (!espace || !date || !heure) return;

    fermer();
    setTente(false);

    router.push(
      `/book?space=${espace}&date=${date}&guests=${couverts}&time=${heure}`
    );
  }

  return (
    <>

      {!ouverte && !dansHero && (
        <div className={`nubi-resa ${portee}`}>

          <button
            type="button"
            onClick={() => {
              setTente(false);
              setOuverte(true);
            }}
            aria-haspopup="dialog"
            aria-label="Réserver une table"
            className="nubi-resa-rond group"
          >
            <span className="nubi-resa-libelle">Réserver</span>
            <CalendarDays className="h-6 w-6" />
          </button>
        </div>
      )}

      {ouverte && (
        <>

          <button
            type="button"
            aria-label="Fermer la réservation rapide"
            onClick={fermer}
            data-sortie={sortie}
            className="nubi-tiroir-fond fixed inset-0 z-[78]"
          />

          <div
            ref={panneauRef}
            data-sortie={sortie}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Réservation rapide"
            className={`
              ${portee}
              nubi-feuille fixed inset-x-0 bottom-0 z-[80]
              max-h-[92dvh] w-full overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-sm:rounded-t-2xl
              border-t border-ivoire/15 shadow-[0_-24px_60px_-20px_rgb(0_0_0/0.45)]
              outline-none
              sm:inset-x-auto sm:bottom-24 sm:right-4 sm:max-h-[calc(100dvh-7rem)] sm:w-[26rem] sm:border
            `}
          >
            <div className="nubi-resa-apparait px-5 pt-3 sm:p-7">
              <span aria-hidden="true" className="mx-auto mb-4 block h-1 w-10 rounded-full bg-ivoire/25 sm:hidden" />

              <div className="flex items-start justify-between gap-5">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.22em] text-or">
                    Réservation rapide
                  </p>

                  <h2 className="mt-2 font-revolve text-xl leading-tight sm:mt-3 sm:text-2xl">
                    L&apos;essentiel d&apos;abord.
                  </h2>

                  <p className="mt-3 hidden text-xs leading-6 text-ivoire/60 sm:block">
                    L&apos;espace, le jour, l&apos;heure et les couverts. Le nom et le
                    téléphone se donnent juste après, sur la page
                    de réservation.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={fermer}
                  aria-label="Fermer"
                  className="
                    -mt-1 flex h-9 w-9 shrink-0 items-center justify-center
                    border border-ivoire/15
                    text-ivoire/70 transition-colors
                    hover:border-or hover:text-or
                  "
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 sm:mt-8">
                <p className="text-[9px] uppercase tracking-[0.2em] text-ivoire/60">
                  Espace
                </p>

                <div className="mt-2 grid grid-cols-2 gap-2 sm:mt-3 sm:grid-cols-1">
                  {ESPACES_OUVERTS.map((option) => {
                    const choisi = espace === option.id;

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => choisitEspace(option.id)}
                        aria-pressed={choisi}
                        className={[
                          "nubi-bouton flex min-h-12 items-center justify-between gap-2 px-4 py-3 text-left sm:gap-3 sm:py-3",
                          choisi ? "nubi-bouton-pleine" : "nubi-bouton-nue",
                        ].join(" ")}
                      >
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                          {option.label}
                        </span>

                        {choisi && <Check className="h-4 w-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {tente && !espace && (
                  <p role="alert" className="mt-2 text-[12px] font-medium text-red-500">
                    Choisissez l&apos;espace.
                  </p>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-7 sm:gap-6">
                <div>
                  <label
                    htmlFor="resa-rapide-date"
                    className="text-[9px] uppercase tracking-[0.2em] text-ivoire/60"
                  >
                    Date
                  </label>

                  <input
                    id="resa-rapide-date"
                    type="date"
                    value={date}
                    min={aujourdhui()}
                    onChange={(event) => {
                      setDate(event.target.value);

                      if (espace && heure && !creneauxPour(espace, event.target.value).includes(heure)) {
                        setHeure("");
                      }
                    }}
                    aria-invalid={tente && !date}
                    className={`nubi-saisie mt-2 w-full px-3 py-2.5 text-sm sm:mt-3 sm:px-4 sm:py-3 ${tente && !date ? "!border-red-500" : ""}`}
                  />

                  {tente && !date && (
                  <p role="alert" className="mt-2 text-[12px] font-medium text-red-500">
                    Choisissez le jour.
                  </p>
                )}
                </div>

                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-ivoire/60">
                    Convives
                  </p>

                  <div className="mt-2 flex items-center border border-ivoire/15 sm:mt-3">
                    <button
                      type="button"
                      onClick={() => setCouverts((v) => Math.max(1, v - 1))}
                      disabled={couverts <= 1}
                      aria-label="Un couvert de moins"
                      className="flex h-10 w-11 items-center justify-center text-ivoire/70 transition-colors hover:text-or disabled:opacity-25"
                    >
                      <Minus className="h-4 w-4" />
                    </button>

                    <span
                      aria-live="polite"
                      className="flex h-10 flex-1 items-center justify-center border-x border-ivoire/15 text-sm"
                    >
                      {couverts}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setCouverts((v) =>
                          Math.min(MAX_ONLINE_GUESTS, v + 1)
                        )
                      }
                      disabled={couverts >= MAX_ONLINE_GUESTS}
                      aria-label="Un couvert de plus"
                      className="flex h-10 w-11 items-center justify-center text-ivoire/70 transition-colors hover:text-or disabled:opacity-25"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4 sm:mt-7">
                <label
                  htmlFor="resa-rapide-heure"
                  className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-ivoire/60"
                >
                  <Clock3 className="h-3.5 w-3.5" />

                  Heure

                  {!espace && (
                    <span className="normal-case tracking-normal text-ivoire/40">
                      — à choisir d&apos;abord
                    </span>
                  )}
                </label>

                <select
                  id="resa-rapide-heure"
                  value={heure}
                  disabled={!espace}
                  onChange={(event) => setHeure(event.target.value)}
                  aria-invalid={tente && !heure}
                  className={`nubi-saisie mt-2 w-full px-3 py-2.5 text-sm disabled:opacity-40 sm:mt-3 sm:px-4 sm:py-3 ${tente && !heure ? "!border-red-500" : ""}`}
                >
                  <option value="">Choisir l&apos;heure</option>
                  {grouperCreneaux(heures).map((moment) => (
                    <optgroup key={moment.titre} label={moment.titre}>
                      {moment.heures.map((créneau) => (
                        <option key={créneau} value={créneau}>
                          {créneau}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>

                {tente && !heure && (
                  <p role="alert" className="mt-2 text-[12px] font-medium text-red-500">
                    Choisissez l&apos;heure.
                  </p>
                )}
              </div>

              <div className="sticky bottom-0 -mx-5 mt-4 border-t border-ivoire/10 bg-inherit px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:static sm:mx-0 sm:mt-8 sm:border-0 sm:p-0">
              <button
                type="button"
                onClick={poursuit}
                className="
                  nubi-bouton group
                  flex w-full items-center justify-center gap-3
                  px-5 py-3
                  text-[11px] font-semibold uppercase tracking-[0.18em]
                "
              >
                Continuer

                <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
              </button>

              </div>

              <p className="mt-3 pb-4 text-center text-[10px] uppercase tracking-[0.16em] text-ivoire/60 sm:mt-5 sm:pb-0">
                Plus de {MAX_ONLINE_GUESTS} ?{" "}
                <Link
                  href="/book?parcours=privatisation"
                  className="border-b border-ivoire/25 pb-0.5 transition-colors hover:border-or hover:text-or"
                >
                  Privatiser le lieu
                </Link>
              </p>
            </div>
          </div>
        </>
      )}
    </>
  );
}
