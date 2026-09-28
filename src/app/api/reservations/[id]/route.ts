import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth/require-admin";

const RESERVATION_SPACES = [
  "TERRASSE",
  "RESTAURANT",
  "BOITE",
] as const;

const RESERVATION_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
  "NO_SHOW",
] as const;

const PAYMENT_STATUSES = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
] as const;

type ReservationSpace =
  (typeof RESERVATION_SPACES)[number];

type ReservationStatus =
  (typeof RESERVATION_STATUSES)[number];

type PaymentStatus =
  (typeof PAYMENT_STATUSES)[number];

function isReservationSpace(
  value: string
): value is ReservationSpace {
  return RESERVATION_SPACES.includes(
    value as ReservationSpace
  );
}

function isReservationStatus(
  value: string
): value is ReservationStatus {
  return RESERVATION_STATUSES.includes(
    value as ReservationStatus
  );
}

function isPaymentStatus(
  value: string
): value is PaymentStatus {
  return PAYMENT_STATUSES.includes(
    value as PaymentStatus
  );
}

// GET /api/reservations/[id]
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

    const reservation =
      await prisma.reservation.findUnique({
        where: {
          id,
        },
        include: {
          spaceRelation: true,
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

    return NextResponse.json(
      {
        reservation,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur récupération réservation :",
      error
    );

    return NextResponse.json(
      {
        message:
          "Impossible de récupérer la réservation",
      },
      { status: 500 }
    );
  }
}

// PATCH /api/reservations/[id]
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

    const existing =
      await prisma.reservation.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      return NextResponse.json(
        {
          message: "Réservation introuvable",
        },
        { status: 404 }
      );
    }

    const body = await request.json();

    const data: Prisma.ReservationUncheckedUpdateInput = {};

    // --------------------------------------------------------
    // DATE
    // --------------------------------------------------------

    if (body.date !== undefined) {
      if (typeof body.date !== "string") {
        return NextResponse.json(
          {
            message: "date est invalide",
          },
          { status: 400 }
        );
      }

      const date = new Date(body.date);

      if (Number.isNaN(date.getTime())) {
        return NextResponse.json(
          {
            message: "Date invalide",
          },
          { status: 400 }
        );
      }

      data.date = date;
    }

    // --------------------------------------------------------
    // TIME
    // --------------------------------------------------------

    if (body.time !== undefined) {
      if (
        typeof body.time !== "string" ||
        !body.time.trim()
      ) {
        return NextResponse.json(
          {
            message: "time est invalide",
          },
          { status: 400 }
        );
      }

      data.time = body.time.trim();
    }

    // --------------------------------------------------------
    // SPACE
    // --------------------------------------------------------

    if (body.space !== undefined) {
      if (typeof body.space !== "string") {
        return NextResponse.json(
          {
            message: "space est invalide",
          },
          { status: 400 }
        );
      }

      const space =
        body.space.toUpperCase();

      if (!isReservationSpace(space)) {
        return NextResponse.json(
          {
            message: "Espace invalide",
          },
          { status: 400 }
        );
      }

      const spaceRelation =
        await prisma.space.findUnique({
          where: {
            type: space,
          },
        });

      if (!spaceRelation) {
        return NextResponse.json(
          {
            message:
              "Espace introuvable",
          },
          { status: 404 }
        );
      }

      data.space = space;
      data.spaceId = spaceRelation.id;
    }

    // --------------------------------------------------------
    // GUESTS
    // --------------------------------------------------------

    if (body.guests !== undefined) {
      const guests = Number(body.guests);

      if (
        !Number.isInteger(guests) ||
        guests < 1 ||
        guests > 20
      ) {
        return NextResponse.json(
          {
            message:
              "Le nombre de personnes doit être compris entre 1 et 20",
          },
          { status: 400 }
        );
      }

      data.guests = guests;
    }

    // --------------------------------------------------------
    // NAME
    // --------------------------------------------------------

    if (body.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        !body.name.trim()
      ) {
        return NextResponse.json(
          {
            message: "name est invalide",
          },
          { status: 400 }
        );
      }

      data.name = body.name.trim();
    }

    // --------------------------------------------------------
    // EMAIL
    // --------------------------------------------------------

    if (body.email !== undefined) {
      if (typeof body.email !== "string") {
        return NextResponse.json(
          {
            message: "email est invalide",
          },
          { status: 400 }
        );
      }

      const email =
        body.email.trim().toLowerCase();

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

    // --------------------------------------------------------
    // TELEPHONE
    // --------------------------------------------------------

    if (body.telephone !== undefined) {
      if (
        typeof body.telephone !== "string" ||
        !body.telephone.trim()
      ) {
        return NextResponse.json(
          {
            message:
              "telephone est invalide",
          },
          { status: 400 }
        );
      }

      data.telephone =
        body.telephone.trim();
    }

    // --------------------------------------------------------
    // OCCASION
    // --------------------------------------------------------

    if (body.occasion !== undefined) {
      data.occasion =
        body.occasion === null
          ? null
          : String(body.occasion).trim();
    }

    // --------------------------------------------------------
    // NOTES
    // --------------------------------------------------------

    if (body.notes !== undefined) {
      data.notes =
        body.notes === null
          ? null
          : String(body.notes).trim();
    }

    // --------------------------------------------------------
    // DEPOSIT
    // --------------------------------------------------------

    if (body.depositAmount !== undefined) {
      const depositAmount =
        Number(body.depositAmount);

      if (
        !Number.isInteger(depositAmount) ||
        depositAmount < 0
      ) {
        return NextResponse.json(
          {
            message:
              "depositAmount est invalide",
          },
          { status: 400 }
        );
      }

      data.depositAmount = depositAmount;
    }

    // --------------------------------------------------------
    // PAYMENT STATUS
    // --------------------------------------------------------

    if (body.paymentStatus !== undefined) {
      if (
        typeof body.paymentStatus !==
        "string"
      ) {
        return NextResponse.json(
          {
            message:
              "paymentStatus est invalide",
          },
          { status: 400 }
        );
      }

      const paymentStatus =
        body.paymentStatus.toUpperCase();

      if (!isPaymentStatus(paymentStatus)) {
        return NextResponse.json(
          {
            message:
              "Statut de paiement invalide",
            allowedStatuses:
              PAYMENT_STATUSES,
          },
          { status: 400 }
        );
      }

      data.paymentStatus =
        paymentStatus;
    }

    // --------------------------------------------------------
    // FEDAPAY TRANSACTION
    // --------------------------------------------------------

    if (
      body.fedapayTransactionId !==
      undefined
    ) {
      data.fedapayTransactionId =
        body.fedapayTransactionId === null
          ? null
          : String(
              body.fedapayTransactionId
            ).trim();
    }

    // --------------------------------------------------------
    // STATUS
    // --------------------------------------------------------

    if (body.status !== undefined) {
      if (typeof body.status !== "string") {
        return NextResponse.json(
          {
            message: "status est invalide",
          },
          { status: 400 }
        );
      }

      const status =
        body.status.toUpperCase();

      if (!isReservationStatus(status)) {
        return NextResponse.json(
          {
            message:
              "Statut de réservation invalide",
            allowedStatuses:
              RESERVATION_STATUSES,
          },
          { status: 400 }
        );
      }

      data.status = status;
    }

    const reservation =
      await prisma.reservation.update({
        where: {
          id,
        },

        data,

        include: {
          spaceRelation: true,
        },
      });

    return NextResponse.json(
      {
        message:
          "Réservation mise à jour",
        reservation,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur modification réservation :",
      error
    );

    return NextResponse.json(
      {
        message:
          "Impossible de modifier la réservation",
      },
      { status: 500 }
    );
  }
}

// DELETE /api/reservations/[id]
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

    const existing =
      await prisma.reservation.findUnique({
        where: {
          id,
        },
      });

    if (!existing) {
      return NextResponse.json(
        {
          message: "Réservation introuvable",
        },
        { status: 404 }
      );
    }

    await prisma.reservation.delete({
      where: {
        id,
      },
    });

    return NextResponse.json(
      {
        message:
          "Réservation supprimée",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur suppression réservation :",
      error
    );

    return NextResponse.json(
      {
        message:
          "Impossible de supprimer la réservation",
      },
      { status: 500 }
    );
  }
}
