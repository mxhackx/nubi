import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SelectionTray } from "./selection";
import { pageMeta } from "@/lib/nubi/site";

/* La page `/carte` est un composant client : ses métadonnées se déclarent
   ici, dans le seul fichier serveur du segment. Les deux segments enfants
   (`[category]`, `[category]/[slug]`) sont des serveurs et gardent leur
   propre `generateMetadata`, qui passe par le même moule. */
export const metadata: Metadata = pageMeta("carte");

export default function CarteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SelectionTray />
    </>
  );
}
