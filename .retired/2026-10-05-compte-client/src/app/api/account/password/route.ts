import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/require-user";

export async function PATCH(request: NextRequest) {
  try {
    const { user, response } = await requireUser();

    if (response) {
      return response;
    }

    const body = await request.json();

    const currentPassword =
      typeof body.currentPassword === "string"
        ? body.currentPassword
        : undefined;

    const newPassword =
      typeof body.newPassword === "string"
        ? body.newPassword
        : undefined;

    if (!newPassword) {
      return NextResponse.json(
        {
          success: false,
          message: "Nouveau mot de passe requis.",
        },
        { status: 400 },
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Le nouveau mot de passe doit contenir au moins 8 caractères.",
        },
        { status: 400 },
      );
    }

    if (newPassword.length > 128) {
      return NextResponse.json(
        {
          success: false,
          message: "Le nouveau mot de passe est trop long.",
        },
        { status: 400 },
      );
    }

    const currentUser = await prisma.user.findUnique({
      where: {
        id: user.id,
      },
      select: {
        id: true,
        passwordHash: true,
      },
    });

    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Utilisateur introuvable.",
        },
        { status: 404 },
      );
    }

    if (currentUser.passwordHash) {
      if (!currentPassword) {
        return NextResponse.json(
          {
            success: false,
            message: "Mot de passe actuel requis.",
          },
          { status: 400 },
        );
      }

      const validPassword = await bcrypt.compare(
        currentPassword,
        currentUser.passwordHash,
      );

      if (!validPassword) {
        return NextResponse.json(
          {
            success: false,
            message: "Mot de passe actuel incorrect.",
          },
          { status: 400 },
        );
      }
    }

    const passwordHash = await bcrypt.hash(
      newPassword,
      12,
    );

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        passwordHash,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Mot de passe mis à jour.",
    });
  } catch (error) {
    console.error("PATCH /api/account/password:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Impossible de modifier le mot de passe.",
      },
      { status: 500 },
    );
  }
}
