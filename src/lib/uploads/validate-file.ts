import { z } from "zod";
import { fileTypeFromBuffer } from "file-type";

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

type AllowedImageType =
  (typeof ALLOWED_IMAGE_TYPES)[number];

const allowedImageTypeSchema =
  z.enum(ALLOWED_IMAGE_TYPES);

const MIME_TO_EXTENSIONS: Record<
  AllowedImageType,
  string[]
> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "image/avif": ["avif"],
};

function isAllowedImageType(
  value: string,
): value is AllowedImageType {
  return ALLOWED_IMAGE_TYPES.includes(
    value as AllowedImageType,
  );
}

export async function validateImageFile(
  file: File,
) {
  if (!(file instanceof File)) {
    throw new Error("INVALID_FILE");
  }

  if (file.size <= 0) {
    throw new Error("EMPTY_FILE");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("FILE_TOO_LARGE");
  }

  const declaredTypeResult =
    allowedImageTypeSchema.safeParse(file.type);

  if (!declaredTypeResult.success) {
    throw new Error("INVALID_FILE_TYPE");
  }

  const buffer = Buffer.from(
    await file.arrayBuffer(),
  );

  const detectedType =
    await fileTypeFromBuffer(buffer);

  if (!detectedType) {
    throw new Error("INVALID_FILE_CONTENT");
  }

  const detectedMimeType = detectedType.mime;

  if (!isAllowedImageType(detectedMimeType)) {
    throw new Error("INVALID_FILE_CONTENT");
  }

  if (detectedMimeType !== file.type) {
    throw new Error("FILE_TYPE_MISMATCH");
  }

  const allowedExtensions =
    MIME_TO_EXTENSIONS[detectedMimeType];

  if (
    !allowedExtensions.includes(
      detectedType.ext,
    )
  ) {
    throw new Error("FILE_EXTENSION_MISMATCH");
  }

  return {
    size: file.size,
    mimeType: detectedMimeType,
    extension: detectedType.ext,
  };
}