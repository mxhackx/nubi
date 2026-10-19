import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";
import { requireAdmin } from "@/lib/auth/require-admin";
import { DEPOSIT_MESSAGE, parseDeposit } from "@/lib/validation/deposit";

const SPACE_TYPES = ["TERRASSE", "RESTAURANT", "BOITE"] as const;

type SpaceType = (typeof SPACE_TYPES)[number];

function isSpaceType(value: unknown): value is SpaceType {
  return (
    typeof value === "string" &&
    SPACE_TYPES.includes(value as SpaceType)
  );
}

function normalizeSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function cleanOptionalString(value: unknown): string | null {
  if (value === null) return null;

  if (typeof value !== "string") {
    return null;
  }

  const valueTrimmed = value.trim();

  return valueTrimmed || null;
}

function parseNonNegativeInteger(
  value: unknown
): number | null {
  if (value === null || value === "") {
    return null;
  }

  const number = Number(value);

  if (!Number.isInteger(number) || number < 0) {
    return null;
  }

  return number;
}

// ============================================================
// GET /api/spaces/:id
// ============================================================

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const space = await prisma.space.findUnique({
      where: {
        id,
      },
      include: {
        image: mediaProjection,
        _count: {
          select: {
            reservations: true,
            menuSections: true,
            galleryAlbums: true,
            news: true,
            reviews: true,
          },
        },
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

    return NextResponse.json(
      {
        space,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération de l'espace :",
      error
    );

    return NextResponse.json(
      {
        message: "Une erreur interne s'est produite",
      },
      { status: 500 }
    );
  }
}

// ============================================================
// PATCH /api/spaces/:id
// ============================================================

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { id } = await params;

    const body = await req.json();

    const existingSpace = await prisma.space.findUnique({
      where: {
        id,
      },
    });

    if (!existingSpace) {
      return NextResponse.json(
        {
          message: "Espace introuvable",
        },
        { status: 404 }
      );
    }

    const {
      name,
      slug,
      type,
      description,
      shortDescription,
      mediaId,
      location,
      capacity,
      depositAmount,
      position,
      isActive,
    } = body;

    // --------------------------------------------------------
    // NAME
    // --------------------------------------------------------

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      return NextResponse.json(
        {
          message: "Le nom de l'espace est invalide",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // SLUG
    // --------------------------------------------------------

    let normalizedSlug: string | undefined;

    if (slug !== undefined) {
      if (typeof slug !== "string" || !slug.trim()) {
        return NextResponse.json(
          {
            message: "Le slug est invalide",
          },
          { status: 400 }
        );
      }

      normalizedSlug = normalizeSlug(slug);

      if (!normalizedSlug) {
        return NextResponse.json(
          {
            message: "Le slug est invalide",
          },
          { status: 400 }
        );
      }

      if (normalizedSlug !== existingSpace.slug) {
        const slugExists = await prisma.space.findUnique({
          where: {
            slug: normalizedSlug,
          },
        });

        if (slugExists) {
          return NextResponse.json(
            {
              message: "Un espace avec ce slug existe déjà",
            },
            { status: 409 }
          );
        }
      }
    }

    // --------------------------------------------------------
    // TYPE
    // --------------------------------------------------------

    if (type !== undefined && !isSpaceType(type)) {
      return NextResponse.json(
        {
          message: "Le type d'espace est invalide",
          allowedTypes: SPACE_TYPES,
        },
        { status: 400 }
      );
    }

    if (
      type !== undefined &&
      type !== existingSpace.type
    ) {
      const typeExists = await prisma.space.findUnique({
        where: {
          type,
        },
      });

      if (typeExists) {
        return NextResponse.json(
          {
            message: `Un espace de type ${type} existe déjà`,
          },
          { status: 409 }
        );
      }
    }

    // --------------------------------------------------------
    // CAPACITY
    // --------------------------------------------------------

    let parsedCapacity: number | null | undefined;

    if (capacity !== undefined) {
      parsedCapacity = parseNonNegativeInteger(capacity);

      if (
        capacity !== null &&
        capacity !== "" &&
        parsedCapacity === null
      ) {
        return NextResponse.json(
          {
            message:
              "La capacité doit être un entier positif ou nul",
          },
          { status: 400 }
        );
      }
    }

    // --------------------------------------------------------
    // ACOMPTE
    // --------------------------------------------------------
    //
    // Un montant ne se négocie pas avec le navigateur : s'il est fourni,
    // il doit être entier, positif et plafonné, sinon la requête est
    // refusée avant d'atteindre la base.

    let parsedDeposit: number | undefined;

    if (depositAmount !== undefined) {
      /* `parseDeposit` porte déjà le plafond : un seul endroit dit la règle. */
      const parsed = parseDeposit(depositAmount);

      if (parsed === null) {
        return NextResponse.json(
          {
            message: DEPOSIT_MESSAGE,
          },
          { status: 400 }
        );
      }

      parsedDeposit = parsed;
    }

    // --------------------------------------------------------
    // POSITION
    // --------------------------------------------------------

    let parsedPosition: number | undefined;

    if (position !== undefined) {
      const parsed = parseNonNegativeInteger(position);

      if (parsed === null) {
        return NextResponse.json(
          {
            message:
              "La position doit être un entier positif ou nul",
          },
          { status: 400 }
        );
      }

      parsedPosition = parsed;
    }

    // --------------------------------------------------------
    // IS ACTIVE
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
    // UPDATE
    // --------------------------------------------------------

    const space = await prisma.space.update({
      where: {
        id,
      },

      data: {
        ...(name !== undefined && {
          name: name.trim(),
        }),

        ...(normalizedSlug !== undefined && {
          slug: normalizedSlug,
        }),

        ...(type !== undefined && {
          type,
        }),

        ...(description !== undefined && {
          description: cleanOptionalString(description),
        }),

        ...(shortDescription !== undefined && {
          shortDescription:
            cleanOptionalString(shortDescription),
        }),

        ...(mediaId !== undefined && {
          imageId: await resolveMediaId(mediaId),
        }),

        ...(location !== undefined && {
          location: cleanOptionalString(location),
        }),

        ...(capacity !== undefined && {
          capacity: parsedCapacity ?? null,
        }),

        ...(parsedDeposit !== undefined && {
          depositAmount: parsedDeposit,
        }),

        ...(position !== undefined && {
          position: parsedPosition!,
        }),

        ...(isActive !== undefined && {
          isActive,
        }),
      },

      include: {
        image: mediaProjection,
        _count: {
          select: {
            reservations: true,
            menuSections: true,
            galleryAlbums: true,
            news: true,
            reviews: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Espace mis à jour avec succès",
        space,
      },
      { status: 200 }
    );
  } catch (error) {
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

    console.error(
      "Erreur lors de la mise à jour de l'espace :",
      error
    );

    return NextResponse.json(
      {
        message: "Une erreur interne s'est produite",
      },
      { status: 500 }
    );
  }
}

// ============================================================
// DELETE /api/spaces/:id
// ============================================================

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { id } = await params;

    const space = await prisma.space.findUnique({
      where: {
        id,
      },
      include: {
        image: mediaProjection,
        _count: {
          select: {
            reservations: true,
            menuSections: true,
            galleryAlbums: true,
            news: true,
            reviews: true,
          },
        },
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

    const hasRelatedData =
      space._count.reservations > 0 ||
      space._count.menuSections > 0 ||
      space._count.galleryAlbums > 0 ||
      space._count.news > 0 ||
      space._count.reviews > 0;

    if (hasRelatedData) {
      return NextResponse.json(
        {
          message:
            "Cet espace contient encore des données liées. Désactivez-le plutôt que de le supprimer.",
          counts: space._count,
        },
        { status: 409 }
      );
    }

    await prisma.space.delete({
      where: {
        id,
      },
    });

    return NextResponse.json(
      {
        message: "Espace supprimé avec succès",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la suppression de l'espace :",
      error
    );

    return NextResponse.json(
      {
        message: "Une erreur interne s'est produite",
      },
      { status: 500 }
    );
  }
}
