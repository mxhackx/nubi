import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";
import { requireAdmin } from "@/lib/auth/require-admin";

// GET /api/gallery/images/[id]
export async function GET(
  _request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await context.params;

    const image = await prisma.galleryImage.findUnique({
      where: {
        id,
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

    if (!image) {
      return NextResponse.json(
        {
          message: "Image introuvable",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        image,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération de l'image :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer l'image",
      },
      { status: 500 }
    );
  }
}

// PATCH /api/gallery/images/[id]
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

    const existingImage =
      await prisma.galleryImage.findUnique({
        where: {
          id,
        },
      });

    if (!existingImage) {
      return NextResponse.json(
        {
          message: "Image introuvable",
        },
        { status: 404 }
      );
    }

    const body = await request.json();

    const data: {
      mediaId?: string | null;
      alt?: string | null;
      caption?: string | null;
      position?: number;
      isActive?: boolean;
      albumId?: string;
    } = {};

    if (body.mediaId !== undefined) {
      if (
        body.mediaId !== null &&
        (typeof body.mediaId !== "string" ||
          !body.mediaId.trim())
      ) {
        return NextResponse.json(
          {
            message: "mediaId est invalide",
          },
          { status: 400 }
        );
      }

      data.mediaId = await resolveMediaId(body.mediaId);
    }

    if (body.alt !== undefined) {
      if (
        body.alt !== null &&
        typeof body.alt !== "string"
      ) {
        return NextResponse.json(
          {
            message: "alt est invalide",
          },
          { status: 400 }
        );
      }

      data.alt =
        body.alt === null
          ? null
          : body.alt.trim();
    }

    if (body.caption !== undefined) {
      if (
        body.caption !== null &&
        typeof body.caption !== "string"
      ) {
        return NextResponse.json(
          {
            message: "caption est invalide",
          },
          { status: 400 }
        );
      }

      data.caption =
        body.caption === null
          ? null
          : body.caption.trim();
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

    if (body.albumId !== undefined) {
      if (
        typeof body.albumId !== "string" ||
        !body.albumId.trim()
      ) {
        return NextResponse.json(
          {
            message: "albumId est invalide",
          },
          { status: 400 }
        );
      }

      const album = await prisma.galleryAlbum.findUnique({
        where: {
          id: body.albumId,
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

      data.albumId = body.albumId;
    }

    const image = await prisma.galleryImage.update({
      where: {
        id,
      },
      data,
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
        message: "Image mise à jour",
        image,
      },
      { status: 200 }
    );
  } catch (error) {
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

    console.error(
      "Erreur lors de la modification de l'image :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de modifier l'image",
      },
      { status: 500 }
    );
  }
}

// DELETE /api/gallery/images/[id]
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

    const image = await prisma.galleryImage.findUnique({
      where: {
        id,
      },
    });

    if (!image) {
      return NextResponse.json(
        {
          message: "Image introuvable",
        },
        { status: 404 }
      );
    }

    await prisma.galleryImage.delete({
      where: {
        id,
      },
    });

    return NextResponse.json(
      {
        message: "Image supprimée",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la suppression de l'image :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de supprimer l'image",
      },
      { status: 500 }
    );
  }
}
