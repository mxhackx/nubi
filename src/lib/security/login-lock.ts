import { prisma } from "@/lib/prisma";

/* Verrouillage de connexion */

const MAX_LOGIN_ATTEMPTS = 5;

const LOCK_DURATION_MS = 15 * 60 * 1000;

type Target = "ADMIN" | "USER";

function where(email: string) {
  return { email: email.toLowerCase() };
}

const LOCK_SELECT = { lockedUntil: true } as const;

const ATTEMPT_SELECT = {
  id: true,
  failedLoginAttempts: true,
  lockedUntil: true,
} as const;

export async function getLockout(
  target: Target,
  email: string
): Promise<{ locked: boolean; retryAfter: number }> {
  const account =
    target === "ADMIN"
      ? await prisma.admin.findUnique({
          where: where(email),
          select: LOCK_SELECT,
        })
      : await prisma.user.findUnique({
          where: where(email),
          select: LOCK_SELECT,
        });

  const lockedUntil = account?.lockedUntil;

  if (!lockedUntil || lockedUntil.getTime() <= Date.now()) {
    return { locked: false, retryAfter: 0 };
  }

  return {
    locked: true,
    retryAfter: Math.ceil((lockedUntil.getTime() - Date.now()) / 1000),
  };
}

export async function registerFailedLogin(
  target: Target,
  email: string
) {
  const account =
    target === "ADMIN"
      ? await prisma.admin.findUnique({
          where: where(email),
          select: ATTEMPT_SELECT,
        })
      : await prisma.user.findUnique({
          where: where(email),
          select: ATTEMPT_SELECT,
        });

  if (!account) {
    return false;
  }

  const alreadyLocked =
    account.lockedUntil !== null &&
    account.lockedUntil.getTime() > Date.now();

  const attempts = alreadyLocked
    ? account.failedLoginAttempts
    : account.failedLoginAttempts + 1;

  const data = {
    failedLoginAttempts: attempts,
    ...(attempts >= MAX_LOGIN_ATTEMPTS && !alreadyLocked
      ? { lockedUntil: new Date(Date.now() + LOCK_DURATION_MS) }
      : {}),
  };

  if (target === "ADMIN") {
    await prisma.admin.update({ where: { id: account.id }, data });
  } else {
    await prisma.user.update({ where: { id: account.id }, data });
  }

  return attempts >= MAX_LOGIN_ATTEMPTS && !alreadyLocked;
}
