import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

import {
  generatePasswordlessCode,
  hashPasswordlessCode,
} from "@/lib/auth/passwordless";

import {
  sendPasswordlessCode,
} from "@/lib/email/send-passwordless-code";

import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    const limited = rateLimit(`user-code:${clientIp(request)}`, {
      limit: 3,
      windowMs: 10 * 60 * 1000,
    });

    if (!limited.ok) {
      return tooManyRequests(limited.retryAfter);
    }

    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Email requis.",
        },
        { status: 400 }
      );
    }

    /*
     * Supprimer les anciens codes non utilisés
     * de cette adresse.
     */

    await prisma.verificationCode.deleteMany({
      where: {
        email,
        type: "USER_LOGIN",
        usedAt: null,
      },
    });

    /*
     * Génération du code.
     */

    const code = generatePasswordlessCode();

    const codeHash =
      hashPasswordlessCode(code);

    const expiresAt = new Date(
      Date.now() + 10 * 60 * 1000
    );

    /*
     * Vérifier si le User existe.
     *
     * Il peut ne pas exister :
     * le passwordless peut créer le compte.
     */

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (user && !user.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "Ce compte est désactivé.",
        },
        { status: 403 }
      );
    }

    await prisma.verificationCode.create({
      data: {
        email,
        codeHash,
        type: "USER_LOGIN",
        userId: user?.id,
        expiresAt,
      },
    });

    await sendPasswordlessCode(
      email,
      code
    );

    return NextResponse.json({
      success: true,
      message:
        "Si cette adresse est valide, un code a été envoyé.",
    });
  } catch (error) {
    console.error(
      "PASSWORDLESS_REQUEST_ERROR",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Impossible d'envoyer le code.",
      },
      { status: 500 }
    );
  }
}