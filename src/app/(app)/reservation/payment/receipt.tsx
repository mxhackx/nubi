"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Loader2,
  Phone,
  RefreshCw,
} from "lucide-react";
import {
  Display,
  Eyebrow,
  UnderlineLink,
} from "../../components/nubi-ui";
import {
  fetchReservationReceipt,
  PAYMENT_STATUS_LABELS,
  SPACE_LABELS,
  toReservationDateKey,
  type ReservationReceipt,
} from "@/lib/nubi/api";
import { formatAmount } from "@/lib/nubi/money";
import { CONTACT } from "@/lib/nubi/brand";

/* Ce que le visiteur voit après la caisse.

   La page ne croit rien de l'URL : FedaPay y ajoute ses propres paramètres,
   et `?status=approved` s'écrit aussi bien à la main. Elle ne garde de la
   query que la référence NUBI, puis relit le statut dans la base par
   `/api/reservations/reference/...`. Le webhook reste le seul à écrire
   `PAID` — cette page ne fait que le montrer, et le montre au moment où il
   arrive. */

const POLL_INTERVAL_MS = 5000;
const POLL_LIMIT = 36; /* ~ trois minutes : au-delà, le téléphone. */

function formatDate(iso: string) {
  const key = toReservationDateKey(iso);
  const date = new Date(`${key}T12:00:00Z`);

  if (Number.isNaN(date.getTime())) {
    return key;
  }

  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-ivoire/10 py-4">
      <span className="text-[11px] uppercase tracking-[0.14em] text-ivoire/60">
        {label}
      </span>

      <span className="text-sm text-encre">{value}</span>
    </div>
  );
}

export default function ReservationPaymentReceipt() {
  const searchParams = useSearchParams();

  const reference = (searchParams.get("reference") ?? "")
    .trim()
    .toUpperCase();

  const [reservation, setReservation] =
    useState<ReservationReceipt | null>(null);
  const [note, setNote] = useState("");
  const [isReading, setIsReading] = useState(reference !== "");
  const [attempts, setAttempts] = useState(0);

  /* Une relecture, un appel. `attempts` sert de clé au cadran : changer
     d'étape relance la course, pas le composant. Rien n'est écrit d'un coup
     ici — l'état sans référence se dérive au rendu, et les seuls `setState`
     viennent de la réponse, jamais du corps de l'effet. */
  useEffect(() => {
    if (!reference) {
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const receipt = await fetchReservationReceipt(reference);

        if (cancelled) return;

        setReservation(receipt);
        setNote("");
      } catch (error) {
        if (cancelled) return;

        setReservation(null);
        setNote(
          error instanceof Error
            ? error.message
            : "Impossible de lire le statut de votre réservation."
        );
      } finally {
        if (!cancelled) {
          setIsReading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reference, attempts]);

  /* Le webhook de FedaPay arrive après le visiteur, parfois de plusieurs
     secondes. Tant que l'acompte n'est pas payé et que la table est encore
     en attente, la page bat — discrètement, et pas indéfiniment. */
  const isAwaitingPayment =
    reservation !== null &&
    reservation.paymentStatus === "PENDING" &&
    reservation.status !== "CANCELLED";

  /* Une page ouverte sans référence — un signet, un copier-coller incomplet —
     n'est pas une panne : c'est l'URL qui est muette, et c'est elle qu'on
     nomme. */
  const displayNote =
    reference === ""
      ? "Aucune référence n’est transmise. Reprenez la référence NUBI affichée à la confirmation de votre réservation, ou appelez l’équipe : c’est elle qui retrouve votre table."
      : note;

  useEffect(() => {
    if (!isAwaitingPayment || attempts >= POLL_LIMIT) {
      return;
    }

    const timer = setInterval(() => {
      setAttempts((current) => current + 1);
    }, POLL_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isAwaitingPayment, attempts]);

  const headline = useMemo(() => {
    if (isReading && !reservation) {
      return "Nous vérifions votre paiement";
    }

    if (!reservation) {
      return "Paiement non retrouvé";
    }

    if (reservation.paymentStatus === "PAID") {
      return "Acompte reçu";
    }

    if (reservation.paymentStatus === "REFUNDED") {
      return "Acompte remboursé";
    }

    if (reservation.status === "CANCELLED") {
      return "Réservation annulée";
    }

    if (reservation.paymentStatus === "FAILED") {
      return "Le paiement n'a pas abouti";
    }

    return "Nous confirmons votre acompte";
  }, [isReading, reservation]);

  return (
    <main className="nubi-jour bg-blanc text-encre">
      <section className="nubi-shell flex min-h-[70vh] flex-col justify-center py-28">
        <div className="max-w-2xl">
          <Eyebrow>
            NUBI · {reference || "Paiement"}
          </Eyebrow>

          <Display className="mt-6 text-[min(clamp(2.2rem,5vw,3.4rem),var(--nubi-plainte))]">
            {headline}
          </Display>

          <div className="mt-10 border-t border-ivoire/10">
            {reservation && (
              <>
                <Detail
                  label="Date"
                  value={formatDate(reservation.date)}
                />

                <Detail label="Heure" value={reservation.time} />

                <Detail
                  label="Espace"
                  value={SPACE_LABELS[reservation.space]}
                />

                <Detail
                  label="Invités"
                  value={`${reservation.guests} ${
                    reservation.guests > 1 ? "personnes" : "personne"
                  }`}
                />

                <Detail
                  label="Acompte"
                  value={formatAmount(
                    reservation.depositAmount,
                    reservation.currency
                  )}
                />

                <Detail
                  label="Paiement"
                  value={PAYMENT_STATUS_LABELS[reservation.paymentStatus]}
                />
              </>
            )}
          </div>

          {/* ÉTAT */}
          <div className="mt-10">
            {isReading && !reservation && (
              <p className="flex items-center gap-3 text-sm text-ivoire/60">
                <Loader2 className="h-4 w-4 animate-spin" />
                Lecture du statut en cours...
              </p>
            )}

            {displayNote && (
              <p className="border-l-2 border-bleu/58 pl-4 text-sm leading-7 text-ivoire/60">
                {displayNote}
              </p>
            )}

            {reservation && reservation.paymentStatus === "PAID" && (
              <div className="border-t border-ivoire/10 pt-8">
                <p className="flex items-center gap-3 text-sm text-bleu">
                  <Check className="h-4 w-4" />
                  Votre table est enregistrée. L&apos;équipe NUBI vous confirme
                  le détail par téléphone.
                </p>
              </div>
            )}

            {reservation && isAwaitingPayment && (
              <p className="text-sm leading-7 text-ivoire/60">
                La banque confirme le mouvement dans quelques instants. Gardez
                cette page ouverte — si l&apos;acompte tarde à s&apos;afficher,
                appelez l&apos;équipe avec votre référence.
              </p>
            )}

            {reservation &&
              reservation.paymentStatus === "FAILED" &&
              reservation.status !== "CANCELLED" && (
                <p className="text-sm leading-7 text-ivoire/60">
                  Votre table reste notée en attente. Vous pouvez relancer le
                  paiement depuis la page de réservation, ou demander à
                  l&apos;équipe de le faire avec vous au téléphone.
                </p>
              )}
          </div>

          {/* ACTIONS */}
          <div className="mt-12 flex flex-wrap items-center gap-8">
            <a
              href={`tel:${CONTACT.phoneDial}`}
              className="nubi-bouton inline-flex items-center gap-3 px-6 py-4 text-[9px] uppercase tracking-[0.18em]"
            >
              <Phone className="h-4 w-4" />
              Appeler l&apos;équipe
            </a>

            {isAwaitingPayment && (
              <button
                type="button"
                onClick={() => setAttempts((current) => current + 1)}
                className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-ivoire/60 transition-colors hover:text-bleu"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Vérifier maintenant
              </button>
            )}

            <UnderlineLink href="/book">
              Nouvelle réservation
            </UnderlineLink>
          </div>
        </div>
      </section>
    </main>
  );
}
