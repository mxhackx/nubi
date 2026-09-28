"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, X } from "lucide-react";
import {
  MediaSummary,
  adminFetch,
  errorMessage,
} from "@/app/admin/components/admin-api";
import {
  AdminButton,
  Field,
  IconButton,
  Select,
  TextArea,
  TextInput,
  Toggle,
} from "@/app/admin/components/admin-fields";
import { Modal, Notice } from "@/app/admin/components/admin-ui";
import {
  MediaField,
  deleteMedia,
} from "@/app/admin/components/media-field";
import {
  ItemDraft,
  MenuItemRow,
  MenuSectionRow,
  buildItemPayload,
  createSlug,
  emptyItemDraft,
  itemDraftFromRow,
  nextPosition,
  validateItemDraft,
} from "./menu-shared";

const FORM_ID = "admin-item-form";

export function ItemDialog({
  open,
  item,
  sections,
  families,
  onClose,
  onSaved,
}: {
  open: boolean;
  item: MenuItemRow | null;
  sections: MenuSectionRow[];
  families: string[];
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [draft, setDraft] = useState<ItemDraft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    setErrors({});
    setFormError(null);
    setSubmitting(false);

    if (item) {
      setDraft(itemDraftFromRow(item));
      return;
    }

    const section = sections[0];

    setDraft(
      emptyItemDraft(
        section?.id ?? "",
        nextPosition(section?.items ?? [])
      )
    );
  }, [open, item, sections]);

  if (!open || !draft) {
    return null;
  }

  const slug = createSlug(draft.name);

  function update<K extends keyof ItemDraft>(
    key: K,
    value: ItemDraft[K]
  ) {
    setDraft((current) =>
      current ? { ...current, [key]: value } : current
    );
  }

  async function submit() {
    const nextErrors = validateItemDraft(draft!);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    if (!draft!.sectionId) {
      setFormError("Choisissez la section qui accueille ce plat.");
      return;
    }

    setSubmitting(true);
    setFormError(null);

    const payload = buildItemPayload(draft!);
    const previousMediaId = draft!.previousMediaId;

    try {
      if (draft!.id) {
        await adminFetch(`/api/menu/items/${draft!.id}`, {
          method: "PATCH",
          body: payload,
        });

        if (
          previousMediaId &&
          previousMediaId !== draft!.mediaId
        ) {
          await deleteMedia(previousMediaId);
        }

        onSaved("Plat mis à jour.");
      } else {
        await adminFetch("/api/menu/items", {
          method: "POST",
          body: payload,
        });

        onSaved("Plat ajouté à la carte.");
      }
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      title={draft.id ? "Modifier le plat" : "Nouveau plat"}
      description={
        draft.id
          ? "Le nom génère le slug, la famille s'affiche en tête de fiche."
          : "Renseignez l'essentiel : nom, description, famille."
      }
      onClose={onClose}
      width="max-w-[820px]"
      footer={
        <>
          <AdminButton
            variant="outline"
            size="sm"
            onClick={onClose}
          >
            Annuler
          </AdminButton>

          <AdminButton
            size="sm"
            type="submit"
            form={FORM_ID}
            disabled={submitting}
          >
            {submitting && (
              <Loader2
                size={14}
                className="animate-spin"
              />
            )}
            {draft.id ? "Enregistrer" : "Ajouter à la carte"}
          </AdminButton>
        </>
      }
    >
      <form
        id={FORM_ID}
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        className="space-y-5"
      >
        {formError && (
          <Notice tone="error">{formError}</Notice>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Nom du plat"
            htmlFor="item-name"
            required
            hint={
              slug
                ? `Slug généré : ${slug}`
                : "Le slug est dérivé du nom"
            }
            error={errors.name}
          >
            <TextInput
              id="item-name"
              value={draft.name}
              onChange={(event) =>
                update("name", event.target.value)
              }
              placeholder="Dragon Kiss"
            />
          </Field>

          <Field
            label="Famille"
            htmlFor="item-family"
            hint="Signatures, Spritz, Braisés…"
            error={errors.family}
          >
            <TextInput
              id="item-family"
              list="admin-item-families"
              value={draft.family}
              onChange={(event) =>
                update("family", event.target.value)
              }
              placeholder="Signatures"
              maxLength={120}
            />

            <datalist id="admin-item-families">
              {families.map((family) => (
                <option
                  key={family}
                  value={family}
                />
              ))}
            </datalist>
          </Field>
        </div>

        <Field
          label="Description"
          htmlFor="item-description"
          required
          hint="La ligne lue sur la carte"
          error={errors.description}
        >
          <TextArea
            id="item-description"
            rows={2}
            value={draft.description}
            onChange={(event) =>
              update(
                "description",
                event.target.value
              )
            }
            placeholder="Fruits rouges et coco, mousse légère sur fond de gin."
          />
        </Field>

        <Field
          label="Détails"
          htmlFor="item-details"
          hint="Suite de la fiche"
        >
          <TextArea
            id="item-details"
            rows={3}
            value={draft.details}
            onChange={(event) =>
              update("details", event.target.value)
            }
          />
        </Field>

        <Field
          label="Ingrédients"
          hint={`${draft.ingredients.length} sur 40 maximum`}
          error={errors.ingredients}
        >
          <div className="space-y-2">
            {draft.ingredients.map((entry, index) => (
              <div
                key={`${index}-${entry}`}
                className="flex items-center gap-2"
              >
                <span className="mt-0.5 text-[10px] font-semibold text-black/25">
                  {index + 1}
                </span>

                <TextInput
                  value={entry}
                  onChange={(event) =>
                    setDraft((current) =>
                      current
                        ? {
                            ...current,
                            ingredients: current.ingredients.map(
                              (ingredient, position) =>
                                position === index
                                  ? event.target.value
                                  : ingredient
                            ),
                          }
                        : current
                    )
                  }
                  placeholder="Citron vert"
                />

                <IconButton
                  label="Retirer l'ingrédient"
                  tone="danger"
                  onClick={() =>
                    setDraft((current) =>
                      current
                        ? {
                            ...current,
                            ingredients:
                              current.ingredients.filter(
                                (_, position) =>
                                  position !== index
                              ),
                          }
                        : current
                    )
                  }
                >
                  <X
                    size={15}
                    strokeWidth={1.7}
                  />
                </IconButton>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                update("ingredients", [
                  ...draft.ingredients,
                  "",
                ])
              }
              className="inline-flex h-9 items-center gap-2 rounded-full border border-dashed border-black/[0.14] px-4 text-[11px] font-semibold text-black/50 transition hover:border-black/25 hover:text-black"
            >
              <Plus
                size={14}
                strokeWidth={1.8}
              />
              Ajouter un ingrédient
            </button>
          </div>
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Préparation"
            htmlFor="item-preparation"
          >
            <TextArea
              id="item-preparation"
              rows={3}
              value={draft.preparation}
              onChange={(event) =>
                update(
                  "preparation",
                  event.target.value
                )
              }
              placeholder="Shaken long avec glace pilée…"
            />
          </Field>

          <Field
            label="Note"
            htmlFor="item-note"
            hint="500 caractères"
            error={errors.note}
          >
            <TextArea
              id="item-note"
              rows={3}
              value={draft.note}
              onChange={(event) =>
                update("note", event.target.value)
              }
              placeholder="Peut être préparé sans blanc d'œuf sur demande."
              maxLength={500}
            />
          </Field>
        </div>

        {/* ----------------------------------------------------
            PRIX EN LIGNE — l'absence de montant est un choix
        ---------------------------------------------------- */}

        <div className="rounded-[14px] border border-black/[0.08] bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold text-black/75">
                Prix affiché en ligne
              </p>

              <p className="mt-1 text-[11px] leading-5 text-black/40">
                {draft.priceMode === "none"
                  ? "Pas de prix en ligne : la carte imprimée reste la référence."
                  : "Un montant publié sur la fiche du plat."}
              </p>
            </div>

            <div className="inline-flex rounded-full border border-black/[0.09] bg-[#F5F3EE] p-1">
              {(
                [
                  ["none", "Pas de prix"],
                  ["priced", "Un montant"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() =>
                    setDraft((current) =>
                      current
                        ? {
                            ...current,
                            priceMode: mode,
                          }
                        : current
                    )
                  }
                  className={`h-8 rounded-full px-4 text-[11px] font-semibold transition ${
                    draft.priceMode === mode
                      ? "bg-[#141312] text-white"
                      : "text-black/50 hover:text-black"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {draft.priceMode === "priced" && (
            <div className="mt-4 max-w-[280px]">
              <Field
                label="Montant"
                htmlFor="item-price"
                hint="FCFA, entier"
                error={errors.price}
              >
                <TextInput
                  id="item-price"
                  type="number"
                  min={0}
                  step={1}
                  value={draft.price}
                  onChange={(event) =>
                    update(
                      "price",
                      event.target.value
                    )
                  }
                  placeholder="7500"
                />
              </Field>
            </div>
          )}
        </div>

        <MediaField
          label="Photo du plat"
          hint="Une seule image par plat"
          category="menu-items"
          ratio="aspect-[3/2]"
          value={draft.image as MediaSummary | null}
          onChange={(mediaId, media) =>
            setDraft((current) =>
              current
                ? {
                    ...current,
                    mediaId,
                    image: media,
                  }
                : current
            )
          }
        />

        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_120px]">
          <Field
            label="Section"
            htmlFor="item-section"
            required
          >
            <Select
              id="item-section"
              value={draft.sectionId}
              onChange={(event) =>
                update(
                  "sectionId",
                  event.target.value
                )
              }
            >
              {sections.length === 0 && (
                <option value="">
                  Aucune section
                </option>
              )}

              {sections.map((section) => (
                <option
                  key={section.id}
                  value={section.id}
                >
                  {section.title} · {section.space.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Position"
            htmlFor="item-position"
            error={errors.position}
          >
            <TextInput
              id="item-position"
              type="number"
              min={0}
              step={1}
              value={draft.position}
              onChange={(event) =>
                update(
                  "position",
                  event.target.value
                )
              }
            />
          </Field>
        </div>

        <Toggle
          checked={draft.isAvailable}
          onChange={(value) =>
            update("isAvailable", value)
          }
          label="Plat servi actuellement"
          description="Un plat indisponible reste dans la carte, il est simplement marqué comme tel."
        />
      </form>
    </Modal>
  );
}
