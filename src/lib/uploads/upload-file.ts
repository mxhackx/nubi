import { put } from "@vercel/blob";
import type { UploadCategory } from "@/lib/validation/uploads";

function getExtension(filename: string, mimeType: string) {
  const extensionFromName = filename
    .split(".")
    .pop()
    ?.toLowerCase();

  if (
    extensionFromName &&
    /^[a-z0-9]+$/.test(extensionFromName)
  ) {
    return extensionFromName;
  }

  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    default:
      return "bin";
  }
}

export async function uploadImage({
  file,
  category,
}: {
  file: File;
  category: UploadCategory;
}) {
  const extension = getExtension(file.name, file.type);

  const pathname =
    `nubi/${category}/${crypto.randomUUID()}.${extension}`;

  const blob = await put(pathname, file, {
    access: "public",
    addRandomSuffix: false,
  });

  return {
    url: blob.url,
    pathname: blob.pathname,
  };
}