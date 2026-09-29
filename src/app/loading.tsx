"use client";

import { LoadingVeil } from "@/components/loading-veil";

/* Hors du segment [locale] — back-office, 404 racine — la langue ouverte
   est introuvable : le voile reste dans la langue par défaut du site. */
export default function LoadingPage() {
  return <LoadingVeil label="Chargement" />;
}
