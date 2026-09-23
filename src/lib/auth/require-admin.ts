import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth/admin-session";

export async function requireAdmin() {
  const session = await getAdminSession();

  if (!session) {
    return {
      admin: null,
      response: NextResponse.json(
        {
          success: false,
          message: "Authentification requise.",
        },
        { status: 401 },
      ),
    };
  }

  const admin = await prisma.admin.findUnique({
    where: {
      id: session.adminId,
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      isActive: true,
      emailVerifiedAt: true,
    },
  });

  if (!admin) {
    return {
      admin: null,
      response: NextResponse.json(
        {
          success: false,
          message: "Administrateur introuvable.",
        },
        { status: 401 },
      ),
    };
  }

  if (!admin.isActive) {
    return {
      admin: null,
      response: NextResponse.json(
        {
          success: false,
          message: "Compte administrateur désactivé.",
        },
        { status: 403 },
      ),
    };
  }

  return {
    admin,
    response: null,
  };
}