import { z } from "zod";

export const createContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(100),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Adresse email invalide."),

  phone: z
    .string()
    .trim()
    .min(6)
    .max(30)
    .optional(),

  message: z
    .string()
    .trim()
    .min(1, "Le message est requis.")
    .max(5000),
});

export const updateContactSchema = z.object({
  status: z.enum([
    "NEW",
    "READ",
    "REPLIED",
    "ARCHIVED",
  ]),
});