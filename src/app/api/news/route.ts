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

/* Une rubrique se lit comme un surtitre, pas comme un paragraphe : le chip
   de `/blog` et l'eyebrow de la fiche événement n'ont pas été dessinés pour
   avaler trente mots. La borne est celle de la route, pas d'une colonne. */
const CATEGORY_CEILING = 60;

/* `?status=ALL` n'est pas un quatrième jeton de la base : c'est la vue de la
   console, qui veut lire les trois écritures d'un coup. Le site, lui, n'a
   jamais ce mot dans son URL. */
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

// ============================================================
// POST /api/news
// ============================================================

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

    /* La rubrique et la mise en avant sont deux colonnes lues par le site :
       `/blog` s'en sert pour son filtre et son carreau « À la une », l'accueil
       pour ordonner ses rendez-vous. Elles étaient écrites en base sans
       aucune porte d'écriture — la console les règle ici. */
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

    /* La jauge d'une soirée (`registrationCapacity`) se pose ici comme elle se
       lève : `null` ou une case vidée = pas de limite ; sinon un entier de
       personnes, convives compris. `lireCapacite` est la même lecture que
       `PATCH /api/news/[slug]` et que la fiche de la console. */
    const capacite = lireCapacite(registrationCapacity);

    if (!capacite.ok) {
      return NextResponse.json(
        {
          message: `Les places doivent être un entier entre 1 et ${CAPACITE_PLAFOND}`,
        },
        { status: 400 }
      );
    }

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

// ============================================================
// GET /api/news
// GET /api/news?status=PUBLISHED
// GET /api/news?status=DRAFT            (console, session exigée)
// GET /api/news?status=ARCHIVED         (console, session exigée)
// GET /api/news?status=ALL              (console, session exigée)
// GET /api/news?space=terrasse
// ============================================================
//
// LOI DU 2026-10-18 SUR LES AVIS, REPRIS ICI : l'URL nue sert les actualités
// publiées, rien d'autre. Un autre statut — et « ALL », qui est une vue de
// console et non une colonne de la base — est une demande d'admin : elle est
// payée par une session valide, sinon la route répond 401. Sans cette règle,
// `/api/news?status=DRAFT` ouvrirait au visiteur un texte qu'aucun écran du
// site n'a encore choisi de montrer.
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const statusParam = searchParams.get("status");
    const spaceParam = searchParams.get("space");

    let status: Status | "ALL" = "PUBLISHED";
    let spaceType: SpaceType | undefined;

    // --------------------------------------------------------
    // STATUS
    // --------------------------------------------------------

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

    // --------------------------------------------------------
    // SPACE
    // --------------------------------------------------------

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

    // --------------------------------------------------------
    // NEWS
    // --------------------------------------------------------

    const news = await prisma.news.findMany({
      where: {
        /* `ALL` ne pose aucune clause de statut : c'est la vue complète de la
           console. Le défaut, lui, reste le seul statut public. */
        ...(status === "ALL" ? {} : { status }),

        ...(spaceType && {
          space: {
            type: spaceType,
            isActive: true,
          },
        }),
      },

      /* Un article publié se lit par sa date de publication ; un brouillon
         n'en a pas, et la console veut voir ce qui a été écrit en dernier. */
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
