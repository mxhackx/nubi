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

/* Le verrou se lit et s'écrit sur DEUX modèles, et Prisma 7 ne rend pas
   leurs délégués interchangeables : `target === "ADMIN" ? prisma.admin :
   prisma.user` donne une union de deux méthodes génériques, et TS refuse
   l'appel (TS2349, « none of those signatures are compatible with each
   other ») — le build Vercel s'y arrêtait. Chaque requête est donc écrite
   dans les deux branches.

   Ce qui reste identique des deux côtés : la sélection des champs, le
   `where`, et la décision. Les deux modèles portent exactement
   `failedLoginAttempts Int @default(0)` et `lockedUntil DateTime?`, donc le
   type du compte est le même dans les deux branches et la logique qui suit
   ne connaît qu'une forme. Un troisième modèle (ou un champ qui divergerait)
   se signalerait là, par le type, et non plus en production. */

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

/* Un échec de plus ; renvoie true si ce dernier échec déclenche le gel. */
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

export async function clearFailedLogins(target: Target, id: string) {
  const data = { failedLoginAttempts: 0, lockedUntil: null };

  if (target === "ADMIN") {
    await prisma.admin.update({ where: { id }, data });
  } else {
    await prisma.user.update({ where: { id }, data });
  }
}
