import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  handleMediaError,
  mediaProjection,
  resolveMediaId,
} from "@/lib/media/reference";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  parseIngredients,
  parseOptionalPrice,
  parseOptionalText,
} from "@/lib/menu/input";

function createSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parsePosition(value: unknown): number | null {
  const position = Number(value);

  if (!Number.isInteger(position) || position < 0) {
    return null;
  }

  return position;
}

async function generateUniqueSlug(
  name: string,
  sectionId: string,
  currentId: string
): Promise<string> {
  const baseSlug = createSlug(name);

  if (!baseSlug) {
    throw new Error("Impossible de générer un slug");
  }

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.menuItem.findFirst({
      where: {
        sectionId,
        slug,

        NOT: {
          id: currentId,
        },
      },

      select: {
        id: true,
      },
    });

    if (!existing) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

// GET /api/menu/items/:id
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const item = await prisma.menuItem.findUnique({
      where: {
        id,
      },

      include: {
        image: mediaProjection,

        section: {
          include: {
            space: true,
          },
        },
      },
    });

    if (!item) {
      return NextResponse.json(
        {
          message: "Plat introuvable",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        item,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération du plat :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer le plat",
      },
      { status: 500 }
    );
  }
}

// PATCH /api/menu/items/:id
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.menuItem.findUnique({
      where: {
        id,
      },
    });

    if (!existing) {
      return NextResponse.json(
        {
          message: "Plat introuvable",
        },
        { status: 404 }
      );
    }

    const {
      name,
      description,
      details,
      ingredients,
      preparation,
      note,
      family,
      price,
      currency,
      mediaId,
      sectionId,
      isAvailable,
      position,
    } = body;

    // --------------------------------------------------------
    // NAME
    // --------------------------------------------------------

    if (
      name !== undefined &&
      (
        typeof name !== "string" ||
        !name.trim()
      )
    ) {
      return NextResponse.json(
        {
          message: "Le nom du plat est invalide",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // DESCRIPTION
    // --------------------------------------------------------

    if (
      description !== undefined &&
      (
        typeof description !== "string" ||
        !description.trim()
      )
    ) {
      return NextResponse.json(
        {
          message: "La description est invalide",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // SECTION
    // --------------------------------------------------------

    let finalSectionId = existing.sectionId;

    if (sectionId !== undefined) {
      if (
        typeof sectionId !== "string" ||
        !sectionId.trim()
      ) {
        return NextResponse.json(
          {
            message: "La section est invalide",
          },
          { status: 400 }
        );
      }

      const section = await prisma.menuSection.findUnique({
        where: {
          id: sectionId,
        },
      });

      if (!section) {
        return NextResponse.json(
          {
            message: "La nouvelle section n'existe pas",
          },
          { status: 404 }
        );
      }

      finalSectionId = sectionId;
    }

    // --------------------------------------------------------
    // PRICE
    // --------------------------------------------------------

    let finalPrice: number | null | undefined;

    if (price !== undefined) {
      const parsedPrice = parseOptionalPrice(price);

      if (!parsedPrice.ok) {
        return NextResponse.json(
          {
            message: parsedPrice.message,
          },
          { status: 400 }
        );
      }

      finalPrice = parsedPrice.value;
    }

    // --------------------------------------------------------
    // FICHE PRODUIT
    // --------------------------------------------------------

    let finalDetails: string | null | undefined;
    let finalIngredients: string[] | undefined;
    let finalPreparation: string | null | undefined;
    let finalNote: string | null | undefined;
    let finalFamily: string | null | undefined;

    if (details !== undefined) {
      const parsed = parseOptionalText(details, "Les détails du plat");

      if (!parsed.ok) {
        return NextResponse.json(
          {
            message: parsed.message,
          },
          { status: 400 }
        );
      }

      finalDetails = parsed.value;
    }

    if (ingredients !== undefined) {
      const parsed = parseIngredients(ingredients);

      if (!parsed.ok) {
        return NextResponse.json(
          {
            message: parsed.message,
          },
          { status: 400 }
        );
      }

      finalIngredients = parsed.value;
    }

    if (preparation !== undefined) {
      const parsed = parseOptionalText(preparation, "La préparation");

      if (!parsed.ok) {
        return NextResponse.json(
          {
            message: parsed.message,
          },
          { status: 400 }
        );
      }

      finalPreparation = parsed.value;
    }

    if (note !== undefined) {
      const parsed = parseOptionalText(note, "La note", 500);

      if (!parsed.ok) {
        return NextResponse.json(
          {
            message: parsed.message,
          },
          { status: 400 }
        );
      }

      finalNote = parsed.value;
    }

    if (family !== undefined) {
      const parsed = parseOptionalText(family, "La famille", 120);

      if (!parsed.ok) {
        return NextResponse.json(
          {
            message: parsed.message,
          },
          { status: 400 }
        );
      }

      finalFamily = parsed.value;
    }

    // --------------------------------------------------------
    // POSITION
    // --------------------------------------------------------

    let finalPosition: number | undefined;

    if (position !== undefined) {
      const parsedPosition =
        parsePosition(position);

      if (parsedPosition === null) {
        return NextResponse.json(
          {
            message:
              "La position doit être un entier positif ou nul",
          },
          { status: 400 }
        );
      }

      finalPosition = parsedPosition;
    }

    // --------------------------------------------------------
    // AVAILABILITY
    // --------------------------------------------------------

    if (
      isAvailable !== undefined &&
      typeof isAvailable !== "boolean"
    ) {
      return NextResponse.json(
        {
          message:
            "isAvailable doit être un booléen",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------------
    // SLUG
    // --------------------------------------------------------

    let finalSlug: string | undefined;

    if (
      name !== undefined ||
      sectionId !== undefined
    ) {
      finalSlug = await generateUniqueSlug(
        name !== undefined
          ? name
          : existing.name,
        finalSectionId,
        id
      );
    }

    // --------------------------------------------------------
    // UPDATE
    // --------------------------------------------------------

    const item = await prisma.menuItem.update({
      where: {
        id,
      },

      data: {
        ...(name !== undefined && {
          name: name.trim(),
        }),

        ...(finalSlug !== undefined && {
          slug: finalSlug,
        }),

        ...(description !== undefined && {
          description: description.trim(),
        }),

        ...(finalDetails !== undefined && {
          details: finalDetails,
        }),

        ...(finalIngredients !== undefined && {
          ingredients: finalIngredients,
        }),

        ...(finalPreparation !== undefined && {
          preparation: finalPreparation,
        }),

        ...(finalNote !== undefined && {
          note: finalNote,
        }),

        ...(finalFamily !== undefined && {
          family: finalFamily,
        }),

        ...(finalPrice !== undefined && {
          price: finalPrice,
        }),

        ...(currency !== undefined && {
          currency:
            typeof currency === "string" &&
            currency.trim()
              ? currency.trim().toUpperCase()
              : existing.currency,
        }),

        ...(mediaId !== undefined && {
          imageId: await resolveMediaId(mediaId),
        }),

        ...(sectionId !== undefined && {
          sectionId: finalSectionId,
        }),

        ...(isAvailable !== undefined && {
          isAvailable,
        }),

        ...(finalPosition !== undefined && {
          position: finalPosition,
        }),
      },

      include: {
        image: mediaProjection,

        section: {
          include: {
            space: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Plat modifié avec succès",
        item,
      },
      { status: 200 }
    );
  } catch (error) {
    const invalidMedia = handleMediaError(error);
    if (invalidMedia) return invalidMedia;

    console.error(
      "Erreur lors de la modification du plat :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de modifier le plat",
      },
      { status: 500 }
    );
  }
}

// DELETE /api/menu/items/:id
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { id } = await params;

    const existing = await prisma.menuItem.findUnique({
      where: {
        id,
      },
    });

    if (!existing) {
      return NextResponse.json(
        {
          message: "Plat introuvable",
        },
        { status: 404 }
      );
    }

    await prisma.menuItem.delete({
      where: {
        id,
      },
    });

    return NextResponse.json(
      {
        message: "Plat supprimé avec succès",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la suppression du plat :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de supprimer le plat",
      },
      { status: 500 }
    );
  }
}