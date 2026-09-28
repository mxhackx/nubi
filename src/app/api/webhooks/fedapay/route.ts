import { NextRequest, NextResponse } from "next/server";
import { FedaPay, Transaction } from "fedapay";
import { prisma } from "@/lib/prisma";

const environment =
  process.env.FEDAPAY_ENVIRONMENT === "live"
    ? "live"
    : "sandbox";

/* Clé lue à la requête : un build sans FedaPay doit rester possible. */
function configureFedaPay() {
  const secretKey = process.env.FEDAPAY_SECRET_KEY;

  if (!secretKey) {
    throw new Error(
      "FEDAPAY_SECRET_KEY is not configured"
    );
  }

  FedaPay.setApiKey(secretKey);
  FedaPay.setEnvironment(environment);
}

export async function POST(
  req: NextRequest
) {
  try {
    configureFedaPay();

    /*
     * ---------------------------------------------------------
     * RÉCUPÉRATION DU PAYLOAD
     * ---------------------------------------------------------
     */

    const payload =
      await req.json();

    console.log(
      "FedaPay webhook reçu :",
      payload
    );

    /*
     * ---------------------------------------------------------
     * RÉCUPÉRATION DE L'ID DE TRANSACTION
     * ---------------------------------------------------------
     *
     * On accepte plusieurs formes possibles du payload.
     */

    const transactionId =
      payload?.entity?.id ??
      payload?.transaction?.id ??
      payload?.object?.id ??
      payload?.object_id;

    if (!transactionId) {
      console.error(
        "Webhook FedaPay : identifiant de transaction absent",
        payload
      );

      return NextResponse.json(
        {
          error:
            "Transaction ID manquant",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * RÉCUPÉRATION DE LA TRANSACTION CHEZ FEDAPAY
     * ---------------------------------------------------------
     *
     * Le payload reçu n'est pas considéré comme la source
     * définitive de vérité.
     */

    const transaction =
      await Transaction.retrieve(
        Number(transactionId)
      );

    if (!transaction?.id) {
      console.error(
        "Transaction FedaPay introuvable :",
        transactionId
      );

      return NextResponse.json(
        {
          error:
            "Transaction introuvable",
        },
        {
          status: 404,
        }
      );
    }

    const transactionIdString =
      String(transaction.id);

    console.log(
      "Transaction FedaPay :",
      transactionIdString,
      transaction.status
    );

    /*
     * ---------------------------------------------------------
     * RECHERCHE DE LA RÉSERVATION
     * ---------------------------------------------------------
     */

    const reservation =
      await prisma.reservation.findFirst({
        where: {
          fedapayTransactionId:
            transactionIdString,
        },
      });

    /*
     * Une transaction peut exister sans être liée
     * à une réservation NUBI.
     */

    if (!reservation) {
      console.warn(
        "Aucune réservation associée à la transaction :",
        transactionIdString
      );

      /*
       * On retourne 200 afin que FedaPay considère
       * le webhook comme correctement reçu.
       */

      return NextResponse.json(
        {
          received: true,
          message:
            "Aucune réservation associée",
        },
        {
          status: 200,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * VÉRIFICATION DE LA DEVISE
     * ---------------------------------------------------------
     */

    const reservationCurrency =
      String(
        reservation.currency
      ).toUpperCase();

    const transactionCurrency =
      String(
        transaction.currency?.iso ??
        transaction.currency ??
        ""
      ).toUpperCase();

    if (
      transactionCurrency &&
      transactionCurrency !==
        reservationCurrency
    ) {
      console.error(
        "Devise FedaPay différente de la réservation",
        {
          transactionId:
            transactionIdString,

          transactionCurrency,

          reservationCurrency,
        }
      );

      return NextResponse.json(
        {
          error:
            "Devise de transaction invalide",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * ---------------------------------------------------------
     * TRAITEMENT DU STATUT
     * ---------------------------------------------------------
     */

    switch (transaction.status) {
      /*
       * =======================================================
       * PAIEMENT APPROUVÉ
       * =======================================================
       */

      case "approved": {
        /*
         * Idempotence :
         *
         * Si le webhook est envoyé plusieurs fois,
         * on ne modifie rien inutilement.
         */

        if (
          reservation.paymentStatus ===
            "PAID" &&
          reservation.status ===
            "CONFIRMED"
        ) {
          console.log(
            `Paiement déjà traité : ${reservation.reference}`
          );

          return NextResponse.json(
            {
              received: true,

              message:
                "Paiement déjà traité",
            },
            {
              status: 200,
            }
          );
        }

        /*
         * -----------------------------------------------------
         * UNE RÉSERVATION ANNULÉE NE PEUT PAS ÊTRE RESSUSCITÉE
         * -----------------------------------------------------
         */

        if (
          reservation.status ===
          "CANCELLED"
        ) {
          console.warn(
            `Paiement approuvé pour une réservation annulée : ${reservation.reference}`
          );

          /*
           * Ici on ne marque surtout pas la réservation
           * comme CONFIRMED.
           *
           * Le paiement devra éventuellement être remboursé
           * manuellement ou automatiquement selon la logique
           * métier de NUBI.
           */

          return NextResponse.json(
            {
              received: true,

              message:
                "Réservation déjà annulée",
            },
            {
              status: 200,
            }
          );
        }

        /*
         * Une réservation terminée ou NO_SHOW ne doit pas
         * être transformée à nouveau en CONFIRMED.
         */

        if (
          reservation.status ===
            "COMPLETED" ||
          reservation.status ===
            "NO_SHOW"
        ) {
          console.warn(
            `Paiement approuvé pour une réservation déjà clôturée : ${reservation.reference}`
          );

          return NextResponse.json(
            {
              received: true,

              message:
                "Réservation déjà clôturée",
            },
            {
              status: 200,
            }
          );
        }

        /*
         * -----------------------------------------------------
         * VÉRIFICATION DU MONTANT
         * -----------------------------------------------------
         */

        const transactionAmount =
          Number(
            transaction.amount
          );

        if (
          !Number.isInteger(
            transactionAmount
          ) ||
          transactionAmount !==
            reservation.depositAmount
        ) {
          console.error(
            "Montant FedaPay différent du montant de la réservation",
            {
              transactionId:
                transactionIdString,

              transactionAmount,

              reservationAmount:
                reservation.depositAmount,
            }
          );

          return NextResponse.json(
            {
              error:
                "Montant de transaction invalide",
            },
            {
              status: 400,
            }
          );
        }

        /*
         * -----------------------------------------------------
         * CONFIRMATION
         * -----------------------------------------------------
         */

        await prisma.reservation.update({
          where: {
            id: reservation.id,
          },

          data: {
            paymentStatus:
              "PAID",

            status:
              "CONFIRMED",
          },
        });

        console.log(
          `Réservation ${reservation.reference} confirmée`
        );

        break;
      }

      /*
       * =======================================================
       * PAIEMENT REFUSÉ / ANNULÉ
       * =======================================================
       */

      case "declined":
      case "cancelled": {
        /*
         * Si le paiement est déjà payé, on évite de l'écraser
         * avec FAILED à cause d'un événement incohérent ou
         * d'un ancien événement reçu tardivement.
         */

        if (
          reservation.paymentStatus ===
          "PAID"
        ) {
          console.warn(
            `Événement ${transaction.status} reçu après paiement confirmé : ${reservation.reference}`
          );

          return NextResponse.json(
            {
              received: true,

              message:
                "Paiement déjà confirmé",
            },
            {
              status: 200,
            }
          );
        }

        await prisma.reservation.update({
          where: {
            id: reservation.id,
          },

          data: {
            paymentStatus:
              "FAILED",
          },
        });

        console.log(
          `Paiement échoué pour ${reservation.reference}`
        );

        break;
      }

      /*
       * =======================================================
       * REMBOURSEMENT
       * =======================================================
       */

      case "refunded": {
        await prisma.reservation.update({
          where: {
            id: reservation.id,
          },

          data: {
            paymentStatus:
              "REFUNDED",
          },
        });

        console.log(
          `Paiement remboursé pour ${reservation.reference}`
        );

        break;
      }

      /*
       * =======================================================
       * AUTRES STATUTS
       * =======================================================
       */

      default: {
        console.log(
          `Statut FedaPay non traité : ${transaction.status}`
        );

        break;
      }
    }

    /*
     * ---------------------------------------------------------
     * RÉPONSE FEDAPAY
     * ---------------------------------------------------------
     */

    return NextResponse.json(
      {
        received: true,
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error(
      "FedaPay webhook error:",
      error
    );

    return NextResponse.json(
      {
        error:
          "Webhook error",
      },
      {
        status: 500,
      }
    );
  }
}