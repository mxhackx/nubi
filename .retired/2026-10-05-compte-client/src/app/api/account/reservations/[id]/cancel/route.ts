import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/require-user";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(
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
          message:
            "Identifiant de réservation manquant.",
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
          status: true,
          paymentStatus: true,
          date: true,
          time: true,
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

    if (
      reservation.status === "CANCELLED"
    ) {
      return NextResponse.json({
        success: true,
        message: "Cette réservation est déjà annulée.",
      });
    }

    if (
      reservation.status === "COMPLETED"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Une réservation terminée ne peut pas être annulée.",
        },
        { status: 400 },
      );
    }

    if (
      reservation.status === "NO_SHOW"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Une réservation marquée comme no-show ne peut pas être annulée.",
        },
        { status: 400 },
      );
    }

    const updatedReservation =
      await prisma.reservation.update({
        where: {
          id: reservation.id,
        },
        data: {
          status: "CANCELLED",
        },
        select: {
          id: true,
          reference: true,
          date: true,
          time: true,
          status: true,
          paymentStatus: true,
        },
      });

    return NextResponse.json({
      success: true,
      message: "Réservation annulée.",
      reservation: updatedReservation,
    });
  } catch (error) {
    console.error(
      "POST /api/account/reservations/[id]/cancel:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Impossible d'annuler la réservation.",
      },
      { status: 500 },
    );
  }
}