import { z } from "zod";

import {
  optionalMediaIdSchema,
} from "./media";

const spaceTypeSchema = z.enum([
  "TERRASSE",
  "RESTAURANT",
  "BOITE",
]);

export const createSpaceSchema = z.object({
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
    .max(100),

  type: spaceTypeSchema,

  description: z
    .string()
    .trim()
    .max(2000)
    .optional(),

  mediaId: optionalMediaIdSchema,

  location: z
    .string()
    .trim()
    .max(500)
    .optional(),

  capacity: z
    .number()
    .int()
    .min(1)
    .max(1000),

  /* L'acompte de l'espace, en francs CFA. Zéro = « aucune avance »,
     valeur légale ; le plafond est la règle de `validation/deposit`. */
  depositAmount: z
    .number()
    .int()
    .min(0)
    .max(10_000_000)
    .default(10_000),

  position: z
    .number()
    .int()
    .min(0)
    .default(0),

  isActive: z
    .boolean()
    .default(true),
});

export const updateSpaceSchema =
  createSpaceSchema.partial();