import { NextResponse } from "next/server";
import { z } from "zod";

export function validationError(error: z.ZodError) {
  return NextResponse.json(
    {
      success: false,
      message: "Données invalides.",
      errors: error.flatten(),
    },
    { status: 400 },
  );
}
