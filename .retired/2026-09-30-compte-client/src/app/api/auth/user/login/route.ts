import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { createUserSession } from "@/lib/auth/user-session";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";
import {
  clearFailedLogins,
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
        { status: 400 }
      );
    }

    const limited = rateLimit(`user-login:${clientIp(request)}`, {
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });

    if (!limited.ok) {
      return tooManyRequests(limited.retryAfter);
    }

    const lockout = await getLockout("USER", email);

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

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (
      !user ||
      !user.isActive ||
      !user.passwordHash
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Email ou mot de passe incorrect.",
        },
        { status: 401 }
      );
    }

    const passwordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!passwordValid) {
      await registerFailedLogin("USER", email);

      return NextResponse.json(
        {
          success: false,
          message: "Email ou mot de passe incorrect.",
        },
        { status: 401 }
      );
    }

    await clearFailedLogins("USER", user.id);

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
    console.error("USER_LOGIN_ERROR", error);

    return NextResponse.json(
      {
        success: false,
        message: "Une erreur est survenue.",
      },
      { status: 500 }
    );
  }
}