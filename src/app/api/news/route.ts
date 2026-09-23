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

// ============================================================
// POST /api/news
// ============================================================

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      title,
      content,
      image,
      excerpt,
      eventStartAt,
      eventEndAt,
      status,
      slug,
      spaceId,
    } = body;

    // --------------------------------------------------------
    // TITLE / CONTENT
    // --------------------------------------------------------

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

    // --------------------------------------------------------
    // STATUS
    // --------------------------------------------------------

    if (
      status !== undefined &&
      (
        typeof status !== "string" ||
        !STATUSES.includes(status as Status)
      )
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

    // --------------------------------------------------------
    // CREATE
    // --------------------------------------------------------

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

        image:
          image &&
          typeof image === "string"
            ? validateImageUrl(image)
            : null,

        eventStartAt: startAt,
        eventEndAt: endAt,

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

// ============================================================
// GET /api/news
// ============================================================

export async function GET() {
  try {
    const news = await prisma.news.findMany({
      where: {
        status: "PUBLISHED",
      },

      orderBy: {
        publishedAt: "desc",
      },

      include: {
        space: true,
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
