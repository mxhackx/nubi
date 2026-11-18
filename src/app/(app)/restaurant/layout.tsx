import type { Metadata } from "next";
import type { ReactNode } from "react";
import { pageMeta } from "@/lib/nubi/site";

export const metadata: Metadata = pageMeta("restaurant");

export default function RestaurantSegmentLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
