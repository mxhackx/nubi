import { metaFr } from "./ns/meta";
import { footerFr, langFr, navFr, uiFr } from "./ns/shell";

/* Le français est la source de vérité : son objet définit le type de la
   dictionnaire, et toute autre langue doit se tenir à cette forme. Un
   namespace anglais incomplet ou en trop ne compile pas. */
export const fr = {
  meta: metaFr,
  nav: navFr,
  footer: footerFr,
  ui: uiFr,
  lang: langFr,
};

export type Dictionary = typeof fr;
