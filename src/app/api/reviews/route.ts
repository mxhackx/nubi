import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";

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
//
// LOI DU 2026-10-18 : l'URL nue sert les avis publiés, rien d'autre.
//
// Le filtre `status` n'était appliqué QUE si le paramètre était présent :
// `/api/reviews` sans rien d'autre renvoyait donc les `PENDING` dès qu'un
// visiteur en déposait un — un avis non modéré, avec son texte et son image,
// accessible par une URL publique. Depuis, l'absence de paramètre vaut
// « PUBLISHED » et un autre statut est une demande d'admin : elle est payée
// par une session valide, sinon la route répond 401.
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const statusParam = searchParams.get("status");
    const spaceParam = searchParams.get("space");

    let status: ReviewStatus = "PUBLISHED";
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

      if (normalizedStatus !== "PUBLISHED") {
        const { admin, response } = await requireAdmin();

        if (!admin) {
          return response;
        }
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
        /* Le filtre ne se négocie plus : il est toujours là, et son défaut
           est le seul statut qu'un visiteur a le droit de lire. */
        status,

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
    /* Un avis passe par la modération, mais il écrit quand même dans la base
       et son image dans le stockage. La porte est publique : elle est donc
       comptée, à trois dépôts par quart d'heure et par adresse. */
    const limited = rateLimit(`review:${clientIp(request)}`, {
      limit: 3,
      windowMs: 15 * 60 * 1000,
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