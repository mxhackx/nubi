import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Adresse email invalide.");

const passwordSchema = z
  .string()
  .min(1, "Mot de passe requis.");

const codeSchema = z
  .string()
  .regex(/^\d{6}$/, "Le code doit contenir exactement 6 chiffres.");

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const passwordlessRequestSchema = z.object({
  email: emailSchema,
});

export const passwordlessVerifySchema = z.object({
  email: emailSchema,
  code: codeSchema,
});

export const googleCallbackSchema = z.object({
  code: z.string().min(1, "Code OAuth manquant."),
  state: z.string().optional(),
});
