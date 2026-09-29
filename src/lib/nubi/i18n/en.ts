import { metaEn } from "./ns/meta";
import { footerEn, langEn, navEn, uiEn } from "./ns/shell";
import { homeEn } from "./ns/home";
import { restaurantEn } from "./ns/restaurant";
import { terrasseEn } from "./ns/terrasse";
import { clubEn } from "./ns/club";
import { carteEn } from "./ns/carte";
import { newsEn } from "./ns/news";
import { eventEn } from "./ns/event";
import { aboutEn } from "./ns/about";
import { contactEn } from "./ns/contact";
import { authEn } from "./ns/auth";
import { accountEn } from "./ns/account";
import { bookEn } from "./ns/book";
import { notFoundEn } from "./ns/notFound";
import type { Dictionary } from "./fr";

/* Contrain : chaque clé de la dictionnaire française doit exister en
   anglais, avec la même forme. */
export const en: Dictionary = {
  meta: metaEn,
  nav: navEn,
  footer: footerEn,
  ui: uiEn,
  lang: langEn,
  home: homeEn,
  restaurant: restaurantEn,
  terrasse: terrasseEn,
  club: clubEn,
  carte: carteEn,
  news: newsEn,
  event: eventEn,
  about: aboutEn,
  contact: contactEn,
  auth: authEn,
  account: accountEn,
  book: bookEn,
  notFound: notFoundEn,
};
