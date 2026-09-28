import { metaEn } from "./ns/meta";
import { footerEn, langEn, navEn, uiEn } from "./ns/shell";
import type { Dictionary } from "./fr";

/* Contrain : chaque clé de la dictionnaire française doit exister en
   anglais, avec la même forme. */
export const en: Dictionary = {
  meta: metaEn,
  nav: navEn,
  footer: footerEn,
  ui: uiEn,
  lang: langEn,
};
