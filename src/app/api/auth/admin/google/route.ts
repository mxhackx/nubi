import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import {
  createAdminSession,
} from "@/lib/auth/admin-session";

const GOOGLE_AUTH_URL =
  "https://accounts.google.com/o/oauth2/v2/auth";

const GOOGLE_TOKEN_URL =
  "https://oauth2.googleapis.com/token";

const GOOGLE_USERINFO_URL =
  "https://www.googleapis.com/oauth2/v3/userinfo";

export async function GET(
  request: Request,
) {
  try {
    const url = new URL(request.url);

    const code = url.searchParams.get("code");

    const clientId =
      process.env.GOOGLE_CLIENT_ID;

    const clientSecret =
      process.env.GOOGLE_CLIENT_SECRET;

    const redirectUri =
      process.env.GOOGLE_ADMIN_REDIRECT_URI;

    if (
      !clientId ||
      !clientSecret ||
      !redirectUri
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Google OAuth admin n'est pas configuré.",
        },
        { status: 500 },
      );
    }

    /*
     * Démarrage OAuth.
     */

    if (!code) {
      const googleUrl =
        new URL(GOOGLE_AUTH_URL);

      googleUrl.searchParams.set(
        "client_id",
        clientId,
      );

      googleUrl.searchParams.set(
        "redirect_uri",
        redirectUri,
      );

      googleUrl.searchParams.set(
        "response_type",
        "code",
      );

      googleUrl.searchParams.set(
        "scope",
        "openid email profile",
      );

      googleUrl.searchParams.set(
        "prompt",
        "select_account",
      );

      return NextResponse.redirect(
        googleUrl,
      );
    }

    /*
     * Token Google.
     */

    const tokenResponse =
      await fetch(GOOGLE_TOKEN_URL, {
        method: "POST",
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          grant_type:
            "authorization_code",
          redirect_uri: redirectUri,
        }),
      });

    if (!tokenResponse.ok) {
      console.error(
        "GOOGLE_ADMIN_TOKEN_ERROR",
        await tokenResponse.text(),
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Authentification Google échouée.",
        },
        { status: 401 },
      );
    }

    const tokens =
      await tokenResponse.json();

    if (!tokens.access_token) {
      return NextResponse.json(
        {
          success: false,
          message: "Token Google manquant.",
        },
        { status: 401 },
      );
    }

    /*
     * Profil Google.
     */

    const profileResponse =
      await fetch(
        GOOGLE_USERINFO_URL,
        {
          headers: {
            Authorization:
              `Bearer ${tokens.access_token}`,
          },
        },
      );

    if (!profileResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Impossible de récupérer le profil Google.",
        },
        { status: 401 },
      );
    }

    const profile =
      await profileResponse.json();

    const googleId =
      typeof profile.sub === "string"
        ? profile.sub
        : null;

    const email =
      typeof profile.email === "string"
        ? profile.email
            .trim()
            .toLowerCase()
        : null;

    const emailVerified =
      profile.email_verified === true;

    if (
      !googleId ||
      !email ||
      !emailVerified
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Compte Google invalide.",
        },
        { status: 401 },
      );
    }

    /*
     * IMPORTANT :
     * contrairement à User,
     * Google ne crée PAS automatiquement
     * un Admin.
     *
     * L'admin doit déjà exister.
     */

    let admin =
      await prisma.admin.findUnique({
        where: {
          googleId,
        },
      });

    if (!admin) {
      admin =
        await prisma.admin.findUnique({
          where: {
            email,
          },
        });
    }

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Aucun compte administrateur associé à ce compte Google.",
        },
        { status: 403 },
      );
    }

    if (!admin.isActive) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Ce compte administrateur est désactivé.",
        },
        { status: 403 },
      );
    }

    /*
     * Liaison Google.
     */

    admin =
      await prisma.admin.update({
        where: {
          id: admin.id,
        },
        data: {
          googleId:
            admin.googleId ?? googleId,
          emailVerifiedAt:
            admin.emailVerifiedAt ??
            new Date(),
          lastLoginAt: new Date(),
        },
      });

    await createAdminSession({
      adminId: admin.id,
      email: admin.email,
    });

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";

    return NextResponse.redirect(
      new URL("/admin", appUrl),
    );
  } catch (error) {
    console.error(
      "ADMIN_GOOGLE_AUTH_ERROR",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Une erreur est survenue avec Google.",
      },
      { status: 500 },
    );
  }
}
