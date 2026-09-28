import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  parseIngredients,
  parseOptionalPrice,
  parseOptionalText,
} from "@/lib/menu/input";

function createSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parsePosition(value: unknown): number | null {
  const position = Number(value);

  if (!Number.isInteger(position) || position < 0) {
    return null;
  }

  return position;
}

async function generateUniqueSlug(
  name: string,
  sectionId: string
): Promise<string> {
  const baseSlug = createSlug(name);

  if (!baseSlug) {
    throw new Error("Impossible de générer un slug");
  }

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.menuItem.findUnique({
      where: {
        sectionId_slug: {
          sectionId,
          slug,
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

// GET /api/menu/items
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const sectionId = searchParams.get("sectionId");

    const items = await prisma.menuItem.findMany({
      where: sectionId
        ? {
            sectionId,
          }
        : undefined,

      orderBy: [
        {
          section: {
            position: "asc",
          },
        },
        {
          position: "asc",
        },
      ],

      include: {
        image: mediaProjection,

        section: {
          include: {
            space: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        items,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des plats :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer les plats",
      },
      { status: 500 }
    );
  }
}

// POST /api/menu/items
export async function POST(request: Request) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const body = await request.json();

    const {
      name,
      description,
      details,
      ingredients,
      preparation,
      note,
      family,
      price,
      currency,
      mediaId,
      sectionId,
      isAvailable,
      position,
    } = body;

    // --------------------------------------------------------
    // VALIDATION
    // --------------------------------------------------------

    if (
      typeof name !== "string" ||
      !name.trim()
    ) {
      return NextResponse.json(
        {
          message: "Le nom du plat est obligatoire",
        },
        { status: 400 }
      );
    }

    if (
      typeof description !== "string" ||
      !description.trim()
    ) {
      return NextResponse.json(
        {
          message: "La description du plat est obligatoire",
        },
        { status: 400 }
      );
    }

    if (
      typeof sectionId !== "string" ||
      !sectionId.trim()
    ) {
      return NextResponse.json(
        {
          message: "La section est obligatoire",
        },
        { status: 400 }
      );
    }

    const parsedPrice = parseOptionalPrice(price);

    if (!parsedPrice.ok) {
      return NextResponse.json(
        {
          message: parsedPrice.message,
        },
        { status: 400 }
      );
    }

    const parsedDetails = parseOptionalText(
      details,
      "Les détails du plat"
    );

    if (!parsedDetails.ok) {
      return NextResponse.json(
        {
          message: parsedDetails.message,
        },
        { status: 400 }
      );
    }

    const parsedIngredients = parseIngredients(ingredients);

    if (!parsedIngredients.ok) {
      return NextResponse.json(
        {
          message: parsedIngredients.message,
        },
        { status: 400 }
      );
    }

    const parsedPreparation = parseOptionalText(
      preparation,
      "La préparation"
    );

    if (!parsedPreparation.ok) {
      return NextResponse.json(
        {
          message: parsedPreparation.message,
        },
        { status: 400 }
      );
    }

    const parsedNote = parseOptionalText(note, "La note", 500);

    if (!parsedNote.ok) {
      return NextResponse.json(
        {
          message: parsedNote.message,
        },
        { status: 400 }
      );
    }

    const parsedFamily = parseOptionalText(family, "La famille", 120);

    if (!parsedFamily.ok) {
      return NextResponse.json(
        {
          message: parsedFamily.message,
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // SECTION
    // --------------------------------------------------------

    const section = await prisma.menuSection.findUnique({
      where: {
        id: sectionId,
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

    // --------------------------------------------------------
    // AVAILABILITY
    // --------------------------------------------------------

    if (
      isAvailable !== undefined &&
      typeof isAvailable !== "boolean"
    ) {
      return NextResponse.json(
        {
          message:
            "isAvailable doit être un booléen",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // POSITION
    // --------------------------------------------------------

    let finalPosition = 0;

    if (position !== undefined) {
      const parsedPosition =
        parsePosition(position);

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
    // SLUG
    // --------------------------------------------------------

    const slug = await generateUniqueSlug(
      name,
      sectionId
    );

    // --------------------------------------------------------
    // CREATE
    // --------------------------------------------------------

    const item = await prisma.menuItem.create({
      data: {
        name: name.trim(),
        slug,

        description: description.trim(),

        details: parsedDetails.value,

        ingredients: parsedIngredients.value,

        preparation: parsedPreparation.value,

        note: parsedNote.value,

        family: parsedFamily.value,

        price: parsedPrice.value,

        currency:
          typeof currency === "string" &&
          currency.trim()
            ? currency.trim().toUpperCase()
            : "XOF",

        imageId: await resolveMediaId(mediaId),

        sectionId,

        isAvailable:
          isAvailable !== undefined
            ? isAvailable
            : true,

        position: finalPosition,
      },

      include: {
        image: mediaProjection,

        section: {
          include: {
            space: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Plat créé avec succès",
        item,
      },
      { status: 201 }
    );
  } catch (error) {
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

    console.error(
      "Erreur lors de la création du plat :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de créer le plat",
      },
      { status: 500 }
    );
  }
}