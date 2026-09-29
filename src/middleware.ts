import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import {
  DEFAULT_LOCALE,
  LOCALE_HEADER,
  isLocale,
  type Locale,
} from "@/lib/nubi/i18n/config";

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

function withLocale(request: NextRequest, locale: Locale, url?: URL) {
  const headers = new Headers(request.headers);
  headers.set(LOCALE_HEADER, locale);

  /* Le layout racine ne reçoit pas les params du segment [locale] ;
     cet en-tête est le seul chemin par lequel il apprend la langue. */
  const init = { request: { headers } };

  return url
    ? NextResponse.rewrite(url, init)
    : NextResponse.next(init);
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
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

  /* Le français occupe les URLs nues : /carte est réécrit en interne sur
     /fr/carte, l'anglais /en/carte est servi tel quel. L'URL visible ne
     bouge pas, donc les liens partagés et le SEO restent propres. */
  const first = pathname.split("/")[1] ?? "";

  if (isLocale(first)) {
    return withLocale(request, first);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}`;

  return withLocale(request, DEFAULT_LOCALE, url);
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:ico|png|jpe?g|webp|gif|svg|ttf|woff2?|txt|xml|json|map|ico)$).*)",
  ],
};
