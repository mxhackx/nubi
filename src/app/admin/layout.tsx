import type { Metadata } from "next";
import type { ReactNode } from "react";

import { requireAdmin } from "@/lib/auth/require-admin";
import AdminShell from "./admin-shell";
import ConnexionAdmin from "./connexion";

/* -------------------------------------------------------------------------- */
/*                              GARDE DU SEGMENT                              */
/* -------------------------------------------------------------------------- */
/*
 * LOI DU 2026-10-18 : `/admin` ne se livre plus qu'à une session.
 *
 * Avant cette date, le layout était un composant client : il rendait la
 * maquette complète du back-office — libellés, navigation, structure du
 * tableau de bord — sans jamais lire le cookie de session. N'importe quel
 * visiteur obtenant un 200 sur `/admin` recevait donc la coquille interne de
 * la maison. Un layout qui veut décider de l'accès doit être un serveur :
 * `cookies()` et la base ne s'appellent pas depuis le navigateur.
 *
 * Trois lectures, dans cet ordre :
 *   1. pas de cookie de session valide → la porte de connexion ;
 *   2. cookie valide mais administrateur absent, désactivé, ou base
 *      injoignable → la porte de connexion aussi. Échec = accès refusé,
 *      jamais accès accordé par pitié ;
 *   3. administrateur actif → la coquille, avec son email et son bouton de
 *      déconnexion réels.
 *
 * Le segment est `noindex` en plus du `Disallow: /admin` déjà posé dans
 * `src/app/robots.ts` : la page ne doit pas seulement être exclue de
 * l'exploration, elle doit être exclue de l'index de ce que d'autres
 * crawleraient malgré tout.
 */

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "Administration · NUBI",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  let admin: Awaited<ReturnType<typeof requireAdmin>>["admin"] = null;

  try {
    const gate = await requireAdmin();
    admin = gate.admin;
  } catch {
    // `AUTH_SECRET` manquant ou base injoignable : rien n'est ouvert.
    admin = null;
  }

  if (!admin) {
    return <ConnexionAdmin />;
  }

  return (
    <AdminShell
      adminEmail={admin.email}
      adminName={admin.name ?? ""}
    >
      {children}
    </AdminShell>
  );
}
