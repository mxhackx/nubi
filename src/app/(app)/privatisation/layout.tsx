import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

export const metadata: Metadata = pageMeta("privatisation");

export default function PrivatisationSegmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
