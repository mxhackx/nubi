import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { mediaProjection } from "@/lib/media/reference";

const SPACE_TYPES = [
  "TERRASSE",
  "RESTAURANT",
  "BOITE",
] as const;

type SpaceType = (typeof SPACE_TYPES)[number];

function isSpaceType(value: string): value is SpaceType {
  return SPACE_TYPES.includes(value as SpaceType);
}

// GET /api/menu
// GET /api/menu?space=restaurant
// GET /api/menu?space=terrasse
// GET /api/menu?space=boite
// GET /api/menu?space=restaurant&available=true
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const spaceParam = searchParams.get("space");
    const availableParam = searchParams.get("available");

    // --------------------------------------------------------
    // VALIDATION DE L'ESPACE
    // --------------------------------------------------------

    let spaceType: SpaceType | undefined;

    if (spaceParam) {
      const normalizedSpace = spaceParam.toUpperCase();

      if (!isSpaceType(normalizedSpace)) {
        return NextResponse.json(
          {
            message: "L'espace indiqué est invalide",
            allowedSpaces: SPACE_TYPES,
          },
          { status: 400 }
        );
      }

      spaceType = normalizedSpace;
    }

    // --------------------------------------------------------
    // VALIDATION AVAILABLE
    // --------------------------------------------------------

    let onlyAvailable: boolean | undefined;

    if (availableParam !== null) {
      if (
        availableParam !== "true" &&
        availableParam !== "false"
      ) {
        return NextResponse.json(
          {
            message:
              "Le paramètre available doit être true ou false",
          },
          { status: 400 }
        );
      }

      onlyAvailable = availableParam === "true";
    }

    // --------------------------------------------------------
    // RÉCUPÉRATION DU MENU
    // --------------------------------------------------------

    const sections = await prisma.menuSection.findMany({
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
        image: mediaProjection,

        items: {
          where:
            onlyAvailable === true
              ? {
                  isAvailable: true,
                }
              : undefined,

          orderBy: {
            position: "asc",
          },

          include: {
            image: mediaProjection,
          },
        },
      },
    });

    // --------------------------------------------------------
    // RÉPONSE
    // --------------------------------------------------------

    return NextResponse.json(
      {
        menu: sections,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération du menu :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer le menu",
      },
      { status: 500 }
    );
  }
}