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
      reservation.status === "CANCELLED"
    ) {
      return NextResponse.json(
        {
          message:
            "Une réservation annulée ne peut pas être terminée",
        },
        { status: 400 }
      );
    }

    if (
      reservation.status === "COMPLETED"
    ) {
      return NextResponse.json(
        {
          message:
            "Cette réservation est déjà terminée",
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
          status: "COMPLETED",
        },

        include: {
          spaceRelation: true,
        },
      });

    return NextResponse.json(
      {
        message:
          "Réservation terminée",
        reservation: updated,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur réservation terminée :",
      error
    );

    return NextResponse.json(
      {
        message:
          "Impossible de terminer la réservation",
      },
      { status: 500 }
    );
  }
}