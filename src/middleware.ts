import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const ADMIN_COOKIE = "nubi_admin_session";

/* Le back-office est rendu côté client : cette porte ne remplace pas les
   gardes des routes /api, elle évite d'afficher le squelette admin — et
   ses données — à un visiteur sans session. */
async function hasAdminSession(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const secret = process.env.AUTH_SECRET;

  if (!token || !secret) {
    return false;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    return typeof payload.adminId === "string";
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdmin = await hasAdminSession(request);

  if (pathname === "/admin/login") {
    return isAdmin
      ? NextResponse.redirect(new URL("/admin", request.url))
      : NextResponse.next();
  }

  if (!isAdmin) {
    const login = new URL("/admin/login", request.url);

    if (pathname !== "/admin") {
      login.searchParams.set("next", pathname);
    }

    return NextResponse.redirect(login);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
