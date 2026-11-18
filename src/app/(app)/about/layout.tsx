import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

export const metadata: Metadata = pageMeta("about");

export default function AboutSegmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
