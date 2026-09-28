/* ============================================================
   ADMIN — GALERIES
   Types et brouillons des albums. Les visuels passent toujours
   par une Media : une Media par image (mediaId @unique) et une
   Media pour la couverture (coverImageId @unique).
============================================================ */

import type { MediaSummary } from "@/app/admin/components/admin-api";

export type SpaceRow = {
  id: string;
  slug: string;
  name: string;
  type: string;
  isActive: boolean;
  _count?: {
    galleryAlbums: number;
  };
};

export type GalleryImageRow = {
  id: string;
  mediaId: string | null;
  alt: string | null;
  caption: string | null;
  position: number;
  isActive: boolean;
  albumId: string;
  media: MediaSummary | null;
};

export type GalleryAlbumRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  coverImageId: string | null;
  position: number;
  isActive: boolean;
  spaceId: string;
  space: {
    id: string;
    name: string;
    type: string;
  };
  coverImage: MediaSummary | null;
  images: GalleryImageRow[];
};

/* Le compte rendu public : seules les images actives sont vues. */
export function visibleImageCount(album: GalleryAlbumRow) {
  return album.images.filter((image) => image.isActive).length;
}

export function hiddenImageCount(album: GalleryAlbumRow) {
  return album.images.filter((image) => !image.isActive).length;
}

export function nextPosition(rows: { position: number }[]) {
  if (rows.length === 0) {
    return 0;
  }

  return Math.max(...rows.map((row) => row.position)) + 1;
}

/* ------------------------------------------------------------
   BROUILLON D'ALBUM
------------------------------------------------------------ */

export type AlbumDraft = {
  id: string | null;
  title: string;
  description: string;
  spaceId: string;
  position: string;
  isActive: boolean;
  mediaId: string | null;
  cover: MediaSummary | null;
  previousMediaId: string | null;
};

export function emptyAlbumDraft(
  spaceId: string,
  position: number
): AlbumDraft {
  return {
    id: null,
    title: "",
    description: "",
    spaceId,
    position: String(position),
    isActive: true,
    mediaId: null,
    cover: null,
    previousMediaId: null,
  };
}

export function albumDraftFromRow(
  album: GalleryAlbumRow
): AlbumDraft {
  return {
    id: album.id,
    title: album.title,
    description: album.description ?? "",
    spaceId: album.spaceId,
    position: String(album.position),
    isActive: album.isActive,
    mediaId: album.coverImage?.id ?? null,
    cover: album.coverImage ?? null,
    previousMediaId: album.coverImage?.id ?? null,
  };
}

export function validateAlbumDraft(
  draft: AlbumDraft
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!draft.title.trim()) {
    errors.title = "Le titre de l'album est obligatoire.";
  }

  if (!draft.spaceId) {
    errors.spaceId = "Un album se rattache à un espace.";
  }

  const position = Number(draft.position);

  if (!Number.isInteger(position) || position < 0) {
    errors.position =
      "La position doit être un entier positif ou nul.";
  }

  return errors;
}

export function buildAlbumPayload(draft: AlbumDraft) {
  return {
    title: draft.title.trim(),
    description: draft.description.trim() || null,
    spaceId: draft.spaceId,
    position: Number(draft.position),
    isActive: draft.isActive,

    /* Une Media pour la couverture : null la délie. */
    mediaId: draft.mediaId,
  };
}
