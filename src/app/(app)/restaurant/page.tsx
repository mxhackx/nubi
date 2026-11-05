import { NUBI_IMAGES } from "@/lib/nubi/images";
import { PageHero } from "../components/nubi-ui";

/* =========================================================
   LE RESTAURANT GASTRONOMIQUE — DÉPOUILLEMENT DU 2026-10-29

   Ordre du jour, mot pour mot : « retire tout ça sur la page du restaurant
   gastronomique », puis la liste entière des quatre bandes — `01 / Le
   projet` avec son cadre et ses légendes, `02 / Les gestes` et ses trois
   lignes, `03 / Les soirées` et son inscription, `04 / Le lieu` avec ses
   portes, son « Ouverture prochaine » et son bouton. Rien de cette liste ne
   reste.

   LA PAGE EST DONC UNE IMAGE ET UNE PHRASE. Ce qui la dit est le fronton :
   la salle, dressée, et « Bientôt à table. ». La table gastro n'ouvre pas
   encore — le chrome a retrouvé ses portes le même jour, mais le parcours
   de `/book` ne propose toujours pas la salle (`ESPACES_OUVERTS`), et les
   deux routes d'API répondent 409. La page ne promet donc rien de plus que
   ce qu'elle montre.

   L'INSCRIPTION AUX ÉVÉNEMENTS ne se perd pas : elle reste sur la fiche de
   chaque rendez-vous (`/events/[slug]`), où `InscriptionEvenement` et la
   règle `surInscription` ouvrent le formulaire dans la section
   « Inscription ». Rien n'a été supprimé du disque.

   L'ancienne page en quatre temps est gardée telle quelle :
   `page.tsx.avant-depouillement-29-10`.
========================================================= */

export default function RestaurantPage() {
  return (
    <main className="nubi-jour nubi-table bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.evenementDecorFleurs}
        alt="La salle du NUBI, table dressée et bougies allumées"
        eyebrow="Restaurant gastronomique"
        title="Bientôt"
        accent="à table."
        /* MESURÉ LE 2026-10-29 SUR `evenement-decor-fleurs`, BANDE PAR BANDE :
           le haut du cadre est la salle noire (valeur 15 à 40 sur les 20
           premiers pour cent, 3 à 7 à 390), mais la nappe et les fleurs
           montent à 85-170 dès le quart, et le pied de la photo est le lin
           blanc (118 à 130 à 1 440, 144 à 168 à 390). Aucune écriture ne
           peut donc descendre sous le titre sans se poser sur du clair :
           une phrase y tenait 3,2 puis 2,0 sur les pixels qu'elle
           traversait, et la ligne de pied tombait sur la broderie rose.
           Le hero ne garde que le surtitre et le titre, sur la salle. Rien
           n'est assombri. */
        texte="haut"
        plein
      />
    </main>
  );
}
