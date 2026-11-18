import { NextResponse } from "next/server";

/* Limitation de débit */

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
