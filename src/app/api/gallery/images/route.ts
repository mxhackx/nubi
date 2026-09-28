import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";
import { requireAdmin } from "@/lib/auth/require-admin";

// GET /api/gallery/images
// GET /api/gallery/images?albumId=xxx
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const albumId = searchParams.get("albumId");

    const images = await prisma.galleryImage.findMany({
      where: {
        ...(albumId && {
          albumId,
        }),
        isActive: true,
      },

      orderBy: {
        position: "asc",
      },

      include: {
        media: mediaProjection,

        album: {
          include: {
            space: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        images,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des images :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer les images",
      },
      { status: 500 }
    );
  }
}

// POST /api/gallery/images
export async function POST(request: Request) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const body = await request.json();

    const alt =
      typeof body.alt === "string"
        ? body.alt.trim()
        : null;

    const caption =
      typeof body.caption === "string"
        ? body.caption.trim()
        : null;

    const albumId =
      typeof body.albumId === "string"
        ? body.albumId.trim()
        : "";

    const position =
      body.position !== undefined
        ? Number(body.position)
        : 0;

    const isActive =
      body.isActive !== undefined
        ? Boolean(body.isActive)
        : true;

    if (!body.mediaId || !albumId) {
      return NextResponse.json(
        {
          message: "mediaId et albumId sont obligatoires",
        },
        { status: 400 }
      );
    }

    if (!Number.isInteger(position) || position < 0) {
      return NextResponse.json(
        {
          message:
            "position doit être un entier positif ou nul",
        },
        { status: 400 }
      );
    }

    const album = await prisma.galleryAlbum.findUnique({
      where: {
        id: albumId,
      },
    });

    if (!album) {
      return NextResponse.json(
        {
          message: "Album introuvable",
        },
        { status: 404 }
      );
    }

    const galleryImage =
      await prisma.galleryImage.create({
        data: {
          mediaId: await resolveMediaId(body.mediaId),
          alt,
          caption,
          position,
          isActive,
          albumId,
        },

        include: {
          media: mediaProjection,

          album: {
            include: {
              space: true,
            },
          },
        },
      });

    return NextResponse.json(
      {
        message: "Image ajoutée avec succès",
        image: galleryImage,
      },
      { status: 201 }
    );
  } catch (error) {
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

    console.error(
      "Erreur lors de l'ajout de l'image :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible d'ajouter l'image",
      },
      { status: 500 }
    );
  }
}
