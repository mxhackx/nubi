/* =========================================================
   LES INSCRIPTIONS AUX ÉVÉNEMENTS

   ORDRE DU 2026-10-29 — « redesign la page du resto gastro. il faut
   rajouter la possibilite de s'inscrire a certains evenements. »

   « CERTAINS » EST LA RÈGLE, ET ELLE TIENT EN UNE LISTE : une soirée où
   l'on dîne, où l'on vient écouter un plateau, où la maison privatise sa
   salle ou dont le dress code impose une liste — celles-là prennent des
   noms. Une nuit ouverte (`Nightlife`) et un coucher de soleil sur la
   terrasse (`Sunset`) n'en prennent pas : on y entre, on ne s'y inscrit
   pas, et une liste à l'entrée contredirait le lieu.

   La règle est écrite UNE fois : la route qui enregistre
   (`/api/events/[slug]/register`), la fiche d'un rendez-vous et la page
   du restaurant la lisent d'ici. Une catégorie ajoutée en base ne prend
   pas d'inscription par surprise — il faut l'écrire ici.
========================================================= */

export const CATEGORIES_SUR_INSCRIPTION = [
  "Dining",
  "Private",
  "Live",
  "Special",
] as const;

/* Ce qu'il suffit de connaître d'une actualité pour juger. Les dates
   arrivent de l'API en ISO ; la base, elle, donne des `Date`. */
export type RendezVous = {
  category?: string | null;
  eventStartAt?: string | Date | null;
  eventEndAt?: string | Date | null;
  publishedAt?: string | Date | null;
};

const instant = (valeur?: string | Date | null) => {
  if (!valeur) return 0;

  const date = valeur instanceof Date ? valeur : new Date(valeur);

  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
};

/* Une soirée est offerte à l'inscription quand sa rubrique est dans la
   liste ET qu'elle n'est pas finie. Sans heure de fin, l'heure de début
   décide — comme la bande des rendez-vous. */
export function surInscription(
  rendezVous: RendezVous,
  maintenant = Date.now(),
): boolean {
  const categorie = (rendezVous.category ?? "").trim();

  const connue = CATEGORIES_SUR_INSCRIPTION.includes(
    categorie as (typeof CATEGORIES_SUR_INSCRIPTION)[number],
  );

  if (!connue) return false;

  const fin =
    instant(rendezVous.eventEndAt) ||
    instant(rendezVous.eventStartAt) ||
    instant(rendezVous.publishedAt);

  return fin === 0 || fin >= maintenant;
}
