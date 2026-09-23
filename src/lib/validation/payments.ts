import { z } from "zod";

export const createPaymentSchema = z.object({
  reservationId: z
    .string()
    .trim()
    .min(1),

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

  phone: z
    .string()
    .trim()
    .min(6)
    .max(30),
});
