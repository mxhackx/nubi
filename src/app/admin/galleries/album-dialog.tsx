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
import {
  MediaField,
  deleteMedia,
} from "@/app/admin/components/media-field";
import {
  AlbumDraft,
  GalleryAlbumRow,
  SpaceRow,
  albumDraftFromRow,
  buildAlbumPayload,
  emptyAlbumDraft,
  nextPosition,
  validateAlbumDraft,
} from "./gallery-shared";

const FORM_ID = "admin-album-form";

export function AlbumDialog({
  open,
  album,
  spaces,
  albums,
  onClose,
  onSaved,
}: {
  open: boolean;
  album: GalleryAlbumRow | null;
  spaces: SpaceRow[];
  albums: GalleryAlbumRow[];
  onClose: () => void;
  onSaved: (message: string, album?: GalleryAlbumRow) => void;
}) {
  const [draft, setDraft] = useState<AlbumDraft | null>(null);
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

    if (album) {
      setDraft(albumDraftFromRow(album));
      return;
    }

    setDraft(
      emptyAlbumDraft(
        spaces[0]?.id ?? "",
        nextPosition(albums)
      )
    );
  }, [open, album, spaces, albums]);

  if (!open || !draft) {
    return null;
  }

  function update<K extends keyof AlbumDraft>(
    key: K,
    value: AlbumDraft[K]
  ) {
    setDraft((current) =>
      current ? { ...current, [key]: value } : current
    );
  }

  async function submit() {
    const nextErrors = validateAlbumDraft(draft!);

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    setFormError(null);

    const payload = buildAlbumPayload(draft!);
    const previousMediaId = draft!.previousMediaId;

    try {
      if (draft!.id) {
        const response = await adminFetch<{
          album: GalleryAlbumRow;
        }>(`/api/gallery/albums/${draft!.id}`, {
          method: "PATCH",
          body: payload,
        });

        if (
          previousMediaId &&
          previousMediaId !== draft!.mediaId
        ) {
          await deleteMedia(previousMediaId);
        }

        onSaved("Album mis à jour.", response.album);
      } else {
        const response = await adminFetch<{
          album: GalleryAlbumRow;
        }>("/api/gallery/albums", {
          method: "POST",
          body: payload,
        });

        onSaved("Album créé.", response.album);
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
      title={draft.id ? "Modifier l'album" : "Nouvel album"}
      description="Un album rassemble les visuels d'un moment : la terrasse, une soirée, une table."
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
            {draft.id ? "Enregistrer" : "Créer l'album"}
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
          htmlFor="album-title"
          required
          hint="Le slug en découle"
          error={errors.title}
        >
          <TextInput
            id="album-title"
            value={draft.title}
            onChange={(event) =>
              update("title", event.target.value)
            }
            placeholder="La terrasse"
          />
        </Field>

        <Field
          label="Description"
          htmlFor="album-description"
          hint="Optionnelle"
        >
          <TextArea
            id="album-description"
            rows={3}
            value={draft.description}
            onChange={(event) =>
              update(
                "description",
                event.target.value
              )
            }
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_130px]">
          <Field
            label="Espace"
            htmlFor="album-space"
            required
            error={errors.spaceId}
          >
            <Select
              id="album-space"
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

          <Field
            label="Position"
            htmlFor="album-position"
            error={errors.position}
          >
            <TextInput
              id="album-position"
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

        <MediaField
          label="Image de couverture"
          hint="Une seule Media par album"
          category="gallery-albums"
          ratio="aspect-[3/2]"
          value={draft.cover as MediaSummary | null}
          onChange={(mediaId, media) =>
            setDraft((current) =>
              current
                ? {
                    ...current,
                    mediaId,
                    cover: media,
                  }
                : current
            )
          }
        />

        <Toggle
          checked={draft.isActive}
          onChange={(value) =>
            update("isActive", value)
          }
          label="Album visible"
          description="Un album masqué n'apparaît plus dans les galeries publiées."
        />
      </form>
    </Modal>
  );
}
