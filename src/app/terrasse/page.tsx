import type { Metadata } from "next";
import UniversPage from "@/components/UniversPage";
import { UNIVERS } from "@/lib/univers";

export const metadata: Metadata = {
  title: UNIVERS.terrasses.meta.title,
  description: UNIVERS.terrasses.meta.description,
};

export default function TerrassePage() {
  return <UniversPage slug="terrasses" />;
}
