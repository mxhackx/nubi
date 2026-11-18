import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ESPACES_FERMES_API } from "@/lib/nubi/reservation";

const RESERVATION_SPACES = [
  "TERRASSE",
  "RESTAURANT",
  "BOITE",
] as const;

type ReservationSpace =
  (typeof RESERVATION_SPACES)[number];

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

    if (ESPACES_FERMES_API.includes(space as ReservationSpace)) {
      return NextResponse.json(
        {
          message:
            "Cet espace ne prend pas encore de réservation.",
          closedSpaces: ESPACES_FERMES_API,
        },
        { status: 409 }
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
          time: true,
          guests: true,
        },
      });

    const creneaux = new Map<
      string,
      { time: string; reservations: number; couverts: number }
    >();

    for (const reservation of reservations) {
      const existing = creneaux.get(reservation.time);

      if (existing) {
        existing.reservations += 1;
        existing.couverts += reservation.guests;
        continue;
      }

      creneaux.set(reservation.time, {
        time: reservation.time,
        reservations: 1,
        couverts: reservation.guests,
      });
    }

    return NextResponse.json(
      {
        date: dateParam,
        space,
        time: timeParam ?? null,
        creneaux: [...creneaux.values()],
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
