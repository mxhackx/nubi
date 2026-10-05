import { Page404 } from "./(app)/components/nubi-404";

/* La page introuvable d'une URL qui ne ressemble à aucune route. Next la
   sert hors du gabarit commun : `isole` lui rend donc le grain et la porte
   de retour, sans quoi le visiteur flotterait dans le noir. */
export default function NotFound() {
  return <Page404 isole />;
}
