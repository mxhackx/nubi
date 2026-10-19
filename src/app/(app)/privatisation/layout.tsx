import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

/* La page est un composant client, et Next ne lit `metadata` que dans un
   fichier serveur : ce gabarit porte donc le titre, la description, le
   canonical et la carte de partage du segment. Il rend `children` tel quel —
   aucune balise n'est ajoutée au DOM, la page n'est pas enveloppée. */
export const metadata: Metadata = pageMeta("privatisation");

export default function PrivatisationSegmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
