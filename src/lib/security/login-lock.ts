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

type Account = {
  id: string;
  failedLoginAttempts: number;
  lockedUntil: Date | null;
};

/* Les deux modèles exposent les mêmes colonnes de sécurité mais pas la même
   signature Prisma : on choisit le modèle appelant, jamais un délégué
   générique. */
async function findAccount(target: Target, email: string): Promise<Account | null> {
  const where = { email: email.toLowerCase() };
  const select = {
    id: true,
    failedLoginAttempts: true,
    lockedUntil: true,
  };

  return target === "ADMIN"
    ? prisma.admin.findUnique({ where, select })
    : prisma.user.findUnique({ where, select });
}

export async function getLockout(
  target: Target,
  email: string
): Promise<{ locked: boolean; retryAfter: number }> {
  const account = await findAccount(target, email);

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
  const account = await findAccount(target, email);

  if (!account) {
    return false;
  }

  const now = Date.now();

  const lockedUntil = account.lockedUntil?.getTime() ?? 0;
  const alreadyLocked = lockedUntil > now;

  /* Pendant un gel en cours, un échec de plus ne change rien : le compteur
     est figé, on attend l'expiration. */
  if (alreadyLocked) {
    return false;
  }

  /* Un gel expiré repart à zéro : sans ça, le premier mot de passe erroné
     qui suit reconduirait immédiatement quinze minutes de blocage. */
  const attempts =
    account.lockedUntil === null
      ? account.failedLoginAttempts + 1
      : 1;

  const shouldLock = attempts >= MAX_LOGIN_ATTEMPTS;

  const data = {
    failedLoginAttempts: attempts,
    lockedUntil: shouldLock ? new Date(now + LOCK_DURATION_MS) : null,
  };

  if (target === "ADMIN") {
    await prisma.admin.update({ where: { id: account.id }, data });
  } else {
    await prisma.user.update({ where: { id: account.id }, data });
  }

  return shouldLock;
}

export async function clearFailedLogins(target: Target, id: string) {
  const data = { failedLoginAttempts: 0, lockedUntil: null };

  if (target === "ADMIN") {
    await prisma.admin.update({ where: { id }, data });
  } else {
    await prisma.user.update({ where: { id }, data });
  }
}
