"use client";

/* -------------------------------------------------------------------------- */
/*                    CONSOLE — FICHES DE LA GALERIE                          */
/* -------------------------------------------------------------------------- */
/*
 * Deux fiches : l'album — le cadre, son espace, sa couverture — et la photo,
 * avec sa légende, son texte alternatif, son ordre et sa visibilité. Elles
 * n'écrivent qu'ici : `POST|PATCH /api/gallery/albums[/:id]` et
 * `POST|PATCH /api/gallery/images[/:id]`.
 *
 * Ce que la base impose et que la fiche doit dire :
 *
 *   - `coverImageId` et `mediaId` sont des clés UNIQUEs : un fichier ne sert
 *     qu'à un seul endroit. Changer d'illustration envoie donc un nouveau
 *     fichier ; l'ancien reste en base, sans attache, et ne se récupère pas
 *     par son identifiant.
 *   - Le slug d'un album se fabrique depuis le titre et reste unique par
 *     espace : la fiche n'a pas de case « slug ».
 *   - `alt` et `caption` d'une photo s'écrivent `null` quand la case est vide.
 *   - Décocher « visible » écrit `isActive: false`, et la route de liste ne
 *     rend QUE les lignes actives : la ligne quitte la console comme le site.
 *     La fiche l'avertit avant d'écrire, parce que le retour ne se fait plus
 *     à la main par ici.
 */

import { useState } from "react";

import {
  type ConsoleAlbum,
  type ConsoleGalleryImage,
  type ConsoleSpace,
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

/* Un entier positif ou nul, ou `undefined` pour dire « la saisie est mauvaise ». */
function wholeNumber(value: string) {
  const parsed = Number(value.trim());

  return value.trim() !== "" && Number.isInteger(parsed) && parsed >= 0
    ? parsed
    : undefined;
}

/* ============================================================
   FICHE D'UN ALBUM
   ============================================================ */

type AlbumFormState = {
  title: string;
  description: string;
  spaceId: string;
  position: string;
  isActive: boolean;
  media: MediaValue | null;
};

export function AlbumForm({
  album,
  spaces,
  error,
  isBusy,
  onClose,
  onSubmit,
}: {
  album: ConsoleAlbum | null;
  spaces: ConsoleSpace[];
  error: string | null;
  isBusy: boolean;
  onClose: () => void;
  onSubmit: (
    body: Record<string, unknown>,
    album: ConsoleAlbum | null
  ) => Promise<ConsoleAlbum | null>;
}) {
  const [form, setForm] = useState<AlbumFormState>(() =>
    album
      ? {
          title: album.title,
          description: album.description ?? "",
          spaceId: album.spaceId,
          position: String(album.position),
          isActive: album.isActive,
          media: mediaOf(album.coverImage),
        }
      : {
          title: "",
          description: "",
          spaceId: spaces[0]?.id ?? "",
          position: "0",
          isActive: true,
          media: null,
        }
  );
  const [localError, setLocalError] = useState<string | null>(null);

  function set<K extends keyof AlbumFormState>(key: K, value: AlbumFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit() {
    setLocalError(null);

    if (!form.title.trim()) {
      setLocalError("Le titre de l'album est obligatoire.");

      return;
    }

    if (!form.spaceId) {
      setLocalError("Un album appartient à un espace : choisissez-le.");

      return;
    }

    const position = wholeNumber(form.position);

    if (position === undefined) {
      setLocalError("L'ordre d'affichage doit être un entier positif ou nul.");

      return;
    }

    const saved = await onSubmit(
      {
        title: form.title.trim(),
        description: form.description.trim(),
        spaceId: form.spaceId,
        position,
        isActive: form.isActive,
        mediaId: form.media?.id ?? null,
      },
      album
    );

    if (saved) onClose();
  }

  return (
    <Drawer
      open
      title={album ? album.title : "Nouvel album"}
      note={
        album
          ? `${album.space?.name ?? "Sans espace"} · ${
              album.images.length
            } photo${album.images.length > 1 ? "s" : ""} visible${
              album.images.length > 1 ? "s" : ""
            }`
          : "Un cadre de plus dans la galerie"
      }
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] leading-4 text-console-note-claire">
            Le slug se refabrique depuis le titre.
          </span>

          <Button variant="primary" disabled={isBusy} onClick={submit}>
            {album ? "Enregistrer" : "Créer l'album"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <ErrorNote>{localError ?? error}</ErrorNote>

        <Field label="Titre" htmlFor="album-title">
          <Input
            id="album-title"
            value={form.title}
            onChange={(event) => set("title", event.target.value)}
          />
        </Field>

        <Field
          label="Espace"
          htmlFor="album-space"
          hint="La galerie du site traverse les albums par espace."
        >
          <Select
            id="album-space"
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

        <Field label="Description" htmlFor="album-description">
          <Textarea
            id="album-description"
            rows={4}
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
          />
        </Field>

        <Field label="Ordre d'affichage" htmlFor="album-position">
          <Input
            id="album-position"
            type="number"
            min={0}
            value={form.position}
            onChange={(event) => set("position", event.target.value)}
          />
        </Field>

        <UploadControl
          category="gallery-albums"
          label="Photo de couverture"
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
            Album visible. Décoché, il ne se supprime pas — mais la liste de la
            galerie ne rend que les albums visibles : il quitte cet écran en
            même temps que le site, et lui rendre la parole ne se fait plus
            qu&apos;avec son identifiant.
          </span>
        </label>
      </div>
    </Drawer>
  );
}

/* ============================================================
   FICHE D'UNE PHOTO
   ============================================================ */

type ImageFormState = {
  alt: string;
  caption: string;
  position: string;
  albumId: string;
  isActive: boolean;
  media: MediaValue | null;
};

export function ImageForm({
  image,
  album,
  albums,
  error,
  isBusy,
  onClose,
  onSubmit,
}: {
  image: ConsoleGalleryImage | null;
  /* L'album d'accueil, quand la fiche s'ouvre depuis une galerie vide ou un
     ajout de photo. Déjà choisi, il n'est pas à redemander. */
  album: ConsoleAlbum | null;
  albums: ConsoleAlbum[];
  error: string | null;
  isBusy: boolean;
  onClose: () => void;
  onSubmit: (
    body: Record<string, unknown>,
    id: string | null
  ) => Promise<ConsoleGalleryImage | null>;
}) {
  const [form, setForm] = useState<ImageFormState>(() => ({
    alt: image?.alt ?? "",
    caption: image?.caption ?? "",
    position: String(image?.position ?? 0),
    albumId: image?.albumId ?? album?.id ?? albums[0]?.id ?? "",
    isActive: image?.isActive ?? true,
    media: mediaOf(image?.media),
  }));
  const [localError, setLocalError] = useState<string | null>(null);

  function set<K extends keyof ImageFormState>(key: K, value: ImageFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit() {
    setLocalError(null);

    if (!form.albumId) {
      setLocalError("Une photo se range dans un album.");

      return;
    }

    if (!form.media) {
      setLocalError("Choisissez le fichier de la photo.");

      return;
    }

    const position = wholeNumber(form.position);

    if (position === undefined) {
      setLocalError("L'ordre d'affichage doit être un entier positif ou nul.");

      return;
    }

    const saved = await onSubmit(
      {
        albumId: form.albumId,
        /* Vide s'écrit `null` : une case laissée libre ne laisse pas une
           chaîne vide en base. */
        alt: form.alt.trim() || null,
        caption: form.caption.trim() || null,
        position,
        isActive: form.isActive,
        mediaId: form.media.id,
      },
      image ? image.id : null
    );

    if (saved) onClose();
  }

  return (
    <Drawer
      open
      title={image ? "Photo de la galerie" : "Nouvelle photo"}
      note={
        image
          ? `${image.media?.alt ?? "Sans texte"} · album ${
              album?.title ?? "à choisir"
            }`
          : (album?.title ?? "Ajout à un album")
      }
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] leading-4 text-console-note-claire">
            {image ? "Les photos masquées quittent cette liste." : "Un fichier = une photo."}
          </span>

          <Button variant="primary" disabled={isBusy} onClick={submit}>
            {image ? "Enregistrer" : "Ajouter la photo"}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <ErrorNote>{localError ?? error}</ErrorNote>

        <UploadControl
          category="gallery-images"
          label={image ? "Remplacer la photo" : "Photo"}
          value={form.media}
          onChange={(media) => set("media", media)}
        />

        <Field
          label="Album"
          htmlFor="image-album"
          hint="Déplacer une photo ne duplique aucun fichier."
        >
          <Select
            id="image-album"
            value={form.albumId}
            onChange={(event) => set("albumId", event.target.value)}
          >
            {albums.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.space?.name ?? "Sans espace"} — {entry.title}
              </option>
            ))}
          </Select>
        </Field>

        <Field
          label="Texte alternatif"
          htmlFor="image-alt"
          hint="Ce que lit un lecteur d'écran, et ce que voit le moteur de recherche."
        >
          <Input
            id="image-alt"
            value={form.alt}
            onChange={(event) => set("alt", event.target.value)}
          />
        </Field>

        <Field label="Légende" htmlFor="image-caption">
          <Input
            id="image-caption"
            value={form.caption}
            onChange={(event) => set("caption", event.target.value)}
          />
        </Field>

        <Field label="Ordre d'affichage" htmlFor="image-position">
          <Input
            id="image-position"
            type="number"
            min={0}
            value={form.position}
            onChange={(event) => set("position", event.target.value)}
          />
        </Field>

        <label className="flex items-start gap-2.5 rounded-lg border border-console-line bg-console-fond px-3 py-2.5">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(event) => set("isActive", event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-console-accent"
          />

          <span className="text-[12px] leading-5 text-console-note">
            Photo visible dans l&apos;album et sur la galerie du site. Décochée,
            elle reste en base, mais la liste ne rend que les photos visibles :
            elle quitte cet écran.
          </span>
        </label>
      </div>
    </Drawer>
  );
}
