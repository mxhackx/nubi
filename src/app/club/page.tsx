import type { Metadata } from "next";
import UniversPage from "@/components/UniversPage";
import { UNIVERS } from "@/lib/univers";

export const metadata: Metadata = {
  title: UNIVERS["bar-et-nuit"].meta.title,
  description: UNIVERS["bar-et-nuit"].meta.description,
};

export default function ClubPage() {
  return <UniversPage slug="bar-et-nuit" />;
}
