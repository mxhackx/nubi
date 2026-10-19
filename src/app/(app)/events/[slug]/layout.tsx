import type { Metadata } from "next";
import type { ReactNode } from "react";

import { documentMeta, slugVersTitre } from "@/lib/nubi/site";

/* La fiche événement est un composant client qui charge sa donnée depuis
   `/api/news/<slug>` : le serveur, lui, ne connaît que le slug. C'est donc
   le slug qui nomme la page partagée — « Nubi halloween » plutôt que la
   ligne « NUBI Halloween » que la base affiche une fois le client monté.
   Le jour où la fiche rendra côté serveur, son titre viendra de la base et
   ce gabarit n'aura plus qu'à disparaître. */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const nom = slugVersTitre(slug);

  return documentMeta({
    title: nom,
    description: `${nom} — le rendez-vous du NUBI à Cotonou : date, univers et réservation.`,
    path: `/events/${slug}`,
  });
}

export default function EventSegmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
