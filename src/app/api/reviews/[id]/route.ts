import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";
import { requireAdmin } from "@/lib/auth/require-admin";

const REVIEW_STATUSES = [
  "PENDING",
  "PUBLISHED",
  "HIDDEN",
] as const;

type ReviewStatus = (typeof REVIEW_STATUSES)[number];

function isReviewStatus(value: string): value is ReviewStatus {
  return REVIEW_STATUSES.includes(value as ReviewStatus);
}

// GET /api/reviews/[id]
export async function GET(
  _request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await context.params;

    const review = await prisma.review.findUnique({
      where: {
        id,
      },

      include: {
        space: true,
        image: mediaProjection,
      },
    });

    if (!review) {
      return NextResponse.json(
        {
          message: "Avis introuvable",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        review,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération de l'avis :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer l'avis",
      },
      { status: 500 }
    );
  }
}

// PATCH /api/reviews/[id]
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

    const existingReview =
      await prisma.review.findUnique({
        where: {
          id,
        },
      });

    if (!existingReview) {
      return NextResponse.json(
        {
          message: "Avis introuvable",
        },
        { status: 404 }
      );
    }

    const body = await request.json();

    const data: {
      name?: string;
      rating?: number;
      title?: string | null;
      content?: string;
      imageId?: string | null;
      spaceId?: string | null;
      status?: ReviewStatus;
      publishedAt?: Date | null;
    } = {};

    // --------------------------------------------------------
    // NAME
    // --------------------------------------------------------

    if (body.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        !body.name.trim()
      ) {
        return NextResponse.json(
          {
            message: "Le nom est invalide",
          },
          { status: 400 }
        );
      }

      data.name = body.name.trim();
    }

    // --------------------------------------------------------
    // RATING
    // --------------------------------------------------------

    if (body.rating !== undefined) {
      const rating = Number(body.rating);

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

      data.rating = rating;
    }

    // --------------------------------------------------------
    // TITLE
    // --------------------------------------------------------

    if (body.title !== undefined) {
      if (
        body.title !== null &&
        typeof body.title !== "string"
      ) {
        return NextResponse.json(
          {
            message: "Le titre est invalide",
          },
          { status: 400 }
        );
      }

      data.title =
        body.title === null
          ? null
          : body.title.trim();
    }

    // --------------------------------------------------------
    // CONTENT
    // --------------------------------------------------------

    if (body.content !== undefined) {
      if (
        typeof body.content !== "string" ||
        !body.content.trim()
      ) {
        return NextResponse.json(
          {
            message: "Le contenu est invalide",
          },
          { status: 400 }
        );
      }

      data.content = body.content.trim();
    }

    // --------------------------------------------------------
    // IMAGE
    // --------------------------------------------------------

    if (body.mediaId !== undefined) {
      if (
        body.mediaId !== null &&
        typeof body.mediaId !== "string"
      ) {
        return NextResponse.json(
          {
            message: "mediaId est invalide",
          },
          { status: 400 }
        );
      }

      data.imageId = await resolveMediaId(body.mediaId);
    }

    // --------------------------------------------------------
    // SPACE
    // --------------------------------------------------------

    if (body.spaceId !== undefined) {
      if (body.spaceId === null) {
        data.spaceId = null;
      } else {
        if (
          typeof body.spaceId !== "string" ||
          !body.spaceId.trim()
        ) {
          return NextResponse.json(
            {
              message: "spaceId est invalide",
            },
            { status: 400 }
          );
        }

        const space = await prisma.space.findUnique({
          where: {
            id: body.spaceId,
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

        data.spaceId = body.spaceId;
      }
    }

    // --------------------------------------------------------
    // STATUS
    // --------------------------------------------------------

    if (body.status !== undefined) {
      if (typeof body.status !== "string") {
        return NextResponse.json(
          {
            message: "Statut invalide",
          },
          { status: 400 }
        );
      }

      const status = body.status.toUpperCase();

      if (!isReviewStatus(status)) {
        return NextResponse.json(
          {
            message: "Statut invalide",
            allowedStatuses: REVIEW_STATUSES,
          },
          { status: 400 }
        );
      }

      data.status = status;

      // PENDING/HIDDEN -> PUBLISHED
      if (
        status === "PUBLISHED" &&
        existingReview.status !== "PUBLISHED"
      ) {
        data.publishedAt = new Date();
      }

      // PUBLISHED -> PUBLISHED
      if (
        status === "PUBLISHED" &&
        existingReview.status === "PUBLISHED"
      ) {
        data.publishedAt =
          existingReview.publishedAt;
      }

      // PUBLISHED -> PENDING/HIDDEN
      if (status !== "PUBLISHED") {
        data.publishedAt = null;
      }
    }

    const review = await prisma.review.update({
      where: {
        id,
      },

      data,

      include: {
        space: true,
        image: mediaProjection,
      },
    });

    return NextResponse.json(
      {
        message: "Avis mis à jour",
        review,
      },
      { status: 200 }
    );
  } catch (error) {
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

    console.error(
      "Erreur lors de la modification de l'avis :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de modifier l'avis",
      },
      { status: 500 }
    );
  }
}

// DELETE /api/reviews/[id]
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

    const existingReview =
      await prisma.review.findUnique({
        where: {
          id,
        },
      });

    if (!existingReview) {
      return NextResponse.json(
        {
          message: "Avis introuvable",
        },
        { status: 404 }
      );
    }

    await prisma.review.delete({
      where: {
        id,
      },
    });

    return NextResponse.json(
      {
        message: "Avis supprimé",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la suppression de l'avis :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de supprimer l'avis",
      },
      { status: 500 }
    );
  }
}
