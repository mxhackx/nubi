import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getUserSession } from "@/lib/auth/user-session";

export async function requireUser() {
  const session = await getUserSession();

  if (!session) {
    return {
      user: null,
      response: NextResponse.json(
        {
          success: false,
          message: "Authentification requise.",
        },
        { status: 401 },
      ),
    };
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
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

  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        {
          success: false,
          message: "Utilisateur introuvable.",
        },
        { status: 401 },
      ),
    };
  }

  if (!user.isActive) {
    return {
      user: null,
      response: NextResponse.json(
        {
          success: false,
          message: "Compte désactivé.",
        },
        { status: 403 },
      ),
    };
  }

  return {
    user,
    response: null,
  };
}
