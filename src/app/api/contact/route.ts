import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";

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

// GET /api/contact
// GET /api/contact?status=NEW
export async function GET(request: Request) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { searchParams } = new URL(request.url);

    const statusParam = searchParams.get("status");

    let status: ContactStatus | undefined;

    if (statusParam) {
      const normalizedStatus = statusParam.toUpperCase();

      if (!isContactStatus(normalizedStatus)) {
        return NextResponse.json(
          {
            message: "Statut invalide",
            allowedStatuses: CONTACT_STATUSES,
          },
          { status: 400 }
        );
      }

      status = normalizedStatus;
    }

    const contacts = await prisma.contact.findMany({
      where: status
        ? {
            status,
          }
        : undefined,

      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(
      {
        contacts,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des contacts :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible de récupérer les contacts",
      },
      { status: 500 }
    );
  }
}

// POST /api/contact
export async function POST(request: Request) {
  try {
    /* L'import était posé, l'appel manquait : le formulaire public écrivait
       sans compteur. Cinq messages par quart d'heure et par adresse. */
    const limited = rateLimit(`contact:${clientIp(request)}`, {
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });

    if (!limited.ok) {
      return tooManyRequests(limited.retryAfter);
    }

    const body = await request.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const phone =
      typeof body.phone === "string"
        ? body.phone.trim()
        : "";

    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : "";

    if (!name || !email || !phone || !message) {
      return NextResponse.json(
        {
          message:
            "Les champs name, email, phone et message sont obligatoires",
        },
        { status: 400 }
      );
    }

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

    const contact = await prisma.contact.create({
      data: {
        name,
        email,
        phone,
        message,
      },
    });

    return NextResponse.json(
      {
        message: "Message envoyé avec succès",
        contact,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Erreur lors de la création du contact :",
      error
    );

    return NextResponse.json(
      {
        message: "Impossible d'envoyer le message",
      },
      { status: 500 }
    );
  }
}