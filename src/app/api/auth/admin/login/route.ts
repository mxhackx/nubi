import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { createAdminSession } from "@/lib/auth/admin-session";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";
import {
  getLockout,
  registerFailedLogin,
} from "@/lib/security/login-lock";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Email et mot de passe requis.",
        },
        { status: 400 },
      );
    }

    const limited = rateLimit(`admin-login:${clientIp(request)}`, {
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });

    if (!limited.ok) {
      return tooManyRequests(limited.retryAfter);
    }

    const lockout = await getLockout("ADMIN", email);

    if (lockout.locked) {
      return NextResponse.json(
        {
          success: false,
          message: `Compte temporairement verrouillé. Réessayez dans ${Math.ceil(
            lockout.retryAfter / 60
          )} minutes.`,
        },
        { status: 423 }
      );
    }

    const admin = await prisma.admin.findUnique({
      where: {
        email,
      },
    });

    if (
      !admin ||
      !admin.isActive ||
      !admin.passwordHash
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Email ou mot de passe incorrect.",
        },
        { status: 401 },
      );
    }

    const passwordValid = await bcrypt.compare(
      password,
      admin.passwordHash,
    );

    if (!passwordValid) {
      const locked = await registerFailedLogin("ADMIN", email);

      return NextResponse.json(
        {
          success: false,
          message: locked
            ? "Trop de tentatives : ce compte administrateur est verrouillé quinze minutes."
            : "Email ou mot de passe incorrect.",
        },
        { status: 401 },
      );
    }

    await prisma.admin.update({
      where: {
        id: admin.id,
      },
      data: {
        lastLoginAt: new Date(),
        failedLoginAttempts: 0,
        lockedUntil: null,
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
    console.error("ADMIN_LOGIN_ERROR", error);

    return NextResponse.json(
      {
        success: false,
        message: "Une erreur est survenue.",
      },
      { status: 500 },
    );
  }
}
