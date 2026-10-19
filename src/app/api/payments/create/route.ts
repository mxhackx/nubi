import { NextRequest, NextResponse } from "next/server";
import { FedaPay, Transaction } from "fedapay";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";

const environment =
  process.env.FEDAPAY_ENVIRONMENT === "live"
    ? "live"
    : "sandbox";

/* Un lancateur de caisse est une porte publique : sans frein, un script peut
   aligner mille transactions FedaPay et faire exploser le journal de
   l'établissement. Deux fenêtres, pas une : l'IP attrape le balayage,
   la référence attrape celui qui réessaie la même table en boucle. */
const LAUNCH_PER_IP = { limit: 12, windowMs: 15 * 60 * 1000 };
const LAUNCH_PER_RESERVATION = { limit: 5, windowMs: 15 * 60 * 1000 };

/* Le compte NUBI n'a pas d'e-mail réel : `POST /api/reservations` en compose
   un à partir du téléphone, dans un domaine `.invalid` que le RFC 2606
   déclare inadressable. Il ne faut surtout pas l'envoyer à FedaPay — le
   prestataire refuserait ou promettrait un reçu impossible. La caisse
   s'identifie alors par le téléphone, ce qui est exactement le régime de
   NUBI. */
function isSyntheticEmail(email: string) {
  return (
    !email.includes("@") ||
    email.endsWith(".invalid") ||
    email.includes("@localhost")
  );
}

/* FedaPay est un acquéreur béninois et son checkout envoie le code de
   confirmation au numéro local : ses exemples d'API donnent `0190890767`,
   jamais `+2290190890767`. Le site stocke lui le numéro en E.164 (saisi par
   `PhoneInput`), donc on le ramène à la forme que la caisse attend — en
   gardant tels les numéros d'un autre pays, qu'on ne devinera pas. */
function toCheckoutPhone(value: string) {
  const digits = value.replace(/\D/g, "");

  if (digits.startsWith("229") && /^01\d{8}$/.test(digits.slice(3))) {
    return digits.slice(3);
  }

  return digits;
}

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
    const body = await req.json().catch(() => null);

    const { reservationId } = body ?? {};

    /*
     * ---------------------------------------------------------
     * VALIDATION
     * ---------------------------------------------------------
     *
     * Un seul champ vient du frontend : l'identifiant de la
     * réservation. Tout le reste — nom, téléphone, e-mail, montant,
     * devise — se relit dans la base.
     */

    if (typeof reservationId !== "string" || !reservationId.trim()) {
      return NextResponse.json(
        {
          error: "Réservation manquante",
        },
        {
          status: 400,
        }
      );
    }

    const id = reservationId.trim();

    /*
     * ---------------------------------------------------------
     * FREIN
     * ---------------------------------------------------------
     */

    const perIp = rateLimit(`paiement:ip:${clientIp(req)}`, LAUNCH_PER_IP);

    if (!perIp.ok) {
      return tooManyRequests(perIp.retryAfter);
    }

    const perReservation = rateLimit(
      `paiement:reservation:${id}`,
      LAUNCH_PER_RESERVATION
    );

    if (!perReservation.ok) {
      return tooManyRequests(perReservation.retryAfter);
    }

    const { appUrl, secretKey } = configureFedaPay();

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
        include: {
          spaceRelation: true,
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

    let amount = reservation.depositAmount;

    /*
     * Les lignes nées avant la loi du 2026-10-19 portent un acompte à 0 :
     * le site affichait dix mille francs, la base enregistrait zéro, et la
     * caisse aurait refusé. Une table sans prix en base reprend le prix de
     * SON espace — jamais un chiffre inventé dans cette route — et la ligne
     * est corrigée au passage.
     */

    if (!Number.isInteger(amount) || amount <= 0) {
      const spacePrice =
        reservation.spaceRelation?.depositAmount ?? 0;

      if (Number.isInteger(spacePrice) && spacePrice > 0) {
        amount = spacePrice;

        await prisma.reservation.update({
          where: {
            id: reservation.id,
          },
          data: {
            depositAmount: spacePrice,
          },
        });
      } else {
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
     * CLIENT FEDAPAY
     * ---------------------------------------------------------
     *
     * Le client se relit sur la réservation, jamais dans la requête :
     * un visiteur ne peut pas payer « à la place de » quelqu'un d'autre
     * en changeant le nom du corps de la requête.
     *
     * FedaPay attend un prénom et un canal de contact. L'adresse
     * synthétique `.invalid` de NUBI reste à la maison ; le téléphone
     * part, sans le `+` que le prestataire ne parse pas.
     */

    const phoneNumber = toCheckoutPhone(
      reservation.telephone
    );

    const customer: {
      firstname: string;
      phone_number: string;
      email?: string;
    } = {
      firstname: reservation.name,
      phone_number: phoneNumber,
    };

    if (!isSyntheticEmail(reservation.email)) {
      customer.email = reservation.email;
    }

    if (!customer.phone_number && !customer.email) {
      return NextResponse.json(
        {
          error:
            "La réservation n'a ni téléphone exploitable ni e-mail pour la caisse",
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

      customer,

      /* La référence NUBI voyage dans l'URL de retour : la page qui
         accueille le visiteur après la caisse relit le statut en base à
         partir de ce jeton, et ne croit rien de ce que FedaPay ajoute
         à la query. */
      callback_url:
        `${appUrl}/reservation/payment?reference=` +
        encodeURIComponent(reservation.reference),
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