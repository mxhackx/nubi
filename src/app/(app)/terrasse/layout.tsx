import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

export const metadata: Metadata = pageMeta("terrasse");

export default function TerrasseSegmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
