import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

export const metadata: Metadata = pageMeta("blog");

export default function BlogSegmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
