import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";

/* --------------------------------------------------------------------------
   REÇU D'UNE RÉSERVATION, PAR SA RÉFÉRENCE PUBLIQUE

   GET /api/reservations/reference/NUBI-XXXXX-XXXXX

   La page de retour de la caisse, `/reservation/payment`, a besoin de savoir
   où en est le paiement. Elle ne peut pas se fier aux paramètres que FedaPay
   ajoute à l'URL — n'importe qui écrit `?status=approved` — et elle ne peut
   pas non plus passer par `/api/reservations/[id]`, qui exige une session
   d'admin.

   Cette route est donc la seule lecture publique d'une réservation, et elle
   ne rend que ce qu'un client peut voir de SA table : la référence elle-même
   sert de jeton d'accès (elle est aléatoire et n'est jamais devinable), les
   champs d'identité du client restent dans la base. Nom, téléphone et e-mail
   ne sortent pas. Débit limité, parce qu'une référence se cherche.
-------------------------------------------------------------------------- */

const LOOKUP_PER_IP = { limit: 30, windowMs: 60 * 1000 };

const REFERENCE_PATTERN = /^NUBI-[0-9A-Z]{3,12}-[0-9A-Z]{3,12}$/;

export async function GET(
  request: Request,
  context: {
    params: Promise<{ reference: string }>;
  }
) {
  try {
    const allowed = rateLimit(
      `recu:ip:${clientIp(request)}`,
      LOOKUP_PER_IP
    );

    if (!allowed.ok) {
      return tooManyRequests(allowed.retryAfter);
    }

    const { reference } = await context.params;

    const cleaned = String(reference ?? "")
      .trim()
      .toUpperCase();

    if (!REFERENCE_PATTERN.test(cleaned)) {
      return NextResponse.json(
        {
          message: "Référence invalide",
        },
        { status: 400 }
      );
    }

    const reservation = await prisma.reservation.findUnique({
      where: {
        reference: cleaned,
      },
      select: {
        reference: true,
        date: true,
        time: true,
        space: true,
        guests: true,
        depositAmount: true,
        currency: true,
        paymentStatus: true,
        status: true,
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
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Lecture du reçu d'une réservation :", error);

    return NextResponse.json(
      {
        message:
          "Impossible de lire le statut de cette réservation",
      },
      { status: 500 }
    );
  }
}
