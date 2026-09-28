import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";

const CONTACT_STATUSES = [
  "NEW",
  "READ",
  "REPLIED",
  "ARCHIVED",
] as const;

type ContactStatus = (typeof CONTACT_STATUSES)[number];

function isContactStatus(value: string): value is ContactStatus {
  return CONTACT_STATUSES.includes(value as ContactStatus);
}

// GET /api/contact/[id]
export async function GET(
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

    const contact = await prisma.contact.findUnique({
      where: {
        id,
      },
    });

    if (!contact) {
      return NextResponse.json(
        {
          message: "Contact introuvable",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        contact,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération du contact :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer le contact",
      },
      { status: 500 }
    );
  }
}

// PATCH /api/contact/[id]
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

    const existingContact =
      await prisma.contact.findUnique({
        where: {
          id,
        },
      });

    if (!existingContact) {
      return NextResponse.json(
        {
          message: "Contact introuvable",
        },
        { status: 404 }
      );
    }

    const body = await request.json();

    const data: {
      name?: string;
      email?: string;
      phone?: string;
      message?: string;
      status?: ContactStatus;
    } = {};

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

    if (body.email !== undefined) {
      if (typeof body.email !== "string") {
        return NextResponse.json(
          {
            message: "L'email est invalide",
          },
          { status: 400 }
        );
      }

      const email = body.email.trim().toLowerCase();

      const emailRegex =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {
        return NextResponse.json(
          {
            message: "Adresse email invalide",
          },
          { status: 400 }
        );
      }

      data.email = email;
    }

    if (body.phone !== undefined) {
      if (typeof body.phone !== "string") {
        return NextResponse.json(
          {
            message: "Le téléphone est invalide",
          },
          { status: 400 }
        );
      }

      data.phone = body.phone.trim();
    }

    if (body.message !== undefined) {
      if (
        typeof body.message !== "string" ||
        !body.message.trim()
      ) {
        return NextResponse.json(
          {
            message: "Le message est invalide",
          },
          { status: 400 }
        );
      }

      data.message = body.message.trim();
    }

    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !isContactStatus(body.status.toUpperCase())
      ) {
        return NextResponse.json(
          {
            message: "Statut invalide",
            allowedStatuses: CONTACT_STATUSES,
          },
          { status: 400 }
        );
      }

      data.status =
        body.status.toUpperCase() as ContactStatus;
    }

    const contact = await prisma.contact.update({
      where: {
        id,
      },
      data,
    });

    return NextResponse.json(
      {
        message: "Contact mis à jour",
        contact,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la modification du contact :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de modifier le contact",
      },
      { status: 500 }
    );
  }
}

// DELETE /api/contact/[id]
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

    const existingContact =
      await prisma.contact.findUnique({
        where: {
          id,
        },
      });

    if (!existingContact) {
      return NextResponse.json(
        {
          message: "Contact introuvable",
        },
        { status: 404 }
      );
    }

    await prisma.contact.delete({
      where: {
        id,
      },
    });

    return NextResponse.json(
      {
        message: "Contact supprimé",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la suppression du contact :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de supprimer le contact",
      },
      { status: 500 }
    );
  }
}
