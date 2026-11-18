import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";
import { requireAdmin } from "@/lib/auth/require-admin";
import { CAPACITE_PLAFOND, lireCapacite } from "@/lib/nubi/inscriptions";

const STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

type Status = (typeof STATUSES)[number];

const CATEGORY_CEILING = 60;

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

function isStatus(value: unknown): value is Status {
  return (
    typeof value === "string" &&
    STATUSES.includes(value as Status)
  );
}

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
        image: mediaProjection,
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

    const somme = await prisma.contact.aggregate({
      _sum: { guests: true },
      where: { newsId: news.id },
    });

    return NextResponse.json(
      {
        news: {
          ...news,
          registeredGuests: somme._sum.guests ?? 0,
        },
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

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { slug } = await params;
    const body = await req.json();

    const {
      title,
      content,
      mediaId,
      excerpt,
      eventStartAt,
      eventEndAt,
      status,
      newSlug,
      spaceId,
      category,
      featured,
      registrationCapacity,
    } = body;

    // Existence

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

    // Title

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

    // Content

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

    // Category / featured

    if (
      category !== undefined &&
      category !== null &&
      typeof category !== "string"
    ) {
      return NextResponse.json(
        {
          message: "La rubrique est invalide",
        },
        { status: 400 }
      );
    }

    const nextCategory =
      typeof category === "string" && category.trim()
        ? category.trim()
        : null;

    if (
      nextCategory &&
      nextCategory.length > CATEGORY_CEILING
    ) {
      return NextResponse.json(
        {
          message: `La rubrique ne dépasse pas ${CATEGORY_CEILING} caractères`,
        },
        { status: 400 }
      );
    }

    if (
      featured !== undefined &&
      typeof featured !== "boolean"
    ) {
      return NextResponse.json(
        {
          message: "featured doit être un booléen",
        },
        { status: 400 }
      );
    }

    const capacite = lireCapacite(registrationCapacity);

    if (!capacite.ok) {
      return NextResponse.json(
        {
          message: `Les places doivent être un entier entre 1 et ${CAPACITE_PLAFOND}`,
        },
        { status: 400 }
      );
    }

    // Status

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

    // Dates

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

    // Space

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

    // Slug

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

    // Publication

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

    // Update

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
        ...(mediaId !== undefined && {
          imageId: await resolveMediaId(mediaId),
        }),
        ...(excerpt !== undefined && {
          excerpt:
            typeof excerpt === "string" &&
            excerpt.trim()
              ? excerpt.trim()
              : null,
        }),
        ...(category !== undefined && {
          category: nextCategory,
        }),
        ...(featured !== undefined && {
          featured,
        }),
        ...(registrationCapacity !== undefined && {
          registrationCapacity: capacite.valeur,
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
        image: mediaProjection,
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
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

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

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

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