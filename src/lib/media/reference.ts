import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ============================================================
// MEDIA REFERENCE
//
// Les champs image des ressources NUBI sont des relations vers
// Media (imageId / coverImageId / mediaId), plus des chaines.
// ============================================================

export const mediaProjection = {
  select: {
    id: true,
    url: true,
    alt: true,
    width: true,
    height: true,
  },
} as const;

export class MediaNotFoundError extends Error {
  constructor(mediaId: string) {
    super(`Le média ${mediaId} est introuvable`);
    this.name = "MediaNotFoundError";
  }
}

/**
 * Résout un id de Media fourni par le client.
 * Absent, null ou vide renvoie null — ce qui permet aussi de délier l'image en PATCH.
 */
export async function resolveMediaId(
  value: unknown,
): Promise<string | null> {
  if (typeof value !== "string") return null;

  const mediaId = value.trim();

  if (!mediaId) return null;

  const media = await prisma.media.findUnique({
    where: { id: mediaId },
    select: { id: true },
  });

  if (!media) throw new MediaNotFoundError(mediaId);

  return media.id;
}

/**
 * A appeler en tete de bloc catch : renvoie une 400 pour mediaId inconnu,
 * null pour laisser la suite gerer l'erreur.
 */
export function handleMediaError(error: unknown) {
  if (error instanceof MediaNotFoundError) {
    return NextResponse.json(
      { message: error.message },
      { status: 400 },
    );
  }

  return null;
}
