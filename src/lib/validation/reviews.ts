import { z } from "zod";

export const createReviewSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100),

  rating: z
    .number()
    .int()
    .min(1)
    .max(5),

  title: z
    .string()
    .trim()
    .max(200)
    .optional(),

  content: z
    .string()
    .trim()
    .min(1)
    .max(5000),

  image: z
    .string()
    .trim()
    .url()
    .optional(),

  spaceId: z
    .string()
    .trim()
    .min(1)
    .nullable()
    .optional(),
});

export const updateReviewSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .optional(),

  rating: z
    .number()
    .int()
    .min(1)
    .max(5)
    .optional(),

  title: z
    .string()
    .trim()
    .max(200)
    .nullable()
    .optional(),

  content: z
    .string()
    .trim()
    .min(1)
    .max(5000)
    .optional(),

  image: z
    .string()
    .trim()
    .url()
    .nullable()
    .optional(),

  spaceId: z
    .string()
    .trim()
    .min(1)
    .nullable()
    .optional(),

  status: z.enum([
    "PENDING",
    "PUBLISHED",
    "HIDDEN",
  ]).optional(),
});

export const publishReviewSchema = z.object({
  published: z.boolean(),
});