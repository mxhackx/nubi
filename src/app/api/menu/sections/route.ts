import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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
  spaceId: string
): Promise<string> {
  const baseSlug = createSlug(title);

  if (!baseSlug) {
    throw new Error("Impossible de générer un slug");
  }

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.menuSection.findUnique({
      where: {
        spaceId_slug: {
          spaceId,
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

// GET /api/menu/sections
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const spaceId = searchParams.get("spaceId");

    const sections = await prisma.menuSection.findMany({
      where: spaceId
        ? {
            spaceId,
          }
        : undefined,

      orderBy: {
        position: "asc",
      },

      include: {
        space: true,

        items: {
          orderBy: {
            position: "asc",
          },
        },
      },
    });

    return NextResponse.json(
      {
        sections,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des sections :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer les sections",
      },
      { status: 500 }
    );
  }
}

// POST /api/menu/sections
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      title,
      subtitle,
      number,
      image,
      position,
      isActive,
      spaceId,
    } = body;

    // --------------------------------------------------------
    // VALIDATION
    // --------------------------------------------------------

    if (
      typeof title !== "string" ||
      !title.trim()
    ) {
      return NextResponse.json(
        {
          message: "Le titre est obligatoire",
        },
        { status: 400 }
      );
    }

    if (
      typeof spaceId !== "string" ||
      !spaceId.trim()
    ) {
      return NextResponse.json(
        {
          message: "L'espace est obligatoire",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // SPACE
    // --------------------------------------------------------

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

    // --------------------------------------------------------
    // POSITION
    // --------------------------------------------------------

    let finalPosition = 0;

    if (position !== undefined) {
      const parsedPosition = parseNonNegativeInteger(position);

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

    const slug = await generateUniqueSlug(
      title,
      spaceId
    );

    // --------------------------------------------------------
    // CREATE
    // --------------------------------------------------------

    const section = await prisma.menuSection.create({
      data: {
        title: title.trim(),
        slug,

        subtitle:
          typeof subtitle === "string" &&
          subtitle.trim()
            ? subtitle.trim()
            : null,

        number:
          typeof number === "string" &&
          number.trim()
            ? number.trim()
            : null,

        image:
          typeof image === "string" &&
          image.trim()
            ? image.trim()
            : null,

        position: finalPosition,

        isActive:
          isActive !== undefined
            ? isActive
            : true,

        spaceId,
      },

      include: {
        space: true,

        items: {
          orderBy: {
            position: "asc",
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Section créée avec succès",
        section,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la création de la section :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de créer la section",
      },
      { status: 500 }
    );
  }
}