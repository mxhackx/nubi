import { z } from "zod";

import {
  optionalMediaIdSchema,
} from "./media";

export const createMenuSectionSchema = z.object({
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

  subtitle: z
    .string()
    .trim()
    .max(300)
    .optional(),

  number: z
    .string()
    .trim()
    .max(10)
    .optional(),

  intro: z
    .string()
    .trim()
    .max(2000)
    .optional(),

  mediaId: optionalMediaIdSchema,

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

export const updateMenuSectionSchema =
  createMenuSectionSchema.partial();

export const createMenuItemSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug invalide.",
    ),

  name: z
    .string()
    .trim()
    .min(1)
    .max(150),

  description: z
    .string()
    .trim()
    .max(1000)
    .optional(),

  details: z
    .string()
    .trim()
    .max(2000)
    .optional(),

  ingredients: z
    .array(z.string().trim().min(1).max(120))
    .max(40)
    .optional(),

  preparation: z
    .string()
    .trim()
    .max(2000)
    .optional(),

  note: z
    .string()
    .trim()
    .max(500)
    .optional(),

  // Absent tant que l'établissement n'a pas saisi de montant.
  price: z
    .number()
    .int()
    .nonnegative()
    .nullable()
    .optional(),

  currency: z
    .string()
    .trim()
    .length(3)
    .default("XOF"),

  mediaId: optionalMediaIdSchema,

  sectionId: z
    .string()
    .trim()
    .min(1),

  isAvailable: z
    .boolean()
    .default(true),

  position: z
    .number()
    .int()
    .min(0)
    .default(0),
});

export const updateMenuItemSchema =
  createMenuItemSchema.partial();