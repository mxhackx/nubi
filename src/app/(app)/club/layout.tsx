import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

export const metadata: Metadata = pageMeta("club");

export default function ClubSegmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
