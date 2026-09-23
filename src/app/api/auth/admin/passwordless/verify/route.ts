import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

import {
  hashPasswordlessCode,
} from "@/lib/auth/passwordless";

import {
  createAdminSession,
} from "@/lib/auth/admin-session";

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

    const verification =
      await prisma.verificationCode.findFirst({
        where: {
          email,
          type: "ADMIN_LOGIN",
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
          message: "Code invalide ou expiré.",
        },
        { status: 401 },
      );
    }

    if (verification.attempts >= 5) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Trop de tentatives. Demandez un nouveau code.",
        },
        { status: 429 },
      );
    }

    const codeHash =
      hashPasswordlessCode(code);

    if (codeHash !== verification.codeHash) {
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
        { status: 401 },
      );
    }

    /*
     * Consommer le code.
     */

    await prisma.verificationCode.update({
      where: {
        id: verification.id,
      },
      data: {
        usedAt: new Date(),
      },
    });

    const admin = await prisma.admin.findUnique({
      where: {
        email,
      },
    });

    if (!admin || !admin.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "Compte administrateur invalide.",
        },
        { status: 403 },
      );
    }

    await prisma.admin.update({
      where: {
        id: admin.id,
      },
      data: {
        lastLoginAt: new Date(),
      },
    });

    await createAdminSession({
      adminId: admin.id,
      email: admin.email,
    });

    return NextResponse.json({
      success: true,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        phone: admin.phone,
      },
    });
  } catch (error) {
    console.error(
      "ADMIN_PASSWORDLESS_VERIFY_ERROR",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message: "Une erreur est survenue.",
      },
      { status: 500 },
    );
  }
}