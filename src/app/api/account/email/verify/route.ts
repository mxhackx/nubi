import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/require-user";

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

    const code =
      typeof body.code === "string"
        ? body.code.trim()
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

    if (!/^\d{6}$/.test(code)) {
      return NextResponse.json(
        {
          success: false,
          message: "Code invalide.",
        },
        { status: 400 },
      );
    }

    const verificationCode =
      await prisma.verificationCode.findFirst({
        where: {
          userId: user.id,
          email,
          type: "ACCOUNT_EMAIL_CHANGE",
          usedAt: null,
          expiresAt: {
            gt: new Date(),
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      });

    if (!verificationCode) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Code invalide ou expiré.",
        },
        { status: 400 },
      );
    }

    if (verificationCode.attempts >= 5) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Nombre maximal de tentatives atteint.",
        },
        { status: 429 },
      );
    }

    const codeHash = hashCode(code);

    if (codeHash !== verificationCode.codeHash) {
      await prisma.verificationCode.update({
        where: {
          id: verificationCode.id,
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
          message: "Code invalide.",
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

    if (
      existingUser &&
      existingUser.id !== user.id
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Cette adresse email est déjà utilisée.",
        },
        { status: 409 },
      );
    }

    const updatedUser =
      await prisma.$transaction(async (tx) => {
        await tx.verificationCode.update({
          where: {
            id: verificationCode.id,
          },
          data: {
            usedAt: new Date(),
          },
        });

        return tx.user.update({
          where: {
            id: user.id,
          },
          data: {
            email,
            emailVerifiedAt: new Date(),
          },
          select: {
            id: true,
            email: true,
            name: true,
            phone: true,
            emailVerifiedAt: true,
            isActive: true,
            createdAt: true,
            updatedAt: true,
          },
        });
      });

    return NextResponse.json({
      success: true,
      message: "Adresse email mise à jour.",
      user: updatedUser,
    });
  } catch (error) {
    console.error(
      "POST /api/account/email/verify:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Impossible de vérifier l'adresse email.",
      },
      { status: 500 },
    );
  }
}