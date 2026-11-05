import { permanentRedirect } from "next/navigation";

/* La page « Privatisation » est retirée le 2026-11-04 : la privatisation
   devient le second parcours de la réservation. L'ancienne adresse ouvre
   directement ce parcours sur `/book`. */
export default function PrivatisationPage() {
  permanentRedirect("/book?parcours=privatisation");
}
