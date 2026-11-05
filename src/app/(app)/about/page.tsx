import { permanentRedirect } from "next/navigation";

/* La page « À propos » est retirée le 2026-11-04. Son adresse reste
   valable pour les liens déjà partagés : elle renvoie vers l'accueil, qui
   présente le lieu et ses trois espaces. */
export default function AboutPage() {
  permanentRedirect("/");
}
