import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const REVIEW_STATUSES = [
  "PENDING",
  "PUBLISHED",
  "HIDDEN",
] as const;

const SPACE_TYPES = [
  "TERRASSE",
  "RESTAURANT",
  "BOITE",
] as const;

type ReviewStatus = (typeof REVIEW_STATUSES)[number];
type SpaceType = (typeof SPACE_TYPES)[number];

function isReviewStatus(value: string): value is ReviewStatus {
  return REVIEW_STATUSES.includes(value as ReviewStatus);
}

function isSpaceType(value: string): value is SpaceType {
  return SPACE_TYPES.includes(value as SpaceType);
}

// GET /api/reviews
// GET /api/reviews?status=PUBLISHED
// GET /api/reviews?space=restaurant
// GET /api/reviews?status=PUBLISHED&space=restaurant
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const statusParam = searchParams.get("status");
    const spaceParam = searchParams.get("space");

    let status: ReviewStatus | undefined;
    let spaceType: SpaceType | undefined;

    // --------------------------------------------------------
    // STATUS
    // --------------------------------------------------------

    if (statusParam) {
      const normalizedStatus = statusParam.toUpperCase();

      if (!isReviewStatus(normalizedStatus)) {
        return NextResponse.json(
          {
            message: "Statut invalide",
            allowedStatuses: REVIEW_STATUSES,
          },
          { status: 400 }
        );
      }

      status = normalizedStatus;
    }

    // --------------------------------------------------------
    // SPACE
    // --------------------------------------------------------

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

    // --------------------------------------------------------
    // REVIEWS
    // --------------------------------------------------------

    const reviews = await prisma.review.findMany({
      where: {
        ...(status && {
          status,
        }),

        ...(spaceType && {
          space: {
            type: spaceType,
            isActive: true,
          },
        }),
      },

      orderBy: [
        {
          publishedAt: "desc",
        },
        {
          createdAt: "desc",
        },
      ],

      include: {
        space: true,
      },
    });

    return NextResponse.json(
      {
        reviews,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des avis :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer les avis",
      },
      { status: 500 }
    );
  }
}

// POST /api/reviews
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const rating = Number(body.rating);

    const title =
      typeof body.title === "string"
        ? body.title.trim()
        : null;

    const content =
      typeof body.content === "string"
        ? body.content.trim()
        : "";

    const image =
      typeof body.image === "string"
        ? body.image.trim()
        : null;

    const spaceId =
      typeof body.spaceId === "string"
        ? body.spaceId.trim()
        : null;

    const statusValue =
      typeof body.status === "string"
        ? body.status.toUpperCase()
        : "PENDING";

    // --------------------------------------------------------
    // VALIDATION
    // --------------------------------------------------------

    if (!name || !content) {
      return NextResponse.json(
        {
          message:
            "name et content sont obligatoires",
        },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return NextResponse.json(
        {
          message:
            "rating doit être un entier compris entre 1 et 5",
        },
        { status: 400 }
      );
    }

    if (!isReviewStatus(statusValue)) {
      return NextResponse.json(
        {
          message: "Statut invalide",
          allowedStatuses: REVIEW_STATUSES,
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // SPACE
    // --------------------------------------------------------

    if (spaceId) {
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
    }

    // --------------------------------------------------------
    // PUBLISHED AT
    // --------------------------------------------------------

    const publishedAt =
      statusValue === "PUBLISHED"
        ? new Date()
        : null;

    // --------------------------------------------------------
    // CREATE
    // --------------------------------------------------------

    const review = await prisma.review.create({
      data: {
        name,
        rating,
        title,
        content,
        image,
        spaceId,
        status: statusValue,
        publishedAt,
      },

      include: {
        space: true,
      },
    });

    return NextResponse.json(
      {
        message: "Avis créé avec succès",
        review,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la création de l'avis :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de créer l'avis",
      },
      { status: 500 }
    );
  }
}