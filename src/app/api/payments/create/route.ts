import { NextRequest, NextResponse } from "next/server";
import { FedaPay, Transaction } from "fedapay";

FedaPay.setApiKey(process.env.FEDAPAY_SECRET_KEY!);
FedaPay.setEnvironment(
  process.env.FEDAPAY_ENVIRONMENT === "live"
    ? "live"
    : "sandbox"
);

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

    if (!name || !email || !phone || !amount || !reservationId) {
      return NextResponse.json(
        { error: "Données manquantes" },
        { status: 400 }
      );
    }

    const transaction = await Transaction.create({
      description: `Réservation restaurant #${reservationId}`,

      amount,

      currency: {
        iso: "XOF",
      },

      customer: {
        firstname: name,
        email,
      },

      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/reservation/payment`,
    });

    const token = await Transaction.generateToken(
      transaction.id
    );

    return NextResponse.json({
      transactionId: transaction.id,
      token: token.token,
      url: token.url,
    });

  } catch (error) {
    console.error("FedaPay error:", error);

    return NextResponse.json(
      { error: "Impossible de créer le paiement" },
      { status: 500 }
    );
  }
}
