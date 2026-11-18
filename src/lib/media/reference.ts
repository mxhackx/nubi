import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Media reference

export const mediaProjection = {
  select: {
    id: true,
    url: true,
    alt: true,
    width: true,
    height: true,
  },
} as const;

class MediaNotFoundError extends Error {
  constructor(mediaId: string) {
    super(`Le média ${mediaId} est introuvable`);
    this.name = "MediaNotFoundError";
  }
}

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

export function handleMediaError(error: unknown) {
  if (error instanceof MediaNotFoundError) {
    return NextResponse.json(
      { message: error.message },
      { status: 400 },
    );
  }

  return null;
}
