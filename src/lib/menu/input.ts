// Les routes menu renvoient toutes le même type de résultat intermédiaire :
// soit une valeur prête pour Prisma, soit un message à renvoyer en 400.

export type Parsed<T> = { ok: true; value: T } | { ok: false; message: string };

export function parseOptionalText(
  value: unknown,
  label: string,
  maxLength = 2000
): Parsed<string | null> {
  if (value === undefined || value === null) {
    return { ok: true, value: null };
  }

  if (typeof value !== "string") {
    return { ok: false, message: `${label} doit être un texte` };
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return { ok: true, value: null };
  }

  if (trimmed.length > maxLength) {
    return {
      ok: false,
      message: `${label} ne peut pas dépasser ${maxLength} caractères`,
    };
  }

  return { ok: true, value: trimmed };
}

// Un prix absent reste légal : la carte imprimée fait foi tant que
// l'établissement n'a pas saisi de montant.
export function parseOptionalPrice(value: unknown): Parsed<number | null> {
  if (value === undefined || value === null || value === "") {
    return { ok: true, value: null };
  }

  const price = Number(value);

  if (!Number.isInteger(price) || price < 0) {
    return { ok: false, message: "Le prix doit être un entier positif ou nul" };
  }

  return { ok: true, value: price };
}

export function parseIngredients(value: unknown): Parsed<string[]> {
  if (value === undefined || value === null) {
    return { ok: true, value: [] };
  }

  if (typeof value === "string") {
    return {
      ok: true,
      value: value
        .split(/[\n,;]/)
        .map((part) => part.trim())
        .filter(Boolean),
    };
  }

  if (!Array.isArray(value) || value.some((entry) => typeof entry !== "string")) {
    return { ok: false, message: "Les ingrédients doivent être une liste de textes" };
  }

  const cleaned = value
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (cleaned.length > 40) {
    return { ok: false, message: "Trop d'ingrédients (40 maximum)" };
  }

  return { ok: true, value: cleaned };
}
