import { NextResponse } from "next/server";

/* --------------------------------------------------------------------------
   LIMITATION DE DÉBIT

   Fenêtre glissante simple, en mémoire : elle casse le script qui tape
   sur /api/contact ou qui teste mille mots de passe d'affilée sur une
   instance. Elle n'est pas distribuée — sur un déploiement multi-instances,
   chaque instance a son compteur. C'est pour ça que le verrouillage des
   comptes repose lui sur la base de données (login-lock.ts), qui est
   partagée.
-------------------------------------------------------------------------- */

type Window = {
  count: number;
  resetAt: number;
};

const windows = new Map<string, Window>();

const MAX_TRACKED = 10_000;

function sweep(now: number) {
  if (windows.size < MAX_TRACKED) {
    return;
  }

  for (const [key, entry] of windows) {
    if (entry.resetAt <= now) {
      windows.delete(key);
    }
  }
}

export function rateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
) {
  const now = Date.now();

  sweep(now);

  const entry = windows.get(key);

  if (!entry || entry.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });

    return { ok: true as const, retryAfter: 0 };
  }

  if (entry.count >= limit) {
    return {
      ok: false as const,
      retryAfter: Math.ceil((entry.resetAt - now) / 1000),
    };
  }

  entry.count += 1;

  return { ok: true as const, retryAfter: 0 };
}

/* L'IP du visiteur telle que la proxy-frontale la transmet. Sans en-tête,
   on retombe sur une clé commune : plus strict, mais jamais ouvert. */
export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");

  const first = forwarded?.split(",")[0]?.trim();

  return (
    first || request.headers.get("x-real-ip")?.trim() || "unknown"
  );
}

export function tooManyRequests(retryAfter: number) {
  return NextResponse.json(
    {
      success: false,
      message: `Trop de demandes. Réessayez dans ${retryAfter} seconde${
        retryAfter > 1 ? "s" : ""
      }.`,
    },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfter) },
    }
  );
}
