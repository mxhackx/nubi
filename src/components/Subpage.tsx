import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

/* =========================================================
   OSSATURE DES PAGES SECONDAIRES

   Quatre pages, une seule charpente : l'en-tête fixe, le main, le
   pied de page qui porte l'ancre #contact. L'accueil reste le seul
   à composer lui-même — il a son intro et ses sections ancrées —
   mais il utilise les deux mêmes briques, donc la navigation ne
   change pas d'une page à l'autre.
========================================================= */

export default function Subpage({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
