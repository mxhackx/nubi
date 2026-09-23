import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/require-user";
import { sendEmailChangeCode } from "@/lib/email/send-email-change-code";

function generateCode(): string {
  return crypto
    .randomInt(0, 1_000_000)
    .toString()
    .padStart(6, "0");
}

function hashCode(code: string): string {
  return crypto
    .createHash("sha256")
    .update(code)
    .digest("hex");
}

export async function POST(request: NextRequest) {
  try {
    const { user, response } = await requireUser();

    if (response) {
      return response;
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
          message: "Adresse email requise.",
        },
        { status: 400 },
      );
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Adresse email invalide.",
        },
        { status: 400 },
      );
    }

    if (email === user.email.toLowerCase()) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Cette adresse email est déjà associée à votre compte.",
        },
        { status: 400 },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Cette adresse email est déjà utilisée.",
        },
        { status: 409 },
      );
    }

    const code = generateCode();
    const codeHash = hashCode(code);

    await prisma.verificationCode.updateMany({
      where: {
        userId: user.id,
        type: "ACCOUNT_EMAIL_CHANGE",
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    });

    await prisma.verificationCode.create({
      data: {
        email,
        codeHash,
        type: "ACCOUNT_EMAIL_CHANGE",
        userId: user.id,
        expiresAt: new Date(
          Date.now() + 10 * 60 * 1000,
        ),
      },
    });

    await sendEmailChangeCode({
      email,
      code,
    });

    return NextResponse.json({
      success: true,
      message:
        "Un code de confirmation a été envoyé à cette adresse email.",
    });
  } catch (error) {
    console.error(
      "POST /api/account/email/request:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Impossible d'envoyer le code de confirmation.",
      },
      { status: 500 },
    );
  }
}