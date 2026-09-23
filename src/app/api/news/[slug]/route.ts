import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

type Status = (typeof STATUSES)[number];

function parseDate(value: unknown): Date | null {
  if (!value) return null;

  const date = new Date(String(value));

  return Number.isNaN(date.getTime()) ? null : date;
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function validateImageUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  try {
    const url = new URL(value);

    if (
      url.protocol !== "http:" &&
      url.protocol !== "https:"
    ) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function isStatus(value: unknown): value is Status {
  return (
    typeof value === "string" &&
    STATUSES.includes(value as Status)
  );
}

// ============================================================
// GET /api/news/[slug]
// ============================================================

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const news = await prisma.news.findUnique({
      where: {
        slug,
      },
      include: {
        space: true,
      },
    });

    if (!news) {
      return NextResponse.json(
        {
          message: "Actualité introuvable",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        news,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération de l'actualité :",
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
// PATCH /api/news/[slug]
// ============================================================

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await req.json();

    const {
      title,
      content,
      image,
      excerpt,
      eventStartAt,
      eventEndAt,
      status,
      newSlug,
      spaceId,
    } = body;

    // --------------------------------------------------------
    // EXISTENCE
    // --------------------------------------------------------

    const existingNews = await prisma.news.findUnique({
      where: {
        slug,
      },
    });

    if (!existingNews) {
      return NextResponse.json(
        {
          message: "Actualité introuvable",
        },
        { status: 404 }
      );
    }

    // --------------------------------------------------------
    // TITLE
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
    // CONTENT
    // --------------------------------------------------------

    if (
      content !== undefined &&
      (
        typeof content !== "string" ||
        !content.trim()
      )
    ) {
      return NextResponse.json(
        {
          message: "Le contenu est invalide",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // STATUS
    // --------------------------------------------------------

    if (
      status !== undefined &&
      !isStatus(status)
    ) {
      return NextResponse.json(
        {
          message: "Le statut donné est incorrect",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // IMAGE
    // --------------------------------------------------------

    if (
      image !== undefined &&
      image !== null &&
      image !== "" &&
      !validateImageUrl(image)
    ) {
      return NextResponse.json(
        {
          message: "L'URL de l'image est incorrecte",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // DATES
    // --------------------------------------------------------

    const startAt =
      eventStartAt !== undefined
        ? parseDate(eventStartAt)
        : undefined;

    const endAt =
      eventEndAt !== undefined
        ? parseDate(eventEndAt)
        : undefined;

    if (
      eventStartAt !== undefined &&
      eventStartAt !== null &&
      eventStartAt !== "" &&
      !startAt
    ) {
      return NextResponse.json(
        {
          message: "La date de début est invalide",
        },
        { status: 400 }
      );
    }

    if (
      eventEndAt !== undefined &&
      eventEndAt !== null &&
      eventEndAt !== "" &&
      !endAt
    ) {
      return NextResponse.json(
        {
          message: "La date de fin est invalide",
        },
        { status: 400 }
      );
    }

    const finalStartAt =
      startAt !== undefined
        ? startAt
        : existingNews.eventStartAt;

    const finalEndAt =
      endAt !== undefined
        ? endAt
        : existingNews.eventEndAt;

    if (
      finalStartAt &&
      finalEndAt &&
      finalEndAt < finalStartAt
    ) {
      return NextResponse.json(
        {
          message:
            "La date de fin doit être postérieure à la date de début",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // SPACE
    // --------------------------------------------------------

    if (
      spaceId !== undefined &&
      spaceId !== null &&
      typeof spaceId !== "string"
    ) {
      return NextResponse.json(
        {
          message: "L'identifiant de l'espace est invalide",
        },
        { status: 400 }
      );
    }

    if (spaceId) {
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
    }

    // --------------------------------------------------------
    // SLUG
    // --------------------------------------------------------

    let finalSlug: string | undefined;

    if (newSlug !== undefined) {
      if (
        typeof newSlug !== "string" ||
        !newSlug.trim()
      ) {
        return NextResponse.json(
          {
            message: "Le slug est invalide",
          },
          { status: 400 }
        );
      }

      finalSlug = slugify(newSlug);

      if (!finalSlug) {
        return NextResponse.json(
          {
            message: "Le slug est invalide",
          },
          { status: 400 }
        );
      }

      if (finalSlug !== existingNews.slug) {
        const slugExists = await prisma.news.findUnique({
          where: {
            slug: finalSlug,
          },
        });

        if (slugExists) {
          return NextResponse.json(
            {
              message:
                "Une actualité avec ce slug existe déjà",
            },
            { status: 409 }
          );
        }
      }
    }

    // --------------------------------------------------------
    // PUBLICATION
    // --------------------------------------------------------

    const nextStatus =
      status !== undefined
        ? status
        : existingNews.status;

    let publishedAt:
      | Date
      | null
      | undefined;

    if (
      nextStatus === "PUBLISHED" &&
      existingNews.status !== "PUBLISHED"
    ) {
      publishedAt = new Date();
    }

    if (
      nextStatus !== "PUBLISHED" &&
      existingNews.status === "PUBLISHED"
    ) {
      publishedAt = null;
    }

    // Si l'article reste publié, on conserve
    // sa date de publication existante.

    // --------------------------------------------------------
    // UPDATE
    // --------------------------------------------------------

    const news = await prisma.news.update({
      where: {
        slug,
      },

      data: {
        ...(title !== undefined && {
          title: title.trim(),
        }),

        ...(content !== undefined && {
          content: content.trim(),
        }),

        ...(image !== undefined && {
          image:
            image === null || image === ""
              ? null
              : validateImageUrl(image),
        }),

        ...(excerpt !== undefined && {
          excerpt:
            typeof excerpt === "string" &&
            excerpt.trim()
              ? excerpt.trim()
              : null,
        }),

        ...(eventStartAt !== undefined && {
          eventStartAt:
            eventStartAt === null ||
            eventStartAt === ""
              ? null
              : startAt,
        }),

        ...(eventEndAt !== undefined && {
          eventEndAt:
            eventEndAt === null ||
            eventEndAt === ""
              ? null
              : endAt,
        }),

        ...(status !== undefined && {
          status,
        }),

        ...(publishedAt !== undefined && {
          publishedAt,
        }),

        ...(finalSlug !== undefined && {
          slug: finalSlug,
        }),

        ...(spaceId !== undefined && {
          spaceId: spaceId || null,
        }),
      },

      include: {
        space: true,
      },
    });

    return NextResponse.json(
      {
        message: "Actualité modifiée avec succès",
        news,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la modification de l'actualité :",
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
// DELETE /api/news/[slug]
// ============================================================

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const news = await prisma.news.findUnique({
      where: {
        slug,
      },
    });

    if (!news) {
      return NextResponse.json(
        {
          message: "Actualité introuvable",
        },
        { status: 404 }
      );
    }

    await prisma.news.delete({
      where: {
        slug,
      },
    });

    return NextResponse.json(
      {
        message: "Actualité supprimée avec succès",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la suppression de l'actualité :",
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