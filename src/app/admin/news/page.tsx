import type { Metadata } from "next";

import { NewsScreen } from "./screen";

export const metadata: Metadata = {
  title: { absolute: "Actualités · Administration NUBI" },
  robots: { index: false, follow: false },
};

export default function AdminNewsPage() {
  return <NewsScreen />;
}
