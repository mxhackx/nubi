import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import type { Sol } from "@/lib/content";

/* =========================================================
   OSSATURE DES PAGES SECONDAIRES

   Quatre pages, une seule charpente : l'en-tête fixe, le main, le
   pied de page qui porte l'ancre #contact. L'accueil reste le seul
   à composer lui-même — il a son intro et ses sections ancrées —
   mais il utilise les deux mêmes briques, donc la navigation ne
   change pas d'une page à l'autre.

   La charpente porte aussi le sol de la page. `fond` vaut "jour"
   partout dans la maison et "nuit" sur la page de la boîte : les deux
   barres prennent alors la matière de l'encre — fond, filets, texte,
   survol, plaque de réservation — sans que ni l'en-tête ni le pied
   n'aient à reconnaître un chemin. Une page qui sombre passe le mot,
   rien de plus.
========================================================= */

export default function Subpage({
  children,
  fond = "jour",
}: {
  children: React.ReactNode;
  fond?: Sol;
}) {
  return (
    <>
      <SiteHeader fond={fond} />
      <main>{children}</main>
      <SiteFooter fond={fond} />
    </>
  );
}
