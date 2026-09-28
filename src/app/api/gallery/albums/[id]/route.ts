import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";
import { requireAdmin } from "@/lib/auth/require-admin";

function generateSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// GET /api/gallery/albums/[id]
export async function GET(
  _request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await context.params;

    const album = await prisma.galleryAlbum.findUnique({
      where: {
        id,
      },
      include: {
        space: true,
        coverImage: mediaProjection,
        images: {
          orderBy: {
            position: "asc",
          },

          include: {
            media: mediaProjection,
          },
        },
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

    return NextResponse.json(
      {
        album,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération de l'album :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer l'album",
      },
      { status: 500 }
    );
  }
}

// PATCH /api/gallery/albums/[id]
export async function PATCH(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { id } = await context.params;

    const existingAlbum =
      await prisma.galleryAlbum.findUnique({
        where: {
          id,
        },
      });

    if (!existingAlbum) {
      return NextResponse.json(
        {
          message: "Album introuvable",
        },
        { status: 404 }
      );
    }

    const body = await request.json();

    const data: {
      title?: string;
      slug?: string;
      description?: string | null;
      coverImageId?: string | null;
      position?: number;
      isActive?: boolean;
      spaceId?: string;
    } = {};

    if (body.title !== undefined) {
      if (
        typeof body.title !== "string" ||
        !body.title.trim()
      ) {
        return NextResponse.json(
          {
            message: "Le titre est invalide",
          },
          { status: 400 }
        );
      }

      data.title = body.title.trim();
    }

    if (body.description !== undefined) {
      if (
        body.description !== null &&
        typeof body.description !== "string"
      ) {
        return NextResponse.json(
          {
            message: "La description est invalide",
          },
          { status: 400 }
        );
      }

      data.description =
        body.description === null
          ? null
          : body.description.trim();
    }

    if (body.mediaId !== undefined) {
      if (
        body.mediaId !== null &&
        typeof body.mediaId !== "string"
      ) {
        return NextResponse.json(
          {
            message: "mediaId est invalide",
          },
          { status: 400 }
        );
      }

      data.coverImageId = await resolveMediaId(body.mediaId);
    }

    if (body.position !== undefined) {
      const position = Number(body.position);

      if (!Number.isInteger(position) || position < 0) {
        return NextResponse.json(
          {
            message:
              "position doit être un entier positif ou nul",
          },
          { status: 400 }
        );
      }

      data.position = position;
    }

    if (body.isActive !== undefined) {
      data.isActive = Boolean(body.isActive);
    }

    if (body.spaceId !== undefined) {
      if (
        typeof body.spaceId !== "string" ||
        !body.spaceId.trim()
      ) {
        return NextResponse.json(
          {
            message: "spaceId est invalide",
          },
          { status: 400 }
        );
      }

      const space = await prisma.space.findUnique({
        where: {
          id: body.spaceId,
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

      data.spaceId = body.spaceId;
    }

    const finalSpaceId =
      data.spaceId ?? existingAlbum.spaceId;

    if (data.title !== undefined) {
      const slugBase = generateSlug(data.title);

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
        await prisma.galleryAlbum.findFirst({
          where: {
            spaceId: finalSpaceId,
            slug,
            NOT: {
              id,
            },
          },
        })
      ) {
        slug = `${slugBase}-${counter}`;
        counter++;
      }

      data.slug = slug;
    }

    if (data.spaceId !== undefined) {
      const existingSlugConflict =
        await prisma.galleryAlbum.findUnique({
          where: {
            spaceId_slug: {
              spaceId: data.spaceId,
              slug:
                data.slug ??
                existingAlbum.slug,
            },
          },
        });

      if (
        existingSlugConflict &&
        existingSlugConflict.id !== id
      ) {
        return NextResponse.json(
          {
            message:
              "Un album avec ce slug existe déjà dans cet espace",
          },
          { status: 409 }
        );
      }
    }

    const album = await prisma.galleryAlbum.update({
      where: {
        id,
      },
      data,
      include: {
        space: true,
        coverImage: mediaProjection,
        images: {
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
        message: "Album mis à jour",
        album,
      },
      { status: 200 }
    );
  } catch (error) {
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

    console.error(
      "Erreur lors de la modification de l'album :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de modifier l'album",
      },
      { status: 500 }
    );
  }
}

// DELETE /api/gallery/albums/[id]
export async function DELETE(
  _request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { id } = await context.params;

    const album = await prisma.galleryAlbum.findUnique({
      where: {
        id,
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

    await prisma.galleryAlbum.delete({
      where: {
        id,
      },
    });

    return NextResponse.json(
      {
        message: "Album supprimé",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la suppression de l'album :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de supprimer l'album",
      },
      { status: 500 }
    );
  }
}
