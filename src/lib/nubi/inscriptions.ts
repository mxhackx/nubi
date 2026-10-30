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

/* =========================================================
   LES PLACES — ORDRE DU 2026-10-30

   « s'inscrire à certains événements avec des limites de personnes ».
   La limite se lit sur UNE colonne (`News.registrationCapacity`) et se
   compte sur UNE autre (`Contact.guests`) ; le calcul qui les rapproche
   est ici, pour que le formulaire affiche exactement ce que la route
   applique. Un formulaire qui compterait à sa façon laisserait passer la
   onzième personne d'une table de dix.

   Nul côté base = pas de jauge (la soirée prend des noms tant qu'on en
   donne). Zéro n'est pas « complet » : c'est une jauge qu'on n'a pas
   posée, et une soirée ne s'annonce pas pleine par accident.
========================================================= */

export type Places = {
  /** Le total posé en base, ou `null` quand aucune jauge n'est réglée. */
  capacite: number | null;
  /** Les personnes déjà inscrites, convives compris. */
  inscrits: number;
  /** Ce qu'il reste à prendre, ou `null` sans jauge. */
  restantes: number | null;
  /** Vrai seulement quand une jauge est POSÉE et atteinte. */
  complet: boolean;
};

const entierPositif = (valeur: unknown): number | null => {
  const nombre =
    typeof valeur === "number" ? valeur : Number.parseInt(String(valeur ?? ""), 10);

  return Number.isFinite(nombre) && nombre > 0 ? Math.trunc(nombre) : null;
};

export function placesRestantes(
  capacite: number | null | undefined,
  inscrits: number | null | undefined,
): Places {
  const total = entierPositif(capacite);
  const pris = Math.max(0, entierPositif(inscrits) ?? 0);

  if (total === null) {
    return { capacite: null, inscrits: pris, restantes: null, complet: false };
  }

  const restantes = Math.max(0, total - pris);

  return { capacite: total, inscrits: pris, restantes, complet: restantes === 0 };
}

/** La phrase de la jauge, écrite une fois : « 12 places restantes sur 40 ». */
export function phraseDesPlaces(places: Places): string | null {
  if (places.capacite === null || places.restantes === null) return null;

  if (places.complet) return "Complet";

  return `${places.restantes} place${places.restantes > 1 ? "s" : ""} restante${
    places.restantes > 1 ? "s" : ""
  } sur ${places.capacite}`;
}

/* ---------------------------------------------------------
   CE QUE LA CONSOLE ÉCRIT DANS « PLACES »

   Une jauge se pose et se défait : `null` (ou une case vidée) retire la
   limite, un entier la pose. Tout le reste — un décimal, un négatif, une
   lettre, un nombre au-delà du plafond — est refusé par les deux routes
   d'écriture, qui lisent ici plutôt que de compter chacune à sa façon.
   Le plafond existe pour qu'une faute de frappe (« 40000 ») ne se range
   pas en silence dans une soirée de 40.
--------------------------------------------------------- */

export const CAPACITE_PLAFOND = 5000;

export function lireCapacite(
  valeur: unknown,
):
  | { ok: true; valeur: number | null }
  | { ok: false } {
  if (valeur === undefined || valeur === null || valeur === "") {
    return { ok: true, valeur: null };
  }

  const nombre =
    typeof valeur === "number"
      ? valeur
      : typeof valeur === "string" && valeur.trim()
        ? Number(valeur)
        : Number.NaN;

  if (
    !Number.isInteger(nombre) ||
    nombre < 1 ||
    nombre > CAPACITE_PLAFOND
  ) {
    return { ok: false };
  }

  return { ok: true, valeur: nombre };
}
