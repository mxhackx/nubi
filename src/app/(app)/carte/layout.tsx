import type { Metadata } from "next";
import type { ReactNode } from "react";

import { SelectionTray } from "./selection";
import { pageMeta } from "@/lib/nubi/site";

export const metadata: Metadata = pageMeta("carte");

export default function CarteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SelectionTray />
    </>
  );
}
