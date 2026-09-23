import { NextResponse } from "next/server";

import { destroyAdminSession } from "@/lib/auth/admin-session";

export async function POST() {
  try {
    await destroyAdminSession();

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("ADMIN_LOGOUT_ERROR", error);

    return NextResponse.json(
      {
        success: false,
        message: "Impossible de se déconnecter.",
      },
      { status: 500 },
    );
  }
}