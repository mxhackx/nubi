import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";
import { requireAdmin } from "@/lib/auth/require-admin";

function createSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseNonNegativeInteger(value: unknown): number | null {
  const number = Number(value);

  if (!Number.isInteger(number) || number < 0) {
    return null;
  }

  return number;
}

async function generateUniqueSlug(
  title: string,
  spaceId: string,
  currentId: string
): Promise<string> {
  const baseSlug = createSlug(title);

  if (!baseSlug) {
    throw new Error("Impossible de générer un slug");
  }

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.menuSection.findFirst({
      where: {
        spaceId,
        slug,
        NOT: {
          id: currentId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!existing) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

// GET /api/menu/sections/:id
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const section = await prisma.menuSection.findUnique({
      where: {
        id,
      },

      include: {
        space: true,
        image: mediaProjection,

        items: {
          orderBy: {
            position: "asc",
          },

          include: {
            image: mediaProjection,
          },
        },
      },
    });

    if (!section) {
      return NextResponse.json(
        {
          message: "Section introuvable",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        section,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération de la section :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer la section",
      },
      { status: 500 }
    );
  }
}

// PATCH /api/menu/sections/:id
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.menuSection.findUnique({
      where: {
        id,
      },
    });

    if (!existing) {
      return NextResponse.json(
        {
          message: "Section introuvable",
        },
        { status: 404 }
      );
    }

    const {
      title,
      subtitle,
      number,
      intro,
      mediaId,
      position,
      isActive,
      spaceId,
    } = body;

    // --------------------------------------------------------
    // VALIDATION TITLE
    // --------------------------------------------------------

    if (
      title !== undefined &&
      (
        typeof title !== "string" ||
        !title.trim()
      )
    ) {
      return NextResponse.json(
        {
          message: "Le titre est invalide",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // SPACE
    // --------------------------------------------------------

    let finalSpaceId = existing.spaceId;

    if (spaceId !== undefined) {
      if (
        typeof spaceId !== "string" ||
        !spaceId.trim()
      ) {
        return NextResponse.json(
          {
            message: "L'espace est invalide",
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
            message: "L'espace indiqué n'existe pas",
          },
          { status: 404 }
        );
      }

      finalSpaceId = spaceId;
    }

    // --------------------------------------------------------
    // POSITION
    // --------------------------------------------------------

    let finalPosition: number | undefined;

    if (position !== undefined) {
      const parsedPosition =
        parseNonNegativeInteger(position);

      if (parsedPosition === null) {
        return NextResponse.json(
          {
            message:
              "La position doit être un entier positif ou nul",
          },
          { status: 400 }
        );
      }

      finalPosition = parsedPosition;
    }

    // --------------------------------------------------------
    // ACTIVE
    // --------------------------------------------------------

    if (
      isActive !== undefined &&
      typeof isActive !== "boolean"
    ) {
      return NextResponse.json(
        {
          message: "isActive doit être un booléen",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // SLUG
    // --------------------------------------------------------

    let finalSlug: string | undefined;

    if (
      title !== undefined ||
      spaceId !== undefined
    ) {
      finalSlug = await generateUniqueSlug(
        title !== undefined
          ? title
          : existing.title,
        finalSpaceId,
        id
      );
    }

    // --------------------------------------------------------
    // UPDATE
    // --------------------------------------------------------

    const section = await prisma.menuSection.update({
      where: {
        id,
      },

      data: {
        ...(title !== undefined && {
          title: title.trim(),
        }),

        ...(finalSlug !== undefined && {
          slug: finalSlug,
        }),

        ...(subtitle !== undefined && {
          subtitle:
            typeof subtitle === "string" &&
            subtitle.trim()
              ? subtitle.trim()
              : null,
        }),

        ...(number !== undefined && {
          number:
            typeof number === "string" &&
            number.trim()
              ? number.trim()
              : null,
        }),

        ...(intro !== undefined && {
          intro:
            typeof intro === "string" && intro.trim()
              ? intro.trim()
              : null,
        }),

        ...(mediaId !== undefined && {
          imageId: await resolveMediaId(mediaId),
        }),

        ...(finalPosition !== undefined && {
          position: finalPosition,
        }),

        ...(isActive !== undefined && {
          isActive,
        }),

        ...(spaceId !== undefined && {
          spaceId: finalSpaceId,
        }),
      },

      include: {
        space: true,
        image: mediaProjection,

        items: {
          orderBy: {
            position: "asc",
          },

          include: {
            image: mediaProjection,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Section modifiée avec succès",
        section,
      },
      { status: 200 }
    );
  } catch (error) {
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

    console.error(
      "Erreur lors de la modification de la section :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de modifier la section",
      },
      { status: 500 }
    );
  }
}

// DELETE /api/menu/sections/:id
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { id } = await params;

    const existing = await prisma.menuSection.findUnique({
      where: {
        id,
      },

      include: {
        _count: {
          select: {
            items: true,
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        {
          message: "Section introuvable",
        },
        { status: 404 }
      );
    }

    // Les MenuItem sont en onDelete: Cascade.
    // Supprimer la section supprimera donc ses items.

    await prisma.menuSection.delete({
      where: {
        id,
      },
    });

    return NextResponse.json(
      {
        message: "Section supprimée avec succès",
        deletedItems: existing._count.items,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la suppression de la section :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de supprimer la section",
      },
      { status: 500 }
    );
  }
}