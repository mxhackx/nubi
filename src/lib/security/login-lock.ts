import { prisma } from "@/lib/prisma";

/* --------------------------------------------------------------------------
   VERROUILLAGE DE CONNEXION

   Compteur porté par la base, donc partagé entre toutes les instances :
   cinq mots de passe erronés et le compte est gelé quinze minutes, côté
   admin comme côté client. La limite en mémoire (rate-limit.ts) vient
   devant, elle ne suffit pas à elle seule.
-------------------------------------------------------------------------- */

export const MAX_LOGIN_ATTEMPTS = 5;

const LOCK_DURATION_MS = 15 * 60 * 1000;

type Target = "ADMIN" | "USER";

function where(email: string) {
  return { email: email.toLowerCase() };
}

function model(target: Target) {
  return target === "ADMIN" ? prisma.admin : prisma.user;
}

export async function getLockout(
  target: Target,
  email: string
): Promise<{ locked: boolean; retryAfter: number }> {
  const account = await model(target).findUnique({
    where: where(email),
    select: { lockedUntil: true },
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

/* Un échec de plus ; renvoie true si ce dernier échec déclenche le gel. */
export async function registerFailedLogin(
  target: Target,
  email: string
) {
  const account = await model(target).findUnique({
    where: where(email),
    select: { id: true, failedLoginAttempts: true, lockedUntil: true },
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

  await model(target).update({
    where: { id: account.id },
    data: {
      failedLoginAttempts: attempts,
      ...(attempts >= MAX_LOGIN_ATTEMPTS && !alreadyLocked
        ? { lockedUntil: new Date(Date.now() + LOCK_DURATION_MS) }
        : {}),
    },
  });

  return attempts >= MAX_LOGIN_ATTEMPTS && !alreadyLocked;
}

export async function clearFailedLogins(
  target: Target,
  id: string
) {
  await model(target).update({
    where: { id },
    data: { failedLoginAttempts: 0, lockedUntil: null },
  });
}
