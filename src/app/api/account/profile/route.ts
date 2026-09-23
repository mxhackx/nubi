import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/require-user";

export async function PATCH(request: NextRequest) {
  try {
    const { user, response } = await requireUser();

    if (response) {
      return response;
    }

    const body = await request.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : undefined;

    const phone =
      typeof body.phone === "string"
        ? body.phone.trim()
        : undefined;

    if (name !== undefined && name.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "Le nom doit contenir au moins 2 caractères.",
        },
        { status: 400 },
      );
    }

    if (name !== undefined && name.length > 100) {
      return NextResponse.json(
        {
          success: false,
          message: "Le nom est trop long.",
        },
        { status: 400 },
      );
    }

    if (phone !== undefined && phone.length > 30) {
      return NextResponse.json(
        {
          success: false,
          message: "Le numéro de téléphone est trop long.",
        },
        { status: 400 },
      );
    }

    if (name === undefined && phone === undefined) {
      return NextResponse.json(
        {
          success: false,
          message: "Aucune donnée à modifier.",
        },
        { status: 400 },
      );
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        ...(name !== undefined && {
          name,
        }),

        ...(phone !== undefined && {
          phone: phone || null,
        }),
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

    return NextResponse.json({
      success: true,
      user: updatedUser,
    });
  } catch (error) {
    console.error("PATCH /api/account/profile:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Impossible de modifier le profil.",
      },
      { status: 500 },
    );
  }
}