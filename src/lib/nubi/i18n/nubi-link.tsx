"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useLocalePath } from "./use-i18n";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/* Toutes les pages écrivent des chemins français nus ; ce composant
   ajoute le préfixe de la langue ouverte, et seulement aux chemins
   internes — les ancres, mailto, tel et URLs absolues passent tels quels. */
export function NubiLink({ href, ...rest }: Props) {
  const path = useLocalePath();

  return <Link href={path(href)} {...rest} />;
}
