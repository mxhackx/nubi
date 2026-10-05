import { CONTACT } from "@/lib/nubi/brand";
import { WhatsApp } from "./marques";

/* --- La porte de côté : écrire au lieu ---

   Une question de table, un horaire, un départ ce soir : le visiteur ne
   doit pas avoir à descendre jusqu'au pied de page pour trouver le numéro.
   La porte reste donc ouverte dans l'angle bas droit, sur toutes les pages
   du site public, et traverse même le store d'ouverture.

   Le message est prérempli : qui appuie arrive dans la conversation avec
   la phrase déjà écrite, et l'équipe n'a plus qu'à répondre. */

const MESSAGE = "Bonjour NUBI, j'aimerais un renseignement …";

const href = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
  MESSAGE,
)}`;

export function BoutonWhatsApp() {
  return (
    <div className="nubi-flotte">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Écrire à NUBI sur WhatsApp"
        className="nubi-bouton flex h-12 w-12 items-center justify-center sm:h-14 sm:w-14"
      >
        <WhatsApp className="h-5 w-5 sm:h-6 sm:w-6" />
      </a>
    </div>
  );
}
