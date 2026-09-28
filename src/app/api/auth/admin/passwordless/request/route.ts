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
    const limited = rateLimit(`admin-code:${clientIp(request)}`, {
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
        { status: 400 },
      );
    }

    const admin = await prisma.admin.findUnique({
      where: {
        email,
      },
    });

    /*
     * Pour un admin, on ne crée jamais
     * automatiquement un compte.
     */

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Compte administrateur introuvable.",
        },
        { status: 404 },
      );
    }

    if (!admin.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "Ce compte est désactivé.",
        },
        { status: 403 },
      );
    }

    /*
     * Invalider les anciens codes.
     */

    await prisma.verificationCode.updateMany({
      where: {
        email,
        type: "ADMIN_LOGIN",
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    });

    const code = generatePasswordlessCode();

    const codeHash = hashPasswordlessCode(code);

    const expiresAt = new Date(
      Date.now() + 10 * 60 * 1000,
    );

    await prisma.verificationCode.create({
      data: {
        email,
        codeHash,
        type: "ADMIN_LOGIN",
        adminId: admin.id,
        expiresAt,
      },
    });

    await sendPasswordlessCode(
      email,
      code,
    );

    return NextResponse.json({
      success: true,
      message: "Un code de connexion a été envoyé.",
    });
  } catch (error) {
    console.error(
      "ADMIN_PASSWORDLESS_REQUEST_ERROR",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message: "Impossible d'envoyer le code.",
      },
      { status: 500 },
    );
  }
}