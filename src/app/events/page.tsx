import { redirect } from "next/navigation";

/* =========================================================
   LES RENDEZ-VOUS ONT DÉMAGÉ

   Sur nubi, l'agenda de la maison est écrit sous /blog — l'ancien nom
   de la page — et /events n'est qu'un renvoi. Les fiches des soirées,
   elles, restent sous /events/[slug] : seuls les liens qui menaient à
   la liste suivent le déménagement.
========================================================= */

export default function EventsPage() {
  return redirect("/blog");
}
