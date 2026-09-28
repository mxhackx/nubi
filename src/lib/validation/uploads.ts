import { z } from "zod";

export const uploadCategorySchema = z.enum([
  "news",
  "reviews",
  "spaces",
  "menu-sections",
  "menu-items",
  "gallery-albums",
  "gallery-images",
]);

export type UploadCategory = z.infer<
  typeof uploadCategorySchema
>;

export const uploadMetadataSchema = z.object({
  category: uploadCategorySchema,

  alt: z
    .string()
    .trim()
    .max(500, "Le texte alternatif est trop long.")
    .optional()
    .transform((value) => value || undefined),
});

export type UploadMetadata = z.infer<
  typeof uploadMetadataSchema
>;