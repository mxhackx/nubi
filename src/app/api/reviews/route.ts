import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";
import { getAdminSession } from "@/lib/auth/admin-session";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";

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
    // STATUT VISIBLE
    //
    // Un visiteur ne doit jamais lire les avis en attente de
    // modération : hors session admin, la liste est forcée à
    // PUBLISHED, quel que soit le `status` demandé.
    // --------------------------------------------------------

    const isAdmin = (await getAdminSession()) !== null;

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

    if (!isAdmin) {
      status = "PUBLISHED";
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
        image: mediaProjection,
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
    const limited = rateLimit(`review:${clientIp(request)}`, {
      limit: 3,
      windowMs: 60 * 60 * 1000,
    });

    if (!limited.ok) {
      return tooManyRequests(limited.retryAfter);
    }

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

    const spaceId =
      typeof body.spaceId === "string"
        ? body.spaceId.trim()
        : null;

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
    // CREATE
    //
    // Un avis public est toujours en attente de modération.
    // --------------------------------------------------------

    const review = await prisma.review.create({
      data: {
        name,
        rating,
        title,
        content,
        imageId: await resolveMediaId(body.mediaId),
        spaceId,
        status: "PENDING",
        publishedAt: null,
      },

      include: {
        space: true,
        image: mediaProjection,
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
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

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