import type { Metadata } from "next";
import { notFound } from "next/navigation";

/*                              /loading n'existe pas                         */

export const metadata: Metadata = {
  title: {
    absolute: "Page introuvable · NUBI",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoadingPage() {
  notFound();
}
