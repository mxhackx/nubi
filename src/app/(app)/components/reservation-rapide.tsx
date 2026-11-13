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
import { porteeChrome, reservationOuverte } from "@/lib/nubi/chrome";
import {
  ESPACES_OUVERTS,
  MAX_ONLINE_GUESTS,
  TIME_SLOTS,
  type SpaceType,
} from "@/lib/nubi/reservation";

/* --- La porte d'en haut : réserver sans descendre ---

   Ordre du 2026-10-29 : « on va rajouter un petit bouton dans le coin
   supérieur droit pour réserver, genre popup de réservation rapide ».

   Ce n'est pas une seconde page de réservation : c'est la même, raccourcie.
   La popup ne demande que ce que `/book` demande déjà avant de parler
   d'acompte — l'espace, le jour, les couverts, l'heure — et rend le visiteur
   au parcours avec ces quatre valeurs dans l'URL. L'écriture du nom, du
   téléphone et le paiement restent sur `/book`, sur la seule chaîne qui sait
   les valider et lire l'acompte dans la base. Une popup qui réserverait
   elle-même serait un second backend déguisé en fenêtre.

   Trois choses la tiennent dans la maison :

   · elle ne se montre qu'après la bande du haut. Le bandeau porte déjà sa
     plaque « Réserver », et le visiteur qui voit les deux ne sait plus
     laquelle pousser ;
   · elle porte la portée de sa page (`porteeChrome`), comme le bandeau et le
     pied : sur une page de jour la nappe est de pierre et l'écriture bleue,
     sur `/club` elle est de nuit ;
   · rien ici n'est recopié de `/book`. Les heures, les noms des espaces et le
     plafond des dix couverts se lisent dans `src/lib/nubi/reservation.ts`. */

/* La bande du haut mesure 88 px : c'est sa hauteur dans le bandeau, et le
   seuil au-delà duquel elle n'est plus à l'écran. */

/* Les pages où la porte n'a rien à ouvrir : on est déjà dedans. `/book` est
   le parcours, `/reservation` son paiement — une plaque « Réserver » posée
   sur son propre seuil ne ferait que le masquer. */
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

  /* Ordre du 2026-11-05 : sur l'accueil, le rond n'apparaît pas dans le hero,
     qui porte déjà son propre « Réserver une table ». Il arrive dès que le
     hero a quitté l'écran. */
  const dansHero = useSyncExternalStore(
    surDefilement,
    () => pathname === "/" && window.scrollY < window.innerHeight * 0.8,
    () => pathname === "/"
  );

  const [espace, setEspace] = useState<SpaceType | null>(null);
  const [date, setDate] = useState("");
  const [couverts, setCouverts] = useState(2);
  const [heure, setHeure] = useState("");

  const panneauRef = useRef<HTMLDivElement>(null);

  const portee = porteeChrome(pathname);
  const dejasDedans = DEJA_A_LA_PORTE.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  /* La liste `ROUTES_SANS_RESERVATION` de `chrome.ts` est vide depuis l'ordre
     du 2026-10-29 au soir : la pastille suit le bandeau, et tous deux
     reviennent sur `/restaurant` avec les autres portes. */
  const porteFermee = !reservationOuverte(pathname);

  /* 2026-11-04 — « le bouton réserver du bas, mets-le à chaque fois » : il
     n'attend plus que le bandeau ait quitté l'écran, il est là dès
     l'arrivée sur la page. Il reste retiré de `/book` et `/reservation`,
     où le visiteur est déjà à la porte. */

  /* Changer de page ferme la fenêtre : une porte de côté ne traverse pas
     le lieu. Le visiteur repart du seuil, la bande du haut étant revenue. */
  const [pathnameVu, setPathnameVu] = useState(pathname);
  if (pathnameVu !== pathname) {
    setPathnameVu(pathname);
    setOuverte(false);
  }

  /* Pendant que la fenêtre est ouverte, la page ne défile plus derrière :
     deux défilements sous un seul geste se lisent comme un clignotement. */
  useEffect(() => {
    if (!ouverte) return;

    const avant = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function surTouche(event: KeyboardEvent) {
      if (event.key === "Escape") setOuverte(false);
    }

    document.addEventListener("keydown", surTouche);

    panneauRef.current?.focus();

    return () => {
      document.body.style.overflow = avant;

      document.removeEventListener("keydown", surTouche);
    };
  }, [ouverte]);

  if (dejasDedans || porteFermee) return null;

  const heures = espace ? TIME_SLOTS[espace] : [];

  /* L'espace change d'horloge : un 22:30 gardé de la boîte ne se présente
     pas sur les terrasses. */
  function choisitEspace(id: SpaceType) {
    setEspace(id);

    if (heure && !TIME_SLOTS[id].includes(heure)) setHeure("");
  }

  const manque = !date
    ? "Choisissez le jour."
    : !espace
      ? "Choisissez l'espace."
      : !heure
        ? "Choisissez l'heure."
        : null;

  function poursuit() {
    if (!espace || !date || !heure) return;

    setOuverte(false);

    router.push(
      `/book?space=${espace}&date=${date}&guests=${couverts}&time=${heure}`
    );
  }

  return (
    <>
      {/* LA PLAQUE — petite, opaque, dans le coin haut droit. Son fond est la
          pierre du bouton (`nubi-bouton`), donc elle se lit sur une
          photographie comme sur une page blanche sans qu'une nappe soit
          peinte sur quoi que ce soit. */}
      {!ouverte && !dansHero && (
        <div className={`nubi-resa ${portee}`}>
          {/* 2026-11-04 — « le popup réserver, mets-le en bas et fais-le style
              bouton WhatsApp » : un rond plein au coin bas droit, l'icône au
              centre, le mot qui sort au survol. */}
          <button
            type="button"
            onClick={() => setOuverte(true)}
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
          {/* La toile : la même que celle du tiroir, pour la même raison —
              fermer se dit d'un appui dehors, et la page doit s'éteindre sous
              la fenêtre. */}
          <button
            type="button"
            aria-label="Fermer la réservation rapide"
            onClick={() => setOuverte(false)}
            className="nubi-tiroir-fond fixed inset-0 z-[78]"
          />

          {/* LE PANNEAU. Une surface pleine, jamais une glace : ce qu'on saisit
              d'une main se saisit aussi d'un regard. Large sur un téléphone —
              quatre champs ne tiennent pas dans une carte de 320 px —, borné à
              26rem au-dessus du coin dont il est né. */}
          <div
            ref={panneauRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Réservation rapide"
            className={`
              ${portee}
              fixed bottom-24 right-4 z-[80]
              max-h-[calc(100dvh-7rem)] w-[min(19rem,calc(100vw-2rem))] sm:w-[26rem] overflow-y-auto
              border border-ivoire/15
              outline-none
            `}
          >
            <div className="p-4 sm:p-7">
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
                  onClick={() => setOuverte(false)}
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

              {/* L'ESPACE : les portes ouvertes, dans l'ordre de visite du lieu. */}
              <div className="mt-5 sm:mt-8">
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
                          /* Le libre reste NU : trois plaques violettes
                             alignées ne disent plus laquelle est prise. Le
                             choisi prend la pleine couleur, comme partout
                             dans la maison. */
                          "nubi-bouton flex items-center justify-between gap-2 px-3 py-2.5 text-left sm:gap-3 sm:px-4 sm:py-3",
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
              </div>

              {/* LE JOUR et LES COUVERTS : la saisie n'a pas de fond, seul son
                  filet — la loi de la maison sur toute saisie du site. */}
              <div className="mt-5 grid gap-4 sm:mt-7 sm:grid-cols-2 sm:gap-6">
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
                    onChange={(event) => setDate(event.target.value)}
                    className="nubi-saisie mt-2 w-full px-3 py-2.5 text-sm sm:mt-3 sm:px-4 sm:py-3"
                  />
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

              {/* L'HEURE : les créneaux de l'espace choisi, rien d'autre. */}
              <div className="mt-5 sm:mt-7">
                <p className="flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-ivoire/60">
                  <Clock3 className="h-3.5 w-3.5" />

                  Heure

                  {!espace && (
                    <span className="normal-case tracking-normal text-ivoire/40">
                      — à choisir d&apos;abord
                    </span>
                  )}
                </p>

                {espace && (
                  <div className="mt-2 grid grid-cols-4 gap-1.5 sm:mt-3 sm:gap-2">
                    {heures.map((créneau) => {
                      const choisi = heure === créneau;

                      return (
                        <button
                          key={créneau}
                          type="button"
                          onClick={() => setHeure(créneau)}
                          aria-pressed={choisi}
                          className={[
                            /* Une heure libre est une rangée nue : douze
                               plaques pleines dans un panneau de 420 px
                               feraient un mur de violet, et le créneau retenu
                               n'y serait plus qu'un carré de plus. */
                            "nubi-bouton px-1 py-2 text-[11px] tabular-nums sm:px-2 sm:py-2.5",
                            choisi ? "nubi-bouton-pleine" : "nubi-bouton-nue",
                          ].join(" ")}
                        >
                          {créneau}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={poursuit}
                disabled={Boolean(manque)}
                className="
                  nubi-bouton group
                  mt-5 flex w-full items-center justify-center gap-3 sm:mt-8
                  px-5 py-3
                  text-[11px] font-semibold uppercase tracking-[0.18em]
                "
              >
                Continuer

                <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
              </button>

              {/* Ce qui reste à dire se lit sous la porte, pas à la place
                  d'elle : la plaque garde son libellé, et le visiteur sait
                  d'un coup d'œil ce qu'il n'a pas encore posé. */}
              {manque && (
                <p className="mt-3 text-center text-[10px] uppercase tracking-[0.16em] text-ivoire/60">
                  {manque}
                </p>
              )}

              {/* Le onzième couvert n'est pas un clic de plus : c'est une
                  autre porte. */}
              <p className="mt-4 text-center text-[10px] uppercase tracking-[0.16em] text-ivoire/60 sm:mt-5">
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
