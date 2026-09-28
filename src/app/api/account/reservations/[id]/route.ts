import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { mediaProjection } from "@/lib/media/reference";
import { requireUser } from "@/lib/auth/require-user";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  _request: NextRequest,
  context: RouteContext,
) {
  try {
    const { user, response } = await requireUser();

    if (response) {
      return response;
    }

    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "Identifiant de réservation manquant.",
        },
        { status: 400 },
      );
    }

    const reservation =
      await prisma.reservation.findFirst({
        where: {
          id,
          userId: user.id,
        },
        select: {
          id: true,
          reference: true,
          date: true,
          time: true,
          space: true,
          spaceId: true,
          guests: true,
          name: true,
          email: true,
          telephone: true,
          occasion: true,
          notes: true,
          depositAmount: true,
          currency: true,
          paymentStatus: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          spaceRelation: {
            select: {
              id: true,
              name: true,
              slug: true,
              type: true,
              image: mediaProjection,
            },
          },
        },
      });

    if (!reservation) {
      return NextResponse.json(
        {
          success: false,
          message: "Réservation introuvable.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      reservation,
    });
  } catch (error) {
    console.error(
      "GET /api/account/reservations/[id]:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Impossible de récupérer la réservation.",
      },
      { status: 500 },
    );
  }
}