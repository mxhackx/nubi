import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/require-user";

export async function GET() {
  try {
    const { user, response } = await requireUser();

    if (response) {
      return response;
    }

    const reservations = await prisma.reservation.findMany({
      where: {
        userId: user.id,
      },
      orderBy: [
        {
          date: "desc",
        },
        {
          createdAt: "desc",
        },
      ],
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
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      reservations,
    });
  } catch (error) {
    console.error(
      "GET /api/account/reservations:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Impossible de récupérer les réservations.",
      },
      { status: 500 },
    );
  }
}