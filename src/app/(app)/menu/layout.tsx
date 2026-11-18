import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

export const metadata: Metadata = pageMeta("menu");

export default function MenuLayout({ children }: { children: ReactNode }) {
  return children;
}
