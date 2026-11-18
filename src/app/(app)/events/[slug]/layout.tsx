import type { Metadata } from "next";
import type { ReactNode } from "react";

import { documentMeta, slugVersTitre } from "@/lib/nubi/site";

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
