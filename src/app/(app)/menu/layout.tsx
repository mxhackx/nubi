import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

/* La page `/menu` est un composant client (ses filtres) : ses métadonnées se
   déclarent ici, dans le seul fichier serveur du segment. */
export const metadata: Metadata = pageMeta("menu");

export default function MenuLayout({ children }: { children: ReactNode }) {
  return children;
}
