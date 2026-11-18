import { z } from "zod";

const mediaIdSchema = z
  .string()
  .trim()
  .min(1, "Identifiant média invalide.");

export const optionalMediaIdSchema =
  mediaIdSchema.optional();

export const nullableMediaIdSchema =
  mediaIdSchema.nullable().optional();
