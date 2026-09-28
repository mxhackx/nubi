import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";
import { deleteBlob } from "@/lib/uploads/blob";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function DELETE(
  _request: Request,
  context: RouteContext,
) {
  const { response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const { id } = await context.params;

    const media = await prisma.media.findUnique({
      where: { id },
    });

    if (!media) {
      return NextResponse.json(
        {
          message: "Média introuvable.",
        },
        { status: 404 },
      );
    }

    await deleteBlob(media.pathname);

    await prisma.media.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Média supprimé.",
    });
  } catch (error) {
    console.error("DELETE_MEDIA_ERROR", error);

    return NextResponse.json(
      {
        message: "Impossible de supprimer le média.",
      },
      { status: 500 },
    );
  }
}
