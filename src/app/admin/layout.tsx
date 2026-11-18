import type { Metadata } from "next";
import type { ReactNode } from "react";

import { requireAdmin } from "@/lib/auth/require-admin";
import AdminShell from "./admin-shell";
import ConnexionAdmin from "./connexion";

/*                              GARDE DU SEGMENT                              */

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
