import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/require-admin";

import { uploadMetadataSchema } from "@/lib/validation/uploads";
import { validateImageFile } from "@/lib/uploads/validate-file";
import { uploadImage } from "@/lib/uploads/upload-file";

export async function POST(request: NextRequest) {
  const { admin, response } = await requireAdmin();

  if (response) {
    return response;
  }

  try {
    const formData = await request.formData();

    const file = formData.get("file");
    const category = formData.get("category");
    const alt = formData.get("alt");

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          message: "Aucun fichier fourni.",
        },
        { status: 400 },
      );
    }

    const metadataResult = uploadMetadataSchema.safeParse({
      category,
      alt:
        typeof alt === "string" && alt.trim()
          ? alt
          : undefined,
    });

    if (!metadataResult.success) {
      return NextResponse.json(
        {
          message: "Données d'upload invalides.",
          errors: metadataResult.error.flatten(),
        },
        { status: 400 },
      );
    }

    try {
      validateImageFile(file);
    } catch (error) {
      if (!(error instanceof Error)) {
        throw error;
      }

      const messages: Record<string, string> = {
        INVALID_FILE: "Fichier invalide.",
        EMPTY_FILE: "Le fichier est vide.",
        FILE_TOO_LARGE:
          "Le fichier est trop volumineux. Taille maximale : 10 MB.",
        INVALID_FILE_TYPE:
          "Format non supporté. Utilisez JPEG, PNG, WEBP ou AVIF.",
      };

      return NextResponse.json(
        {
          message:
            messages[error.message] ??
            "Fichier invalide.",
        },
        { status: 400 },
      );
    }

    const blob = await uploadImage({
      file,
      category: metadataResult.data.category,
    });

    const media = await prisma.media.create({
      data: {
        url: blob.url,
        pathname: blob.pathname,
        filename: file.name,
        mimeType: file.type,
        size: file.size,
        alt: metadataResult.data.alt ?? null,
        type: "IMAGE",
        uploadedById: admin.id,
      },
    });

    return NextResponse.json(
      {
        media: {
          id: media.id,
          url: media.url,
          pathname: media.pathname,
          filename: media.filename,
          mimeType: media.mimeType,
          size: media.size,
          width: media.width,
          height: media.height,
          alt: media.alt,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("UPLOAD_ERROR", error);

    return NextResponse.json(
      {
        message: "Une erreur est survenue pendant l'upload.",
      },
      { status: 500 },
    );
  }
}
