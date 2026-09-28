import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";
import { requireAdmin } from "@/lib/auth/require-admin";

const SPACE_TYPES = [
  "TERRASSE",
  "RESTAURANT",
  "BOITE",
] as const;

type SpaceType = (typeof SPACE_TYPES)[number];

function isSpaceType(value: string): value is SpaceType {
  return SPACE_TYPES.includes(value as SpaceType);
}

// GET /api/gallery/albums
// GET /api/gallery/albums?space=restaurant
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const spaceParam = searchParams.get("space");

    let spaceType: SpaceType | undefined;

    if (spaceParam) {
      const normalizedSpace = spaceParam.toUpperCase();

      if (!isSpaceType(normalizedSpace)) {
        return NextResponse.json(
          {
            message: "Espace invalide",
            allowedSpaces: SPACE_TYPES,
          },
          { status: 400 }
        );
      }

      spaceType = normalizedSpace;
    }

    const albums = await prisma.galleryAlbum.findMany({
      where: {
        isActive: true,

        ...(spaceType && {
          space: {
            type: spaceType,
            isActive: true,
          },
        }),
      },

      orderBy: {
        position: "asc",
      },

      include: {
        space: true,
        coverImage: mediaProjection,

        images: {
          where: {
            isActive: true,
          },
          orderBy: {
            position: "asc",
          },

          include: {
            media: mediaProjection,
          },
        },
      },
    });

    return NextResponse.json(
      {
        albums,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des albums :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer les albums",
      },
      { status: 500 }
    );
  }
}

// POST /api/gallery/albums
export async function POST(request: Request) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const body = await request.json();

    const title =
      typeof body.title === "string"
        ? body.title.trim()
        : "";

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : null;

    const spaceId =
      typeof body.spaceId === "string"
        ? body.spaceId.trim()
        : "";

    const position =
      body.position !== undefined
        ? Number(body.position)
        : 0;

    const isActive =
      body.isActive !== undefined
        ? Boolean(body.isActive)
        : true;

    if (!title || !spaceId) {
      return NextResponse.json(
        {
          message: "title et spaceId sont obligatoires",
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

    const space = await prisma.space.findUnique({
      where: {
        id: spaceId,
      },
    });

    if (!space) {
      return NextResponse.json(
        {
          message: "Espace introuvable",
        },
        { status: 404 }
      );
    }

    const slugBase = title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slugBase) {
      return NextResponse.json(
        {
          message: "Impossible de générer un slug",
        },
        { status: 400 }
      );
    }

    let slug = slugBase;
    let counter = 1;

    while (
      await prisma.galleryAlbum.findUnique({
        where: {
          spaceId_slug: {
            spaceId,
            slug,
          },
        },
      })
    ) {
      slug = `${slugBase}-${counter}`;
      counter++;
    }

    const album = await prisma.galleryAlbum.create({
      data: {
        title,
        slug,
        description,
        coverImageId: await resolveMediaId(body.mediaId),
        position,
        isActive,
        spaceId,
      },
      include: {
        space: true,
        coverImage: mediaProjection,
        images: {
          include: {
            media: mediaProjection,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Album créé avec succès",
        album,
      },
      { status: 201 }
    );
  } catch (error) {
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

    console.error(
      "Erreur lors de la création de l'album :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de créer l'album",
      },
      { status: 500 }
    );
  }
}
