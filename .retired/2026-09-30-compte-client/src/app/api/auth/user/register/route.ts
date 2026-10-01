import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { createUserSession } from "@/lib/auth/user-session";
import { clientIp, rateLimit, tooManyRequests } from "@/lib/security/rate-limit";

const MIN_PASSWORD_LENGTH = 8;

// POST /api/auth/user/register
//
// Crée le compte puis ouvre la session, comme la connexion :
// le visiteur arrive directement sur son espace.
export async function POST(request: Request) {
  try {
    const limited = rateLimit(`register:${clientIp(request)}`, {
      limit: 5,
      windowMs: 60 * 60 * 1000,
    });

    if (!limited.ok) {
      return tooManyRequests(limited.retryAfter);
    }

    const body = await request.json();

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    if (!name || !email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Nom, email et mot de passe requis.",
        },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Adresse email invalide.",
        },
        { status: 400 }
      );
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        {
          success: false,
          message: `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`,
        },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message: "Un compte existe déjà avec cette adresse email.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        passwordHash,
      },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
      },
    });

    await createUserSession({
      userId: user.id,
      email: user.email,
    });

    return NextResponse.json(
      {
        success: true,
        user,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("USER_REGISTER_ERROR", error);

    return NextResponse.json(
      {
        success: false,
        message: "Une erreur est survenue.",
      },
      { status: 500 }
    );
  }
}
