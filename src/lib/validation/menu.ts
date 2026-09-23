import { z } from "zod";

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
    .number()
    .int()
    .min(0)
    .optional(),

  image: z
    .string()
    .trim()
    .url()
    .optional(),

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

  price: z
    .number()
    .int()
    .nonnegative(),

  currency: z
    .string()
    .trim()
    .length(3)
    .default("XOF"),

  image: z
    .string()
    .trim()
    .url()
    .optional(),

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