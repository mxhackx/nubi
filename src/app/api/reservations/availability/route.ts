import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const RESERVATION_SPACES = [
  "TERRASSE",
  "RESTAURANT",
  "BOITE",
] as const;

type ReservationSpace =
  (typeof RESERVATION_SPACES)[number];

// GET /api/reservations/availability
//
// Exemple :
// /api/reservations/availability?date=2026-09-25&space=RESTAURANT
//
// Ou :
// /api/reservations/availability?date=2026-09-25&space=RESTAURANT&time=20:00
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const dateParam =
      searchParams.get("date");

    const spaceParam =
      searchParams.get("space");

    const timeParam =
      searchParams.get("time");

    if (!dateParam || !spaceParam) {
      return NextResponse.json(
        {
          message:
            "date et space sont obligatoires",
        },
        { status: 400 }
      );
    }

    const space =
      spaceParam.toUpperCase();

    if (
      !RESERVATION_SPACES.includes(
        space as ReservationSpace
      )
    ) {
      return NextResponse.json(
        {
          message: "Espace invalide",
          allowedSpaces:
            RESERVATION_SPACES,
        },
        { status: 400 }
      );
    }

    const date = new Date(
      `${dateParam}T00:00:00`
    );

    if (Number.isNaN(date.getTime())) {
      return NextResponse.json(
        {
          message: "Date invalide",
        },
        { status: 400 }
      );
    }

    const start = new Date(
      `${dateParam}T00:00:00`
    );

    const end = new Date(
      `${dateParam}T23:59:59.999`
    );

    const reservations =
      await prisma.reservation.findMany({
        where: {
          date: {
            gte: start,
            lte: end,
          },

          space:
            space as ReservationSpace,

          status: {
            in: [
              "PENDING",
              "CONFIRMED",
            ],
          },

          ...(timeParam && {
            time: timeParam,
          }),
        },

        orderBy: {
          time: "asc",
        },

        select: {
          id: true,
          reference: true,
          date: true,
          time: true,
          space: true,
          guests: true,
          status: true,
        },
      });

    return NextResponse.json(
      {
        date: dateParam,
        space,
        time: timeParam ?? null,
        reservations,
        count: reservations.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur vérification disponibilité :",
      error
    );

    return NextResponse.json(
      {
        message:
          "Impossible de vérifier la disponibilité",
      },
      { status: 500 }
    );
  }
}
