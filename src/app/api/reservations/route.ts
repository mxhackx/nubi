import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { getOrCreateUser } from "@/lib/users/get-or-create-user";
import { requireAdmin } from "@/lib/auth/require-admin";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";
import { ESPACES_FERMES_API } from "@/lib/nubi/reservation";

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

const DEFAULT_LIMIT = 200;
const MAX_LIMIT = 500;

function readLimit(value: string | null) {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return DEFAULT_LIMIT;
  }

  return Math.min(parsed, MAX_LIMIT);
}

function readPage(value: string | null) {
  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return 1;
  }

  return parsed;
}

function generateReference() {
  const timestamp = Date.now()
    .toString(36)
    .toUpperCase();

  const random = Math.random()
    .toString(36)
    .slice(2, 7)
    .toUpperCase();

  return `NUBI-${timestamp}-${random}`;
}

const PHONE_ACCOUNT_DOMAIN = "phone.nubi.invalid";

function accountEmailFromPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");

  return digits ? `${digits}@${PHONE_ACCOUNT_DOMAIN}` : "";
}

export async function GET(request: Request) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { searchParams } = new URL(request.url);

    const statusParam =
      searchParams.get("status");

    const spaceParam =
      searchParams.get("space");

    const paymentStatusParam =
      searchParams.get("paymentStatus");

    const dateParam =
      searchParams.get("date");

    const fromParam =
      searchParams.get("from");

    const toParam =
      searchParams.get("to");

    const searchParam =
      searchParams.get("q");

    const sortParam =
      searchParams.get("sort");

    const limitParam =
      searchParams.get("limit");

    const pageParam =
      searchParams.get("page");

    let status: ReservationStatus | undefined;
    let space: ReservationSpace | undefined;
    let paymentStatus: PaymentStatus | undefined;

    // Status

    if (statusParam) {
      const normalized =
        statusParam.toUpperCase();

      if (!isReservationStatus(normalized)) {
        return NextResponse.json(
          {
            message: "Statut de réservation invalide",
            allowedStatuses:
              RESERVATION_STATUSES,
          },
          { status: 400 }
        );
      }

      status = normalized;
    }

    // Space

    if (spaceParam) {
      const normalized =
        spaceParam.toUpperCase();

      if (!isReservationSpace(normalized)) {
        return NextResponse.json(
          {
            message: "Espace invalide",
            allowedSpaces:
              RESERVATION_SPACES,
          },
          { status: 400 }
        );
      }

      space = normalized;
    }

    // Payment status

    if (paymentStatusParam) {
      const normalized =
        paymentStatusParam.toUpperCase();

      if (!isPaymentStatus(normalized)) {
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

      paymentStatus = normalized;
    }

    // Date

    const where: Prisma.ReservationWhereInput = {
      ...(status && {
        status,
      }),
      ...(space && {
        space,
      }),
      ...(paymentStatus && {
        paymentStatus,
      }),
    };

    if (dateParam) {
      const start = new Date(
        `${dateParam}T00:00:00`
      );

      const end = new Date(
        `${dateParam}T23:59:59.999`
      );

      if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime())
      ) {
        return NextResponse.json(
          {
            message: "Date invalide",
          },
          { status: 400 }
        );
      }

      where.date = {
        gte: start,
        lte: end,
      };
    }

    if (fromParam || toParam) {
      where.date = {};

      if (fromParam) {
        const from = new Date(
          `${fromParam}T00:00:00`
        );

        if (Number.isNaN(from.getTime())) {
          return NextResponse.json(
            {
              message: "Date from invalide",
            },
            { status: 400 }
          );
        }

        where.date.gte = from;
      }

      if (toParam) {
        const to = new Date(
          `${toParam}T23:59:59.999`
        );

        if (Number.isNaN(to.getTime())) {
          return NextResponse.json(
            {
              message: "Date to invalide",
            },
            { status: 400 }
          );
        }

        where.date.lte = to;
      }
    }

    // Recherche libre

    const query = searchParam?.trim() ?? "";

    if (query) {
      const digits = query.replace(/\D/g, "");

      const search: Prisma.ReservationWhereInput = {
        OR: [
          { reference: { contains: query, mode: "insensitive" } },
          { name: { contains: query, mode: "insensitive" } },
          { telephone: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
          { occasion: { contains: query, mode: "insensitive" } },
        ],
      };

      if (digits && digits !== query) {
        (search.OR as Prisma.ReservationWhereInput[]).push({
          telephone: { contains: digits },
        });
      }

      where.AND = [search];
    }

    const orderBy: Prisma.ReservationOrderByWithRelationInput[] =
      sortParam === "created-desc"
        ? [{ createdAt: "desc" }]
        : sortParam === "date-desc"
          ? [{ date: "desc" }, { time: "desc" }]
          : [{ date: "asc" }, { time: "asc" }];

    const limit = readLimit(limitParam);
    const page = readPage(pageParam);

    const [total, reservations] =
      await Promise.all([
        prisma.reservation.count({
          where,
        }),
        prisma.reservation.findMany({
          where,
          orderBy,
          include: {
            spaceRelation: true,
          },
          skip: (page - 1) * limit,
          take: limit,
        }),
      ]);

    return NextResponse.json(
      {
        reservations,
        total,
        page,
        limit,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur récupération réservations :",
      error
    );

    return NextResponse.json(
      {
        message:
          "Impossible de récupérer les réservations",
      },
      { status: 500 }
    );
  }
}

// POST /api/reservations
export async function POST(request: Request) {
  try {
    const limited = rateLimit(`reservation:${clientIp(request)}`, {
      limit: 5,
      windowMs: 10 * 60 * 1000,
    });

    if (!limited.ok) {
      return tooManyRequests(limited.retryAfter);
    }

    const body = await request.json();

    const dateValue =
      typeof body.date === "string"
        ? body.date
        : "";

    const time =
      typeof body.time === "string"
        ? body.time.trim()
        : "";

    const spaceValue =
      typeof body.space === "string"
        ? body.space.toUpperCase()
        : "";

    const guests = Number(body.guests);

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const telephone =
      typeof body.telephone === "string"
        ? body.telephone.trim()
        : "";

    const occasion =
      typeof body.occasion === "string"
        ? body.occasion.trim()
        : null;

    const notes =
      typeof body.notes === "string"
        ? body.notes.trim()
        : null;

    // Validation

    if (!dateValue || !time) {
      return NextResponse.json(
        {
          message:
            "date et time sont obligatoires",
        },
        { status: 400 }
      );
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return NextResponse.json(
        {
          message: "Date invalide",
        },
        { status: 400 }
      );
    }

    if (!isReservationSpace(spaceValue)) {
      return NextResponse.json(
        {
          message: "Espace invalide",
          allowedSpaces:
            RESERVATION_SPACES,
        },
        { status: 400 }
      );
    }

    if (ESPACES_FERMES_API.includes(spaceValue)) {
      return NextResponse.json(
        {
          message:
            "Cet espace ne prend pas encore de réservation.",
          closedSpaces: ESPACES_FERMES_API,
        },
        { status: 409 }
      );
    }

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

    if (!name || !telephone) {
      return NextResponse.json(
        {
          message:
            "name et telephone sont obligatoires",
        },
        { status: 400 }
      );
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email && !emailRegex.test(email)) {
      return NextResponse.json(
        {
          message: "Adresse email invalide",
        },
        { status: 400 }
      );
    }

    const contactEmail = email || accountEmailFromPhone(telephone);

    if (!contactEmail) {
      return NextResponse.json(
        {
          message: "Numéro de téléphone invalide",
        },
        { status: 400 }
      );
    }

    // Space

    const spaceRelation =
      await prisma.space.findUnique({
        where: {
          type: spaceValue,
        },
      });

    if (!spaceRelation) {
      return NextResponse.json(
        {
          message:
            "L'espace demandé n'existe pas",
        },
        { status: 404 }
      );
    }

    if (!spaceRelation.isActive) {
      return NextResponse.json(
        {
          message:
            "Cet espace n'est actuellement pas disponible",
        },
        { status: 400 }
      );
    }

    // User

    let user;

    try {
      user = await getOrCreateUser({
        email: contactEmail,
        name,
        phone: telephone,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "ACCOUNT_DISABLED"
      ) {
        return NextResponse.json(
          {
            message:
              "Ce compte utilisateur est désactivé.",
          },
          { status: 403 }
        );
      }

      throw error;
    }

    // Pas d'acompte

    const depositAmount = 0;

    // Reference

    let reference = generateReference();

    while (
      await prisma.reservation.findUnique({
        where: {
          reference,
        },
      })
    ) {
      reference = generateReference();
    }

    // Creation

    const reservation =
      await prisma.reservation.create({
        data: {
          reference,
          date,
          time,
          space: spaceValue,
          spaceId: spaceRelation.id,
          guests,
          name,
          email: contactEmail,
          telephone,
          occasion,
          notes,
          depositAmount,
          currency: "XOF",
          paymentStatus: "PENDING",
          status: "PENDING",
          userId: user.id,
        },
        include: {
          spaceRelation: true,
        },
      });

    return NextResponse.json(
      {
        message:
          "Réservation créée avec succès",
        reservation,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Erreur création réservation :",
      error
    );

    return NextResponse.json(
      {
        message:
          "Impossible de créer la réservation",
      },
      { status: 500 }
    );
  }
}