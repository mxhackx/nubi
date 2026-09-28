import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";

export async function POST(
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

    const reservation =
      await prisma.reservation.findUnique({
        where: {
          id,
        },
      });

    if (!reservation) {
      return NextResponse.json(
        {
          message: "Réservation introuvable",
        },
        { status: 404 }
      );
    }

    if (
      reservation.status === "COMPLETED"
    ) {
      return NextResponse.json(
        {
          message:
            "Une réservation terminée ne peut pas être annulée",
        },
        { status: 400 }
      );
    }

    if (
      reservation.status === "CANCELLED"
    ) {
      return NextResponse.json(
        {
          message:
            "Cette réservation est déjà annulée",
        },
        { status: 400 }
      );
    }

    const updated =
      await prisma.reservation.update({
        where: {
          id,
        },

        data: {
          status: "CANCELLED",
        },

        include: {
          spaceRelation: true,
        },
      });

    return NextResponse.json(
      {
        message:
          "Réservation annulée",
        reservation: updated,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur annulation réservation :",
      error
    );

    return NextResponse.json(
      {
        message:
          "Impossible d'annuler la réservation",
      },
      { status: 500 }
    );
  }
}
