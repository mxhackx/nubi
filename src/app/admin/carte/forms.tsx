"use client";

/* -------------------------------------------------------------------------- */
/*                     CONSOLE — FICHES DE LA CARTE                           */
/* -------------------------------------------------------------------------- */
/*
 * Deux fiches, posées à droite de l'écran : la section qui range, le plat qui
 * se commande. Elles ne parlent qu'aux deux routes correspondantes —
 * `POST|PATCH /api/menu/sections[/:id]` et `POST|PATCH /api/menu/items[/:id]`.
 *
 * Ce que le serveur décide et que la fiche ne redemande pas :
 *
 *   - Le slug est fabriqué depuis le titre (ou le nom) et rendu unique par
 *     section. Il n'y a donc pas de case « slug » ici, seulement un rappel de
 *     l'adresse actuelle.
 *   - Un texte vide s'écrit `null` en base : « vide » et « absent » ont la
 *     même valeur pour la route, la fiche envoie donc la saisie brute.
 *   - Les ingrédients se renvoient en tableau : la route accepte une chaîne
 *     découpée, mais seul le tableau est compté (40 au plus) — la fiche
 *     découpe elle-même et refuse avant l'appel.
 *   - `price` peut rester nul : c'est le « prix sur demande » de la carte.
 *
 * Une fiche ne se ferme que sur un écrit accepté par la route. Un refus
 * (section introuvable, média déjà posé ailleurs, texte trop long) reste
 * ouvert sous les yeux, avec le message du serveur.
 */

import { useState } from "react";

import {
  ConsoleSpace,
  formatMoney,
  type ConsoleMenuItem,
  type ConsoleMenuSection,
} from "@/lib/admin/console";
import { SPACE_LABELS } from "@/lib/nubi/api";
import {
  Button,
  Drawer,
  ErrorNote,
  Field,
  Input,
  Select,
  Textarea,
} from "../ui";
import { UploadControl, mediaOf, type MediaValue } from "../upload";

/* Les plafonds sont ceux de `parseOptionalText` et `parseIngredients` : les
   écrire ici evite un aller-retour pour trente caractères de trop. */
const NOTE_CEILING = 500;
const FAMILY_CEILING = 120;
const TEXT_CEILING = 2000;
const INGREDIENT_CEILING = 40;

/* Un entier positif ou nul, ou `undefined` pour dire « la saisie est mauvaise ». */
function wholeNumber(value: string) {
  const parsed = Number(value.trim());

  return value.trim() !== "" && Number.isInteger(parsed) && parsed >= 0
    ? parsed
    : undefined;
}

/* La découpe du serveur, répétée à l'identique : `\n`, virgule ou point-virgule. */
function ingredientsOf(value: string) {
  return value
    .split(/[\n,;]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/* ============================================================
   FICHE D'UNE SECTION
   ============================================================ */

type SectionFormState = {
  title: string;
  subtitle: string;
  number: string;
  intro: string;
  position: string;
  spaceId: string;
  isActive: boolean;
  media: MediaValue | null;
};

export function SectionForm({
  section,
  spaces,
  error,
  isBusy,
  onClose,
  onSubmit,
}: {
  section: ConsoleMenuSection | null;
  spaces: ConsoleSpace[];
  error: string | null;
  isBusy: boolean;
  onClose: () => void;
  onSubmit: (
    body: Record<string, unknown>,
    section: ConsoleMenuSection | null
  ) => Promise<ConsoleMenuSection | null>;
}) {
  const [form, setForm] = useState<SectionFormState>(() =>
    section
      ? {
          title: section.title,
          subtitle: section.subtitle ?? "",
          number: section.number ?? "",
          intro: section.intro ?? "",
          position: String(section.position),
          spaceId: section.spaceId,
          isActive: section.isActive,
          media: mediaOf(section.image),
        }
      : {
          title: "",
          subtitle: "",
          number: "",
          intro: "",
          position: "0",
          spaceId: spaces[0]?.id ?? "",
          isActive: true,
          media: null,
        }
  );
  const [localError, setLocalError] = useState<string | null>(null);

  function set<K extends keyof SectionFormState>(
    key: K,
    value: SectionFormState[K]
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit() {
    setLocalError(null);

    if (!form.title.trim()) {
      setLocalError("Le titre de la section est obligatoire.");

      return;
    }

    if (!form.spaceId) {
      setLocalError("Une section appartient à un espace : choisissez-le.");

      return;
    }

    const position = wholeNumber(form.position);

    if (position === undefined) {
      setLocalError("L'ordre d'affichage doit être un entier positif ou nul.");

      return;
    }

    if (form.intro.trim().length > TEXT_CEILING) {
      setLocalError(`L'introduction ne peut pas dépasser ${TEXT_CEILING} caractères.`);

      return;
    }

    const saved = await onSubmit(
      {
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        number: form.number.trim(),
        intro: form.intro.trim(),
        position,
        spaceId: form.spaceId,
        isActive: form.isActive,
        /* Un média ne se pose qu'une fois : `null` détache l'image, et la
           remettre passe par un nouvel envoi. */
        mediaId: form.media?.id ?? null,
      },
      section
    );

    if (saved) onClose();
  }

  return (
    <Drawer
      open
      title={section ? section.title : "Nouvelle section"}
      note={
        section
          ? `${section.space?.name ?? "Sans espace"} · /carte/${section.slug}`
          : "Le rang qui tient les plats d'un espace"
      }
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] leading-4 text-console-note-claire">
            Le slug se refabrique depuis le titre.
          </span>

          <Button variant="primary" disabled={isBusy} onClick={submit}>
            {section ? "Enregistrer" : "Créer la section"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <ErrorNote>{localError ?? error}</ErrorNote>

        <Field label="Titre" htmlFor="section-title">
          <Input
            id="section-title"
            value={form.title}
            onChange={(event) => set("title", event.target.value)}
          />
        </Field>

        <Field
          label="Espace"
          htmlFor="section-space"
          hint="Une section ne se range que dans un seul des trois espaces."
        >
          <Select
            id="section-space"
            value={form.spaceId}
            onChange={(event) => set("spaceId", event.target.value)}
          >
            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name} · {SPACE_LABELS[space.type]}
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Numéro de rubrique"
            htmlFor="section-number"
            hint="Tel qu'il s'affiche : 01, I, Poissons…"
          >
            <Input
              id="section-number"
              value={form.number}
              onChange={(event) => set("number", event.target.value)}
            />
          </Field>

          <Field label="Ordre d'affichage" htmlFor="section-position">
            <Input
              id="section-position"
              type="number"
              min={0}
              value={form.position}
              onChange={(event) => set("position", event.target.value)}
            />
          </Field>
        </div>

        <Field label="Sous-titre" htmlFor="section-subtitle">
          <Input
            id="section-subtitle"
            value={form.subtitle}
            onChange={(event) => set("subtitle", event.target.value)}
          />
        </Field>

        <Field label="Introduction" htmlFor="section-intro">
          <Textarea
            id="section-intro"
            rows={4}
            value={form.intro}
            onChange={(event) => set("intro", event.target.value)}
          />
        </Field>

        <UploadControl
          category="menu-sections"
          label="Illustration de la section"
          value={form.media}
          onChange={(media) => set("media", media)}
        />

        <label className="flex items-start gap-2.5 rounded-lg border border-console-line bg-console-fond px-3 py-2.5">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(event) => set("isActive", event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-console-accent"
          />

          <span className="text-[12px] leading-5 text-console-note">
            Section visible sur la carte du site. Décochée, elle reste en base
            avec ses plats et disparaît de la page.
          </span>
        </label>
      </div>
    </Drawer>
  );
}

/* ============================================================
   FICHE D'UN PLAT
   ============================================================ */

type ItemFormState = {
  name: string;
  description: string;
  sectionId: string;
  price: string;
  currency: string;
  family: string;
  details: string;
  ingredients: string;
  preparation: string;
  note: string;
  position: string;
  isAvailable: boolean;
  media: MediaValue | null;
};

export function ItemForm({
  item,
  sections,
  preset,
  error,
  isBusy,
  onClose,
  onSubmit,
}: {
  item: ConsoleMenuItem | null;
  sections: ConsoleMenuSection[];
  preset: ConsoleMenuSection | null;
  error: string | null;
  isBusy: boolean;
  onClose: () => void;
  onSubmit: (
    body: Record<string, unknown>,
    id: string | null
  ) => Promise<ConsoleMenuItem | null>;
}) {
  const [form, setForm] = useState<ItemFormState>(() => ({
    name: item?.name ?? "",
    description: item?.description ?? "",
    sectionId: item?.sectionId ?? preset?.id ?? sections[0]?.id ?? "",
    price: item && item.price !== null ? String(item.price) : "",
    currency: item?.currency ?? "XOF",
    family: item?.family ?? "",
    details: item?.details ?? "",
    ingredients: (item?.ingredients ?? []).join("\n"),
    preparation: item?.preparation ?? "",
    note: item?.note ?? "",
    position: String(item?.position ?? 0),
    isAvailable: item?.isAvailable ?? true,
    media: mediaOf(item?.image),
  }));
  const [localError, setLocalError] = useState<string | null>(null);

  function set<K extends keyof ItemFormState>(key: K, value: ItemFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  const hasPrice = form.price.trim() !== "";
  const price = hasPrice ? wholeNumber(form.price) : null;

  const ingredients = ingredientsOf(form.ingredients);

  async function submit() {
    setLocalError(null);

    if (!form.name.trim()) {
      setLocalError("Le nom du plat est obligatoire.");

      return;
    }

    if (!form.description.trim()) {
      setLocalError("La description du plat est obligatoire.");

      return;
    }

    if (!form.sectionId) {
      setLocalError("Un plat se range dans une section.");

      return;
    }

    if (hasPrice && price === undefined) {
      setLocalError("Le prix doit être un entier positif ou nul, ou rester vide.");

      return;
    }

    if (ingredients.length > INGREDIENT_CEILING) {
      setLocalError(`Trop d'ingrédients (${INGREDIENT_CEILING} maximum).`);

      return;
    }

    if (form.note.trim().length > NOTE_CEILING) {
      setLocalError(`La note ne peut pas dépasser ${NOTE_CEILING} caractères.`);

      return;
    }

    if (form.family.trim().length > FAMILY_CEILING) {
      setLocalError(
        `La famille ne peut pas dépasser ${FAMILY_CEILING} caractères.`
      );

      return;
    }

    for (const [label, value] of [
      ["Les détails", form.details],
      ["La préparation", form.preparation],
    ] as const) {
      if (value.trim().length > TEXT_CEILING) {
        setLocalError(`${label} ne peuvent pas dépasser ${TEXT_CEILING} caractères.`);

        return;
      }
    }

    const position = wholeNumber(form.position);

    if (position === undefined) {
      setLocalError("L'ordre d'affichage doit être un entier positif ou nul.");

      return;
    }

    const saved = await onSubmit(
      {
        name: form.name.trim(),
        description: form.description.trim(),
        sectionId: form.sectionId,
        /* `null` se lit « prix sur demande » sur la carte du site. */
        price: price ?? null,
        currency: form.currency.trim().toUpperCase() || "XOF",
        family: form.family.trim(),
        details: form.details.trim(),
        ingredients,
        preparation: form.preparation.trim(),
        note: form.note.trim(),
        position,
        isAvailable: form.isAvailable,
        mediaId: form.media?.id ?? null,
      },
      item ? item.id : null
    );

    if (saved) onClose();
  }

  return (
    <Drawer
      open
      title={item ? item.name : "Nouveau plat"}
      note={
        item
          ? `${item.section?.title ?? "Sans section"} · /carte/${
              item.section?.slug ?? "…"
            }/${item.slug}`
          : (preset?.title ?? "Ajout à la carte")
      }
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] leading-4 text-console-note-claire">
            {hasPrice ? formatMoney(price ?? 0) : "Prix sur demande"}
          </span>

          <Button variant="primary" disabled={isBusy} onClick={submit}>
            {item ? "Enregistrer" : "Ajouter le plat"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <ErrorNote>{localError ?? error}</ErrorNote>

        <Field label="Nom du plat" htmlFor="item-name">
          <Input
            id="item-name"
            value={form.name}
            onChange={(event) => set("name", event.target.value)}
          />
        </Field>

        <Field
          label="Description"
          htmlFor="item-description"
          hint="Le texte qui s'affiche sous le nom, sur la carte."
        >
          <Textarea
            id="item-description"
            rows={3}
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Section" htmlFor="item-section">
            <Select
              id="item-section"
              value={form.sectionId}
              onChange={(event) => set("sectionId", event.target.value)}
            >
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.space?.name ?? "Sans espace"} — {section.title}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Ordre d'affichage" htmlFor="item-position">
            <Input
              id="item-position"
              type="number"
              min={0}
              value={form.position}
              onChange={(event) => set("position", event.target.value)}
            />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            label="Prix"
            htmlFor="item-price"
            hint="Vide = prix sur demande, la carte imprimée fait foi."
          >
            <Input
              id="item-price"
              type="number"
              min={0}
              step={100}
              value={form.price}
              onChange={(event) => set("price", event.target.value)}
            />
          </Field>

          <Field label="Devise" htmlFor="item-currency">
            <Input
              id="item-currency"
              value={form.currency}
              onChange={(event) => set("currency", event.target.value)}
            />
          </Field>
        </div>

        <Field
          label="Famille"
          htmlFor="item-family"
          hint={`Serve les filtres de la carte (${FAMILY_CEILING} caractères au plus).`}
        >
          <Input
            id="item-family"
            value={form.family}
            onChange={(event) => set("family", event.target.value)}
          />
        </Field>

        <Field
          label="Ingrédients"
          htmlFor="item-ingredients"
          hint={`Un par ligne, ou séparés par virgule (${INGREDIENT_CEILING} au plus).`}
        >
          <Textarea
            id="item-ingredients"
            rows={4}
            value={form.ingredients}
            onChange={(event) => set("ingredients", event.target.value)}
          />
        </Field>

        <Field label="Détails" htmlFor="item-details">
          <Textarea
            id="item-details"
            rows={3}
            value={form.details}
            onChange={(event) => set("details", event.target.value)}
          />
        </Field>

        <Field label="Préparation" htmlFor="item-preparation">
          <Textarea
            id="item-preparation"
            rows={3}
            value={form.preparation}
            onChange={(event) => set("preparation", event.target.value)}
          />
        </Field>

        <Field
          label="Note"
          htmlFor="item-note"
          hint={`Allergènes, service, suggestion (${NOTE_CEILING} caractères au plus).`}
        >
          <Textarea
            id="item-note"
            rows={3}
            value={form.note}
            onChange={(event) => set("note", event.target.value)}
          />
        </Field>

        <UploadControl
          category="menu-items"
          label="Photo du plat"
          value={form.media}
          onChange={(media) => set("media", media)}
        />

        <label className="flex items-start gap-2.5 rounded-lg border border-console-line bg-console-fond px-3 py-2.5">
          <input
            type="checkbox"
            checked={form.isAvailable}
            onChange={(event) => set("isAvailable", event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-console-accent"
          />

          <span className="text-[12px] leading-5 text-console-note">
            Plat à la carte. Décoché, il reste en base avec son prix et son
            historique, mais le visiteur ne le voit plus.
          </span>
        </label>
      </div>
    </Drawer>
  );
}
