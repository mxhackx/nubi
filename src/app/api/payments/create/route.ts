import { NextRequest, NextResponse } from "next/server";
import { FedaPay, Transaction } from "fedapay";

const secretKey = process.env.FEDAPAY_SECRET_KEY;
const environment =
  process.env.FEDAPAY_ENVIRONMENT === "live"
    ? "live"
    : "sandbox";

const appUrl = process.env.NEXT_PUBLIC_APP_URL;

if (!secretKey) {
  throw new Error("FEDAPAY_SECRET_KEY is not configured");
}

if (!appUrl) {
  throw new Error("NEXT_PUBLIC_APP_URL is not configured");
}

FedaPay.setApiKey(secretKey);
FedaPay.setEnvironment(environment);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      name,
      email,
      phone,
      amount,
      reservationId,
    } = body;

    /*
     * Validation
     */
    if (
      !name ||
      !email ||
      !phone ||
      amount === undefined ||
      amount === null ||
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

    /*
     * Sécurisation du montant.
     *
     * Le montant doit être un entier positif en XOF.
     */
    const numericAmount = Number(amount);

    if (
      !Number.isInteger(numericAmount) ||
      numericAmount <= 0
    ) {
      return NextResponse.json(
        {
          error: "Le montant est invalide",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Création de la transaction FedaPay.
     */
    const transaction = await Transaction.create({
      description: `Réservation restaurant #${reservationId}`,

      amount: numericAmount,

      currency: {
        iso: "XOF",
      },

      customer: {
        firstname: String(name).trim(),
        email: String(email).trim(),
        phone_number: String(phone).trim(),
      },

      callback_url: `${appUrl}/reservation/payment`,
    });

    /*
     * Vérification de la transaction créée.
     */
    if (!transaction?.id) {
      console.error(
        "FedaPay: transaction créée sans ID",
        transaction
      );

      return NextResponse.json(
        {
          error: "FedaPay n'a pas retourné d'identifiant de transaction",
        },
        {
          status: 500,
        }
      );
    }

    /*
     * Génération du token de paiement.
     *
     * Le SDK installé dans ton projet ne possède pas
     * Transaction.generateToken().
     *
     * On utilise donc directement l'API FedaPay.
     */
    const apiBaseUrl =
      environment === "live"
        ? "https://api.fedapay.com"
        : "https://sandbox-api.fedapay.com";

    const tokenResponse = await fetch(
      `${apiBaseUrl}/v1/transactions/${transaction.id}/token`,
      {
        method: "POST",

        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },

        cache: "no-store",
      }
    );

    const tokenData = await tokenResponse.json().catch(() => null);

    if (!tokenResponse.ok) {
      console.error(
        "FedaPay token error:",
        tokenResponse.status,
        tokenData
      );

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
     * FedaPay retourne normalement :
     *
     * {
     *   token: "...",
     *   url: "https://fpay.li/..."
     * }
     */
    const token = tokenData?.token;
    const paymentUrl = tokenData?.url;

    if (!token || !paymentUrl) {
      console.error(
        "Réponse FedaPay invalide:",
        tokenData
      );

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

    return NextResponse.json({
      success: true,
      transactionId: transaction.id,
      token,
      url: paymentUrl,
    });
  } catch (error) {
    console.error("FedaPay error:", error);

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
