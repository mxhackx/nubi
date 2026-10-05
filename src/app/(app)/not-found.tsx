import { Page404 } from "./components/nubi-404";

/* La page introuvable d'une route du site : un événement retiré, une fiche
   plat mal orthographiée. Elle se lit DANS le gabarit commun — bandeau,
   pied, grain et plaque WhatsApp sont déjà montés par la mise en page. */
export default function NotFound() {
  return <Page404 />;
}
