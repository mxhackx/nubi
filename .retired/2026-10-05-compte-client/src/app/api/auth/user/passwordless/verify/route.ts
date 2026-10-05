import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

import {
  hashPasswordlessCode,
} from "@/lib/auth/passwordless";

import {
  createUserSession,
} from "@/lib/auth/user-session";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const code =
      typeof body.code === "string"
        ? body.code.trim()
        : "";

    if (!email || !code) {
      return NextResponse.json(
        {
          success: false,
          message: "Email et code requis.",
        },
        { status: 400 }
      );
    }

    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        {
          success: false,
          message: "Code invalide.",
        },
        { status: 400 }
      );
    }

    const verification =
      await prisma.verificationCode.findFirst({
        where: {
          email,
          type: "USER_LOGIN",
          usedAt: null,
          expiresAt: {
            gt: new Date(),
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

    if (!verification) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Code invalide ou expiré.",
        },
        { status: 401 }
      );
    }

    /*
     * Protection brute-force.
     */

    if (verification.attempts >= 5) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Trop de tentatives. Demandez un nouveau code.",
        },
        { status: 429 }
      );
    }

    const codeHash =
      hashPasswordlessCode(code);

    if (
      codeHash !== verification.codeHash
    ) {
      await prisma.verificationCode.update({
        where: {
          id: verification.id,
        },
        data: {
          attempts: {
            increment: 1,
          },
        },
      });

      return NextResponse.json(
        {
          success: false,
          message: "Code incorrect.",
        },
        { status: 401 }
      );
    }

    /*
     * Le code est maintenant consommé.
     */

    await prisma.verificationCode.update({
      where: {
        id: verification.id,
      },
      data: {
        usedAt: new Date(),
      },
    });

    /*
     * Chercher le User.
     */

    let user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    /*
     * Aucun compte :
     * création automatique.
     */

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: email.split("@")[0],
          emailVerifiedAt: new Date(),
        },
      });
    } else {
      if (!user.isActive) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Ce compte est désactivé.",
          },
          { status: 403 }
        );
      }

      /*
       * Le fait d'avoir reçu le code sur
       * l'adresse prouve que l'email est contrôlé.
       */

      if (!user.emailVerifiedAt) {
        user = await prisma.user.update({
          where: {
            id: user.id,
          },
          data: {
            emailVerifiedAt: new Date(),
          },
        });
      }
    }

    /*
     * Créer la session.
     */

    await createUserSession({
      userId: user.id,
      email: user.email,
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
      },
    });
  } catch (error) {
    console.error(
      "PASSWORDLESS_VERIFY_ERROR",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Une erreur est survenue.",
      },
      { status: 500 }
    );
  }
}