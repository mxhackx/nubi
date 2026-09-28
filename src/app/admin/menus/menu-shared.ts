/* ============================================================
   ADMIN — MENUS
   Types et utilitaires de la carte. Le slug n'est jamais envoyé :
   /api/menu/* le dérive du nom, comme ici pour l'aperçu.
============================================================ */

import type { MediaSummary } from "@/app/admin/components/admin-api";

export type SpaceRow = {
  id: string;
  slug: string;
  name: string;
  type: string;
  isActive: boolean;
  _count?: {
    menuSections: number;
    galleryAlbums: number;
  };
};

export type MenuItemRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  details: string | null;
  ingredients: string[];
  preparation: string | null;
  note: string | null;
  family: string | null;
  price: number | null;
  currency: string;
  imageId: string | null;
  sectionId: string;
  isAvailable: boolean;
  position: number;
  image: MediaSummary | null;
};

export type MenuSectionRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  number: string | null;
  intro: string | null;
  position: number;
  isActive: boolean;
  spaceId: string;
  space: { id: string; name: string; type: string };
  image: MediaSummary | null;
  items: MenuItemRow[];
};

/* ------------------------------------------------------------
   SLUG — même transformation que les routes /api/menu
------------------------------------------------------------ */

export function createSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* ------------------------------------------------------------
   PRIX — null est un état normal, pas une anomalie
------------------------------------------------------------ */

export function formatOnlinePrice(
  price: number | null,
  currency: string
) {
  if (typeof price !== "number") {
    return null;
  }

  return `${price.toLocaleString("fr-FR")} ${
    currency === "XOF" ? "FCFA" : currency
  }`;
}

/* ------------------------------------------------------------
   RECHERCHE — insensible aux accents et à la casse
------------------------------------------------------------ */

export function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function itemMatchesQuery(item: MenuItemRow, query: string) {
  if (!query) {
    return true;
  }

  const needle = normalize(query);

  return (
    normalize(item.name).includes(needle) ||
    normalize(item.slug).includes(needle) ||
    normalize(item.family ?? "").includes(needle)
  );
}

/* La position suivante : on prolonge la suite déjà en place. */
export function nextPosition(rows: { position: number }[]) {
  if (rows.length === 0) {
    return 0;
  }

  return Math.max(...rows.map((row) => row.position)) + 1;
}

export function familyOptions(sections: MenuSectionRow[]) {
  const families = new Set<string>();

  for (const section of sections) {
    for (const item of section.items) {
      if (item.family) {
        families.add(item.family);
      }
    }
  }

  return Array.from(families).sort((a, b) =>
    a.localeCompare(b, "fr")
  );
}

/* ------------------------------------------------------------
   BROUILLON DE PLAT
------------------------------------------------------------ */

export type ItemDraft = {
  id: string | null;
  sectionId: string;
  name: string;
  description: string;
  details: string;
  ingredients: string[];
  preparation: string;
  note: string;
  family: string;
  priceMode: "none" | "priced";
  price: string;
  isAvailable: boolean;
  position: string;
  mediaId: string | null;
  image: MediaSummary | null;
  previousMediaId: string | null;
};

export function emptyItemDraft(
  sectionId: string,
  position: number
): ItemDraft {
  return {
    id: null,
    sectionId,
    name: "",
    description: "",
    details: "",
    ingredients: [],
    preparation: "",
    note: "",
    family: "",
    priceMode: "none",
    price: "",
    isAvailable: true,
    position: String(position),
    mediaId: null,
    image: null,
    previousMediaId: null,
  };
}

export function itemDraftFromRow(
  item: MenuItemRow
): ItemDraft {
  return {
    id: item.id,
    sectionId: item.sectionId,
    name: item.name,
    description: item.description,
    details: item.details ?? "",
    ingredients: [...(item.ingredients ?? [])],
    preparation: item.preparation ?? "",
    note: item.note ?? "",
    family: item.family ?? "",
    priceMode:
      typeof item.price === "number" ? "priced" : "none",
    price:
      typeof item.price === "number"
        ? String(item.price)
        : "",
    isAvailable: item.isAvailable,
    position: String(item.position),
    mediaId: item.image?.id ?? null,
    image: item.image ?? null,
    previousMediaId: item.image?.id ?? null,
  };
}

/* ------------------------------------------------------------
   BROUILLON DE SECTION
------------------------------------------------------------ */

export type SectionDraft = {
  id: string | null;
  title: string;
  subtitle: string;
  number: string;
  intro: string;
  spaceId: string;
  position: string;
  isActive: boolean;
  mediaId: string | null;
  image: MediaSummary | null;
  previousMediaId: string | null;
};

export function emptySectionDraft(
  spaceId: string,
  position: number
): SectionDraft {
  return {
    id: null,
    title: "",
    subtitle: "",
    number: "",
    intro: "",
    spaceId,
    position: String(position),
    isActive: true,
    mediaId: null,
    image: null,
    previousMediaId: null,
  };
}

export function sectionDraftFromRow(
  section: MenuSectionRow
): SectionDraft {
  return {
    id: section.id,
    title: section.title,
    subtitle: section.subtitle ?? "",
    number: section.number ?? "",
    intro: section.intro ?? "",
    spaceId: section.spaceId,
    position: String(section.position),
    isActive: section.isActive,
    mediaId: section.image?.id ?? null,
    image: section.image ?? null,
    previousMediaId: section.image?.id ?? null,
  };
}

/* ------------------------------------------------------------
   VALIDATIONS
------------------------------------------------------------ */

export function validateItemDraft(
  draft: ItemDraft
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!draft.name.trim()) {
    errors.name = "Le nom du plat est obligatoire.";
  }

  if (!draft.description.trim()) {
    errors.description =
      "La description est obligatoire : c'est la ligne lue sur la carte.";
  }

  if (draft.family.trim().length > 120) {
    errors.family =
      "La famille ne peut pas dépasser 120 caractères.";
  }

  if (draft.note.trim().length > 500) {
    errors.note = "La note ne peut pas dépasser 500 caractères.";
  }

  const ingredients = draft.ingredients
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (ingredients.length > 40) {
    errors.ingredients =
      "Trop d'ingrédients (40 maximum).";
  }

  if (draft.priceMode === "priced") {
    const price = Number(draft.price);

    if (
      draft.price.trim() === "" ||
      !Number.isInteger(price) ||
      price < 0
    ) {
      errors.price =
        "Indiquez un montant entier, ou repassez en « pas de prix en ligne ».";
    }
  }

  const position = Number(draft.position);

  if (
    !Number.isInteger(position) ||
    position < 0
  ) {
    errors.position =
      "La position doit être un entier positif ou nul.";
  }

  return errors;
}

export function buildItemPayload(draft: ItemDraft) {
  return {
    name: draft.name.trim(),
    description: draft.description.trim(),

    details: draft.details.trim() || null,

    ingredients: draft.ingredients
      .map((entry) => entry.trim())
      .filter(Boolean),

    preparation: draft.preparation.trim() || null,
    note: draft.note.trim() || null,
    family: draft.family.trim() || null,

    price:
      draft.priceMode === "priced"
        ? Number(draft.price)
        : null,

    currency: "XOF",

    isAvailable: draft.isAvailable,
    position: Number(draft.position),

    /* null délie l'image : one Media per slot. */
    mediaId: draft.mediaId,

    sectionId: draft.sectionId,
  };
}

export function validateSectionDraft(
  draft: SectionDraft
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!draft.title.trim()) {
    errors.title = "Le titre de la section est obligatoire.";
  }

  if (!draft.spaceId) {
    errors.spaceId = "Une section appartient à un espace.";
  }

  const position = Number(draft.position);

  if (
    !Number.isInteger(position) ||
    position < 0
  ) {
    errors.position =
      "La position doit être un entier positif ou nul.";
  }

  return errors;
}

export function buildSectionPayload(draft: SectionDraft) {
  return {
    title: draft.title.trim(),
    subtitle: draft.subtitle.trim() || null,
    number: draft.number.trim() || null,
    intro: draft.intro.trim() || null,
    spaceId: draft.spaceId,
    position: Number(draft.position),
    isActive: draft.isActive,
    mediaId: draft.mediaId,
  };
}
