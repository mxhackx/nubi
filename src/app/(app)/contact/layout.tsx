import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

export const metadata: Metadata = pageMeta("contact");

export default function ContactSegmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
