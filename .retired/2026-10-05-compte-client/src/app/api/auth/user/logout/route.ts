import { NextResponse } from "next/server";

import { destroyUserSession } from "@/lib/auth/user-session";

export async function POST() {
  try {
    await destroyUserSession();

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("USER_LOGOUT_ERROR", error);

    return NextResponse.json(
      {
        success: false,
        message: "Impossible de se déconnecter.",
      },
      { status: 500 }
    );
  }
}