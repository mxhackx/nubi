"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  MediaSummary,
  adminFetch,
  errorMessage,
} from "@/app/admin/components/admin-api";
import {
  AdminButton,
  Field,
  Select,
  TextArea,
  TextInput,
  Toggle,
} from "@/app/admin/components/admin-fields";
import { Modal, Notice } from "@/app/admin/components/admin-ui";
import { MediaField, deleteMedia } from "@/app/admin/components/media-field";
import {
  MenuSectionRow,
  SectionDraft,
  SpaceRow,
  buildSectionPayload,
  createSlug,
  emptySectionDraft,
  nextPosition,
  sectionDraftFromRow,
  validateSectionDraft,
} from "./menu-shared";

const FORM_ID = "admin-section-form";

export function SectionDialog({
  open,
  section,
  spaces,
  sections,
  onClose,
  onSaved,
}: {
  open: boolean;
  section: MenuSectionRow | null;
  spaces: SpaceRow[];
  sections: MenuSectionRow[];
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [draft, setDraft] = useState<SectionDraft | null>(null);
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

    if (section) {
      setDraft(sectionDraftFromRow(section));
      return;
    }

    const spaceId = spaces[0]?.id ?? "";

    setDraft(
      emptySectionDraft(
        spaceId,
        nextPosition(sections)
      )
    );
  }, [open, section, spaces, sections]);

  if (!open || !draft) {
    return null;
  }

  const slug = createSlug(draft.title);

  function update<K extends keyof SectionDraft>(
    key: K,
    value: SectionDraft[K]
  ) {
    setDraft((current) =>
      current ? { ...current, [key]: value } : current
    );
  }

  async function submit() {
    const nextErrors = validateSectionDraft(draft!);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    setFormError(null);

    const payload = buildSectionPayload(draft!);
    const previousMediaId = draft!.previousMediaId;

    try {
      if (draft!.id) {
        await adminFetch(`/api/menu/sections/${draft!.id}`, {
          method: "PATCH",
          body: payload,
        });

        /* L'emplacement n'accepte qu'une Media : l'ancienne est libérée. */
        if (
          previousMediaId &&
          previousMediaId !== draft!.mediaId
        ) {
          await deleteMedia(previousMediaId);
        }

        onSaved("Section mise à jour.");
      } else {
        await adminFetch("/api/menu/sections", {
          method: "POST",
          body: payload,
        });

        onSaved("Section créée.");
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
      title={
        draft.id
          ? "Modifier la section"
          : "Nouvelle section"
      }
      description="Une section est un chapitre de la carte : Cocktails, La table…"
      onClose={onClose}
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
            {draft.id ? "Enregistrer" : "Créer la section"}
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

        <Field
          label="Titre"
          htmlFor="section-title"
          required
          hint={
            slug ? `Slug : /carte/${slug}` : "Slug depuis le titre"
          }
          error={errors.title}
        >
          <TextInput
            id="section-title"
            value={draft.title}
            onChange={(event) =>
              update("title", event.target.value)
            }
            placeholder="Cocktails"
          />
        </Field>

        <Field
          label="Sous-titre"
          htmlFor="section-subtitle"
          hint="Optionnel"
        >
          <TextInput
            id="section-subtitle"
            value={draft.subtitle}
            onChange={(event) =>
              update("subtitle", event.target.value)
            }
            placeholder="Signatures, spritz & mojitos"
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-[120px_minmax(0,1fr)]">
          <Field
            label="Numéro"
            htmlFor="section-number"
            hint="Affiché"
          >
            <TextInput
              id="section-number"
              value={draft.number}
              onChange={(event) =>
                update("number", event.target.value)
              }
              placeholder="01"
            />
          </Field>

          <Field
            label="Espace"
            htmlFor="section-space"
            required
            error={errors.spaceId}
          >
            <Select
              id="section-space"
              value={draft.spaceId}
              onChange={(event) =>
                update("spaceId", event.target.value)
              }
            >
              {spaces.length === 0 && (
                <option value="">
                  Aucun espace disponible
                </option>
              )}

              {spaces.map((space) => (
                <option
                  key={space.id}
                  value={space.id}
                >
                  {space.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field
          label="Phrase d'accroche"
          htmlFor="section-intro"
          hint="En tête de section sur la carte"
        >
          <TextArea
            id="section-intro"
            rows={3}
            value={draft.intro}
            onChange={(event) =>
              update("intro", event.target.value)
            }
            placeholder="Dix-sept recettes préparées à la commande par notre bar…"
          />
        </Field>

        <MediaField
          label="Image de la section"
          hint="Une seule image par section"
          category="menu-sections"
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

        <div className="grid gap-5 sm:grid-cols-[140px_minmax(0,1fr)]">
          <Field
            label="Position"
            htmlFor="section-position"
            error={errors.position}
          >
            <TextInput
              id="section-position"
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

          <Field label="Visibilité">
            <Toggle
              checked={draft.isActive}
              onChange={(value) =>
                update("isActive", value)
              }
              label="Section visible sur la carte"
              description="Masquer conserve la section et ses plats sans les publier."
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
