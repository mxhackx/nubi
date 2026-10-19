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

function cleanString(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const trimmed = value.trim();

  return trimmed || null;
}

function parseCapacity(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const capacity = Number(value);

  if (!Number.isInteger(capacity) || capacity < 0) {
    return null;
  }

  return capacity;
}

function parsePosition(value: unknown): number {
  if (value === null || value === undefined || value === "") {
    return 0;
  }

  const position = Number(value);

  if (!Number.isInteger(position) || position < 0) {
    return 0;
  }

  return position;
}

// ============================================================
// GET /api/spaces
// ============================================================

export async function GET() {
  try {
    const spaces = await prisma.space.findMany({
      orderBy: {
        position: "asc",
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
        spaces,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des espaces :",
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
// POST /api/spaces
// ============================================================

export async function POST(req: Request) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const body = await req.json();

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
    // Validation
    // --------------------------------------------------------

    if (typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        {
          message: "Le nom de l'espace est obligatoire",
        },
        { status: 400 }
      );
    }

    if (typeof slug !== "string" || !slug.trim()) {
      return NextResponse.json(
        {
          message: "Le slug est obligatoire",
        },
        { status: 400 }
      );
    }

    const normalizedSlug = slug
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");

    if (!isSpaceType(type)) {
      return NextResponse.json(
        {
          message: "Le type d'espace est incorrect",
          allowedTypes: SPACE_TYPES,
        },
        { status: 400 }
      );
    }

    const parsedCapacity = parseCapacity(capacity);

    if (
      capacity !== undefined &&
      capacity !== null &&
      capacity !== "" &&
      parsedCapacity === null
    ) {
      return NextResponse.json(
        {
          message: "La capacité doit être un entier positif",
        },
        { status: 400 }
      );
    }

    const parsedDeposit = parseDeposit(depositAmount);

    if (
      depositAmount !== undefined &&
      depositAmount !== null &&
      depositAmount !== "" &&
      parsedDeposit === null
    ) {
      return NextResponse.json(
        {
          message: DEPOSIT_MESSAGE,
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // Vérification slug
    // --------------------------------------------------------

    const existingSlug = await prisma.space.findUnique({
      where: {
        slug: normalizedSlug,
      },
    });

    if (existingSlug) {
      return NextResponse.json(
        {
          message: "Un espace avec ce slug existe déjà",
        },
        { status: 409 }
      );
    }

    // --------------------------------------------------------
    // Vérification type
    // --------------------------------------------------------

    const existingType = await prisma.space.findUnique({
      where: {
        type,
      },
    });

    if (existingType) {
      return NextResponse.json(
        {
          message: `Un espace de type ${type} existe déjà`,
        },
        { status: 409 }
      );
    }

    // --------------------------------------------------------
    // Création
    // --------------------------------------------------------

    const space = await prisma.space.create({
      data: {
        name: name.trim(),
        slug: normalizedSlug,
        type,

        description: cleanString(description),
        shortDescription: cleanString(shortDescription),

        imageId: await resolveMediaId(mediaId),
        location: cleanString(location),

        capacity: parsedCapacity,
        position: parsePosition(position),

        /* Rien de saisi, c'est le défaut de la base qui parle (10 000). */
        ...(parsedDeposit !== null && {
          depositAmount: parsedDeposit,
        }),

        isActive:
          typeof isActive === "boolean"
            ? isActive
            : true,
      },

      include: {
        image: mediaProjection,
      },
    });

    return NextResponse.json(
      {
        message: "Espace créé avec succès",
        space,
      },
      { status: 201 }
    );
  } catch (error) {
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

    console.error(
      "Erreur lors de la création de l'espace :",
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
