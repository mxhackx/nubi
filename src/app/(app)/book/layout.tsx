import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

/* La page est un composant client, et Next ne lit `metadata` que dans un
   fichier serveur : ce gabarit porte donc le titre, la description, le
   canonical et la carte de partage du segment. Il rend `children` tel quel —
   aucune balise n'est ajoutée au DOM, la page n'est pas enveloppée.

   La réservation reste indexable : c'est la porte du site, pas une page
   de service. */
export const metadata: Metadata = pageMeta("book");

export default function BookSegmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
