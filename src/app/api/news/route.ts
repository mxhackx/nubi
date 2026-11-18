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

const LIST_VIEWS = [...STATUSES, "ALL"] as const;

const SPACE_TYPES = ["TERRASSE", "RESTAURANT", "BOITE"] as const;

type SpaceType = (typeof SPACE_TYPES)[number];

function isStatus(value: unknown): value is Status {
  return (
    typeof value === "string" &&
    STATUSES.includes(value as Status)
  );
}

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

async function generateSlug(
  userSlug: string | undefined,
  title: string
): Promise<string> {
  const baseSlug = userSlug
    ? slugify(userSlug)
    : slugify(title);

  if (!baseSlug) {
    throw new Error("Impossible de générer un slug");
  }

  const existing = await prisma.news.findMany({
    where: {
      slug: {
        startsWith: baseSlug,
      },
    },
    select: {
      slug: true,
    },
  });

  const existingSlugs = new Set(
    existing.map((item) => item.slug)
  );

  let slug = baseSlug;
  let counter = 2;

  while (existingSlugs.has(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

export async function POST(req: Request) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const body = await req.json();

    const {
      title,
      content,
      mediaId,
      excerpt,
      eventStartAt,
      eventEndAt,
      status,
      slug,
      spaceId,
      category,
      featured,
      registrationCapacity,
    } = body;

    if (
      category !== undefined &&
      category !== null &&
      typeof category !== "string"
    ) {
      return NextResponse.json(
        {
          message: "La rubrique est incorrecte",
        },
        { status: 400 }
      );
    }

    const finalCategory =
      typeof category === "string" && category.trim()
        ? category.trim()
        : null;

    if (
      finalCategory &&
      finalCategory.length > CATEGORY_CEILING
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

    // Title / content

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      return NextResponse.json(
        {
          message:
            "Une actualité nécessite au moins un titre et un contenu",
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

    const startAt = parseDate(eventStartAt);
    const endAt = parseDate(eventEndAt);

    if (eventStartAt && !startAt) {
      return NextResponse.json(
        {
          message: "La date de début est invalide",
        },
        { status: 400 }
      );
    }

    if (eventEndAt && !endAt) {
      return NextResponse.json(
        {
          message: "La date de fin est invalide",
        },
        { status: 400 }
      );
    }

    if (
      startAt &&
      endAt &&
      endAt < startAt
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
          message: "L'identifiant de l'espace est incorrect",
        },
        { status: 400 }
      );
    }

    let space = null;

    if (spaceId) {
      space = await prisma.space.findUnique({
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

    // Create

    const finalStatus: Status = status ?? "DRAFT";

    const news = await prisma.news.create({
      data: {
        title: title.trim(),
        content: content.trim(),
        excerpt:
          typeof excerpt === "string" &&
          excerpt.trim()
            ? excerpt.trim()
            : null,
        category: finalCategory,
        featured: featured ?? false,
        imageId: await resolveMediaId(mediaId),
        eventStartAt: startAt,
        eventEndAt: endAt,
        registrationCapacity: capacite.valeur,
        status: finalStatus,
        publishedAt:
          finalStatus === "PUBLISHED"
            ? new Date()
            : null,
        slug: await generateSlug(
          typeof slug === "string"
            ? slug
            : undefined,
          title
        ),
        spaceId: spaceId || null,
      },
      include: {
        space: true,
        image: mediaProjection,
      },
    });

    return NextResponse.json(
      {
        message: "Actualité créée avec succès",
        news,
      },
      { status: 201 }
    );
  } catch (error) {
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

    console.error(
      "Erreur lors de la création de l'actualité :",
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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const statusParam = searchParams.get("status");
    const spaceParam = searchParams.get("space");

    let status: Status | "ALL" = "PUBLISHED";
    let spaceType: SpaceType | undefined;

    // Status

    if (statusParam) {
      const normalizedStatus = statusParam.toUpperCase();

      if (
        !LIST_VIEWS.includes(normalizedStatus as Status | "ALL")
      ) {
        return NextResponse.json(
          {
            message: "Statut invalide",
            allowedStatuses: LIST_VIEWS,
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

      status = normalizedStatus as Status | "ALL";
    }

    // Space

    if (spaceParam) {
      const normalizedSpace = spaceParam.toUpperCase();

      if (
        !SPACE_TYPES.includes(normalizedSpace as SpaceType)
      ) {
        return NextResponse.json(
          {
            message: "Espace invalide",
            allowedSpaces: SPACE_TYPES,
          },
          { status: 400 }
        );
      }

      spaceType = normalizedSpace as SpaceType;
    }

    // News

    const news = await prisma.news.findMany({
      where: {
        ...(status === "ALL" ? {} : { status }),
        ...(spaceType && {
          space: {
            type: spaceType,
            isActive: true,
          },
        }),
      },
      orderBy:
        status === "PUBLISHED"
          ? [
              {
                publishedAt: "desc" as const,
              },
              {
                createdAt: "desc" as const,
              },
            ]
          : [
              {
                createdAt: "desc" as const,
              },
            ],
      include: {
        space: true,
        image: mediaProjection,
      },
    });

    return NextResponse.json(
      {
        news,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des actualités :",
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
