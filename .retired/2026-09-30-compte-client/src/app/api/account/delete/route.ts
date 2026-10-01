import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { destroyUserSession } from "@/lib/auth/user-session";
import { requireUser } from "@/lib/auth/require-user";

export async function DELETE() {
  try {
    const { user, response } = await requireUser();

    if (response) {
      return response;
    }

    const anonymizedEmail = `deleted-${user.id}@deleted.nubi`;

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: {
          id: user.id,
        },
        data: {
          email: anonymizedEmail,
          name: "Compte supprimé",
          phone: null,
          passwordHash: null,
          googleId: null,
          emailVerifiedAt: null,
          isActive: false,
        },
      });

      await tx.verificationCode.updateMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
        data: {
          usedAt: new Date(),
        },
      });
    });

    await destroyUserSession();

    return NextResponse.json({
      success: true,
      message: "Compte supprimé.",
    });
  } catch (error) {
    console.error("DELETE /api/account/delete:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Impossible de supprimer le compte.",
      },
      { status: 500 },
    );
  }
}