import { z } from "zod";

import {
  optionalMediaIdSchema,
} from "./media";

const newsStatusSchema = z.enum([
  "DRAFT",
  "PUBLISHED",
  "ARCHIVED",
]);

export const createNewsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .max(200),

  slug: z
    .string()
    .trim()
    .min(1)
    .max(200)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug invalide.",
    ),

  excerpt: z
    .string()
    .trim()
    .max(500)
    .optional(),

  content: z
    .string()
    .trim()
    .min(1),

  mediaId: optionalMediaIdSchema,

  eventStartAt: z
    .coerce
    .date()
    .optional(),

  eventEndAt: z
    .coerce
    .date()
    .optional(),

  text: z
    .record(z.string(), z.unknown())
    .optional(),

  status: newsStatusSchema.default("DRAFT"),

  spaceId: z
    .string()
    .trim()
    .min(1)
    .nullable()
    .optional(),
});

export const updateNewsSchema =
  createNewsSchema.partial();

export const publishNewsSchema = z.object({
  published: z.boolean(),
});