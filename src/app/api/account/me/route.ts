import { NextResponse } from "next/server";

import { requireUser } from "@/lib/auth/require-user";

export async function GET() {
  try {
    const { user, response } = await requireUser();

    if (response) {
      return response;
    }

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("GET /api/account/me:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Impossible de récupérer le compte.",
      },
      { status: 500 },
    );
  }
}
