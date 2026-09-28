import type { ReactNode } from "react";

import { SelectionTray } from "./selection";

export default function CarteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SelectionTray />
    </>
  );
}
