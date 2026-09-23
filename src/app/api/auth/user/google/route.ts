import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import {
  createUserSession,
} from "@/lib/auth/user-session";

const GOOGLE_AUTH_URL =
  "https://accounts.google.com/o/oauth2/v2/auth";

const GOOGLE_TOKEN_URL =
  "https://oauth2.googleapis.com/token";

const GOOGLE_USERINFO_URL =
  "https://www.googleapis.com/oauth2/v3/userinfo";

export async function GET(
  request: Request
) {
  try {
    const url = new URL(request.url);

    const code = url.searchParams.get("code");

    const clientId =
      process.env.GOOGLE_CLIENT_ID;

    const clientSecret =
      process.env.GOOGLE_CLIENT_SECRET;

    const redirectUri =
      process.env.GOOGLE_REDIRECT_URI;

    if (
      !clientId ||
      !clientSecret ||
      !redirectUri
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Google OAuth n'est pas configuré.",
        },
        { status: 500 }
      );
    }

    /*
     * Aucun code :
     * démarrer OAuth Google.
     */

    if (!code) {
      const googleUrl =
        new URL(GOOGLE_AUTH_URL);

      googleUrl.searchParams.set(
        "client_id",
        clientId
      );

      googleUrl.searchParams.set(
        "redirect_uri",
        redirectUri
      );

      googleUrl.searchParams.set(
        "response_type",
        "code"
      );

      googleUrl.searchParams.set(
        "scope",
        "openid email profile"
      );

      googleUrl.searchParams.set(
        "prompt",
        "select_account"
      );

      return NextResponse.redirect(
        googleUrl
      );
    }

    /*
     * Échanger le code contre un token.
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
        "GOOGLE_TOKEN_ERROR",
        await tokenResponse.text()
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Authentification Google échouée.",
        },
        { status: 401 }
      );
    }

    const tokens =
      await tokenResponse.json();

    if (!tokens.access_token) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Token Google manquant.",
        },
        { status: 401 }
      );
    }

    /*
     * Récupérer le profil Google.
     */

    const profileResponse =
      await fetch(
        GOOGLE_USERINFO_URL,
        {
          headers: {
            Authorization:
              `Bearer ${tokens.access_token}`,
          },
        }
      );

    if (!profileResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Impossible de récupérer le profil Google.",
        },
        { status: 401 }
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

    const name =
      typeof profile.name === "string"
        ? profile.name
        : "Utilisateur NUBI";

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
        { status: 401 }
      );
    }

    /*
     * Chercher par Google ID.
     */

    let user =
      await prisma.user.findUnique({
        where: {
          googleId,
        },
      });

    /*
     * Si pas trouvé, chercher par email.
     *
     * Cela permet de rattacher Google
     * à un compte existant.
     */

    if (!user) {
      user =
        await prisma.user.findUnique({
          where: {
            email,
          },
        });
    }

    /*
     * Créer le compte si nécessaire.
     */

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name,
          googleId,
          emailVerifiedAt:
            new Date(),
        },
      });
    } else {
      if (!user.isActive) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Ce compte est désactivé.",
          },
          { status: 403 }
        );
      }

      /*
       * Liaison du compte Google.
       */

      user =
        await prisma.user.update({
          where: {
            id: user.id,
          },
          data: {
            googleId:
              user.googleId ?? googleId,
            emailVerifiedAt:
              user.emailVerifiedAt ??
              new Date(),
          },
        });
    }

    /*
     * Session NUBI.
     */

    await createUserSession({
      userId: user.id,
      email: user.email,
    });

    /*
     * Retour au site.
     */

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";

    return NextResponse.redirect(
      new URL("/", appUrl)
    );
  } catch (error) {
    console.error(
      "GOOGLE_AUTH_ERROR",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Une erreur est survenue avec Google.",
      },
      { status: 500 }
    );
  }
}