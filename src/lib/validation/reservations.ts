import { z } from "zod";

const reservationSpaceSchema = z.enum([
  "TERRASSE",
  "RESTAURANT",
  "BOITE",
]);

const timeSchema = z
  .string()
  .regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    "Heure invalide. Format attendu : HH:mm.",
  );

const phoneSchema = z
  .string()
  .trim()
  .min(6, "Numéro de téléphone invalide.")
  .max(30);

export const createReservationSchema = z.object({
  date: z.coerce.date(),

  time: timeSchema,

  space: reservationSpaceSchema,

  guests: z
    .number()
    .int()
    .min(1)
    .max(20),

  name: z
    .string()
    .trim()
    .min(2)
    .max(100),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .email(),

  telephone: phoneSchema,

  occasion: z
    .string()
    .trim()
    .max(100)
    .optional(),

  notes: z
    .string()
    .trim()
    .max(1000)
    .optional(),
});

export const updateReservationSchema = z.object({
  date: z.coerce.date().optional(),

  time: timeSchema.optional(),

  space: reservationSpaceSchema.optional(),

  guests: z
    .number()
    .int()
    .min(1)
    .max(20)
    .optional(),

  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .optional(),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .optional(),

  telephone: phoneSchema.optional(),

  occasion: z
    .string()
    .trim()
    .max(100)
    .nullable()
    .optional(),

  notes: z
    .string()
    .trim()
    .max(1000)
    .nullable()
    .optional(),

  status: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "CANCELLED",
      "COMPLETED",
      "NO_SHOW",
    ])
    .optional(),

  paymentStatus: z
    .enum([
      "PENDING",
      "PAID",
      "FAILED",
      "REFUNDED",
    ])
    .optional(),
});

export const availabilitySchema = z.object({
  date: z.coerce.date(),

  space: reservationSpaceSchema,

  guests: z
    .number()
    .int()
    .min(1)
    .max(20),
});

export const reservationIdSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1),
});
