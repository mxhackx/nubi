import { Suspense } from "react";
import type { Metadata } from "next";
import { documentMeta } from "@/lib/nubi/site";
import ReservationPaymentReceipt from "./receipt";

/* La page de retour de la caisse FedaPay (`callback_url` de
   `POST /api/payments/create`).

   Elle n'est pas un sujet : elle porte une référence de réservation et un
   montant, deux choses qui ne s'indexent pas. Le `robots` est donc écrit
   ici plutôt que passé par `PAGES`, qui alimente le plan du site — cette
   route ne doit jamais y entrer. */
export const metadata: Metadata = {
  ...documentMeta({
    title: "Paiement de l'acompte",
    description:
      "Le statut du paiement de votre acompte NUBI, relu à la source après la caisse.",
    path: "/reservation/payment",
  }),
  robots: {
    index: false,
    follow: false,
  },
};

export default function ReservationPaymentPage() {
  return (
    /* `useSearchParams` se lit dans le composant client : sans cette
       frontière, Next refuserait de prérendre la page — un écran qui
       dépend de l'URL n'a pas de rendu statique honnête. */
    <Suspense
      fallback={
        <main className="nubi-jour bg-blanc text-encre">
          <div className="nubi-shell py-28">
            <p className="text-sm text-ivoire/60">
              Nous lisons le statut de votre paiement...
            </p>
          </div>
        </main>
      }
    >
      <ReservationPaymentReceipt />
    </Suspense>
  );
}
