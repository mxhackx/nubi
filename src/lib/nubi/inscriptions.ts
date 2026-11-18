/* Les inscriptions aux événements */

const CATEGORIES_SUR_INSCRIPTION = [
  "Dining",
  "Private",
  "Live",
  "Special",
] as const;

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

export function prochaineSoiree<T extends RendezVous>(
  liste: readonly T[],
  maintenant = Date.now(),
): T | null {
  const ouvertes = liste.filter((rendezVous) =>
    surInscription(rendezVous, maintenant),
  );

  if (ouvertes.length === 0) return null;

  const rang = (rendezVous: T) =>
    instant(rendezVous.eventStartAt) ||
    instant(rendezVous.publishedAt) ||
    Number.MAX_SAFE_INTEGER;

  return [...ouvertes].sort(
    (a, b) =>
      rang(a) - rang(b) || instant(b.publishedAt) - instant(a.publishedAt),
  )[0] ?? null;
}

export type Places = {
  capacite: number | null;
  /** Les personnes déjà inscrites, convives compris. */
  inscrits: number;
  /** Ce qu'il reste à prendre, ou `null` sans jauge. */
  restantes: number | null;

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

export function phraseDesPlaces(places: Places): string | null {
  if (places.capacite === null || places.restantes === null) return null;

  if (places.complet) return "Complet";

  return `${places.restantes} place${places.restantes > 1 ? "s" : ""} restante${
    places.restantes > 1 ? "s" : ""
  } sur ${places.capacite}`;
}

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
