import { NextRequest, NextResponse } from "next/server";
import { FedaPay, Transaction } from "fedapay";
import { prisma } from "@/lib/prisma";

const environment =
  process.env.FEDAPAY_ENVIRONMENT === "live"
    ? "live"
    : "sandbox";

/* La configuration est lue à la requête : un build sans clés FedaPay
   doit rester possible, l'encaissement n'étant qu'une route parmi d'autres. */
function configureFedaPay() {
  const secretKey = process.env.FEDAPAY_SECRET_KEY;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!secretKey) {
    throw new Error("FEDAPAY_SECRET_KEY is not configured");
  }

  if (!appUrl) {
    throw new Error("NEXT_PUBLIC_APP_URL is not configured");
  }

  FedaPay.setApiKey(secretKey);
  FedaPay.setEnvironment(environment);

  return { appUrl, secretKey };
}

export async function POST(req: NextRequest) {
  try {
    const { appUrl, secretKey } = configureFedaPay();

    const body = await req.json();

    const {
      name,
      email,
      phone,
      reservationId,
    } = body;

    /*
     * ---------------------------------------------------------
     * VALIDATION
     * ---------------------------------------------------------
     */

    if (
      !name ||
      !email ||
      !phone ||
      !reservationId
    ) {
      return NextResponse.json(
        {
          error: "Données manquantes",
        },
        {
          status: 400,
        }
      );
    }

    const customerName = String(name).trim();
    const customerEmail = String(email).trim();
    const customerPhone = String(phone).trim();
    const id = String(reservationId).trim();

    if (
      !customerName ||
      !customerEmail ||
      !customerPhone ||
      !id
    ) {
      return NextResponse.json(
        {
          error: "Données invalides",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * RÉCUPÉRATION DE LA RÉSERVATION
     * ---------------------------------------------------------
     *
     * Le montant est toujours récupéré depuis la DB.
     * Le frontend ne peut donc pas choisir le montant.
     */

    const reservation =
      await prisma.reservation.findUnique({
        where: {
          id,
        },
      });

    if (!reservation) {
      return NextResponse.json(
        {
          error: "Réservation introuvable",
        },
        {
          status: 404,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * VÉRIFICATION DU STATUT DE LA RÉSERVATION
     * ---------------------------------------------------------
     */

    if (reservation.status === "CANCELLED") {
      return NextResponse.json(
        {
          error:
            "Cette réservation a été annulée",
        },
        {
          status: 409,
        }
      );
    }

    if (reservation.status === "COMPLETED") {
      return NextResponse.json(
        {
          error:
            "Cette réservation est déjà terminée",
        },
        {
          status: 409,
        }
      );
    }

    if (reservation.status === "NO_SHOW") {
      return NextResponse.json(
        {
          error:
            "Cette réservation est clôturée",
        },
        {
          status: 409,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * PAIEMENT DÉJÀ EFFECTUÉ
     * ---------------------------------------------------------
     */

    if (reservation.paymentStatus === "PAID") {
      return NextResponse.json(
        {
          error:
            "Le paiement de cette réservation est déjà confirmé",
        },
        {
          status: 409,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * TRANSACTION EXISTANTE
     * ---------------------------------------------------------
     *
     * Si un paiement est encore en cours, on ne crée pas
     * plusieurs transactions pour la même réservation.
     *
     * Si le précédent paiement est FAILED, une nouvelle
     * tentative est autorisée.
     */

    if (
      reservation.fedapayTransactionId &&
      reservation.paymentStatus !== "FAILED"
    ) {
      return NextResponse.json(
        {
          error:
            "Un paiement est déjà associé à cette réservation",
          transactionId:
            reservation.fedapayTransactionId,
        },
        {
          status: 409,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * MONTANT
     * ---------------------------------------------------------
     */

    const amount = reservation.depositAmount;

    if (
      !Number.isInteger(amount) ||
      amount <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Le montant de la réservation est invalide",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * DEVISE
     * ---------------------------------------------------------
     */

    const currency = String(
      reservation.currency
    ).toUpperCase();

    if (!currency) {
      return NextResponse.json(
        {
          error:
            "La devise de la réservation est invalide",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * CRÉATION DE LA TRANSACTION FEDAPAY
     * ---------------------------------------------------------
     */

    const transaction = await Transaction.create({
      description:
        `Réservation NUBI #${reservation.reference}`,

      amount,

      currency: {
        iso: currency,
      },

      customer: {
        firstname: customerName,
        email: customerEmail,
        phone_number: customerPhone,
      },

      callback_url:
        `${appUrl}/reservation/payment`,
    });

    /*
     * ---------------------------------------------------------
     * VÉRIFICATION DE LA TRANSACTION
     * ---------------------------------------------------------
     */

    if (!transaction?.id) {
      console.error(
        "FedaPay : transaction créée sans ID",
        transaction
      );

      return NextResponse.json(
        {
          error:
            "FedaPay n'a pas retourné d'identifiant de transaction",
        },
        {
          status: 500,
        }
      );
    }

    const transactionId =
      String(transaction.id);

    /*
     * ---------------------------------------------------------
     * ENREGISTREMENT DE LA TRANSACTION
     * ---------------------------------------------------------
     *
     * On remplace l'ancien ID uniquement lorsqu'une nouvelle
     * tentative est autorisée.
     */

    await prisma.reservation.update({
      where: {
        id: reservation.id,
      },
      data: {
        fedapayTransactionId:
          transactionId,

        paymentStatus: "PENDING",
      },
    });

    /*
     * ---------------------------------------------------------
     * GÉNÉRATION DU TOKEN FEDAPAY
     * ---------------------------------------------------------
     */

    const apiBaseUrl =
      environment === "live"
        ? "https://api.fedapay.com"
        : "https://sandbox-api.fedapay.com";

    const tokenResponse =
      await fetch(
        `${apiBaseUrl}/v1/transactions/${transactionId}/token`,
        {
          method: "POST",

          headers: {
            Authorization:
              `Bearer ${secretKey}`,

            "Content-Type":
              "application/json",

            Accept:
              "application/json",
          },

          cache: "no-store",
        }
      );

    const tokenData =
      await tokenResponse
        .json()
        .catch(() => null);

    /*
     * ---------------------------------------------------------
     * ERREUR TOKEN
     * ---------------------------------------------------------
     */

    if (!tokenResponse.ok) {
      console.error(
        "FedaPay token error:",
        tokenResponse.status,
        tokenData
      );

      /*
       * On repasse le paiement en FAILED.
       *
       * On conserve l'identifiant de transaction :
       * une prochaine tentative pourra le remplacer.
       */

      await prisma.reservation.update({
        where: {
          id: reservation.id,
        },
        data: {
          paymentStatus: "FAILED",
        },
      });

      return NextResponse.json(
        {
          error:
            tokenData?.message ||
            tokenData?.error ||
            "Impossible de générer le lien de paiement FedaPay",
        },
        {
          status: 500,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * EXTRACTION DU TOKEN
     * ---------------------------------------------------------
     */

    const token =
      tokenData?.token;

    const paymentUrl =
      tokenData?.url;

    if (!token || !paymentUrl) {
      console.error(
        "Réponse FedaPay invalide :",
        tokenData
      );

      await prisma.reservation.update({
        where: {
          id: reservation.id,
        },
        data: {
          paymentStatus: "FAILED",
        },
      });

      return NextResponse.json(
        {
          error:
            "FedaPay n'a pas retourné une URL de paiement valide",
        },
        {
          status: 500,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * RÉPONSE
     * ---------------------------------------------------------
     */

    return NextResponse.json(
      {
        success: true,

        reservationId:
          reservation.id,

        transactionId,

        token,

        url: paymentUrl,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error(
      "FedaPay payment error:",
      error
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Impossible de créer le paiement",
      },
      {
        status: 500,
      }
    );
  }
}