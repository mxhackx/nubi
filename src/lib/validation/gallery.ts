import { z } from "zod";

import {
  optionalMediaIdSchema,
} from "./media";

export const createGalleryAlbumSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug invalide.",
    ),

  title: z
    .string()
    .trim()
    .min(1)
    .max(150),

  description: z
    .string()
    .trim()
    .max(1000)
    .optional(),

  coverMediaId: optionalMediaIdSchema,

  position: z
    .number()
    .int()
    .min(0)
    .default(0),

  isActive: z
    .boolean()
    .default(true),

  spaceId: z
    .string()
    .trim()
    .min(1),
});

export const updateGalleryAlbumSchema =
  createGalleryAlbumSchema.partial();

export const createGalleryImageSchema = z.object({
  mediaId: z
    .string()
    .trim()
    .min(1, "Média requis."),

  alt: z
    .string()
    .trim()
    .max(300)
    .optional(),

  caption: z
    .string()
    .trim()
    .max(500)
    .optional(),

  position: z
    .number()
    .int()
    .min(0)
    .default(0),

  isActive: z
    .boolean()
    .default(true),

  albumId: z
    .string()
    .trim()
    .min(1),
});

export const updateGalleryImageSchema =
  createGalleryImageSchema.partial();