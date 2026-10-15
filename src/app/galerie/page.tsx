import { redirect } from "next/navigation";

/* =========================================================
   LA GALERIE — retirée du site

   La page dédiée n'est plus dans la navigation : les photos restent là,
   mais elles se voient à leur place, dans la section « Galerie » de
   l'accueil. Ce fichier est un simple renvoi — rien n'a été supprimé, la
   composition d'avant (`src/lib/galerie.ts`, `SERIES` et ses cinq séries)
   est toujours sous la main si la page doit revenir.

   Le renvoi se fait vers l'ancre de la section, pas vers une autre page :
   qui cherchait « galerie » tombe sur les photos, là où elles sont.
========================================================= */

export default function GaleriePage() {
  redirect("/#galerie");
}
