import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

export const metadata: Metadata = pageMeta("galerie");

export default function GalerieSegmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
