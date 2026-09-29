import { metaFr } from "./ns/meta";
import { footerFr, langFr, navFr, uiFr } from "./ns/shell";
import { homeFr } from "./ns/home";
import { restaurantFr } from "./ns/restaurant";
import { terrasseFr } from "./ns/terrasse";
import { clubFr } from "./ns/club";
import { carteFr } from "./ns/carte";
import { newsFr } from "./ns/news";
import { eventFr } from "./ns/event";
import { aboutFr } from "./ns/about";
import { contactFr } from "./ns/contact";
import { authFr } from "./ns/auth";
import { accountFr } from "./ns/account";
import { bookFr } from "./ns/book";
import { notFoundFr } from "./ns/notFound";

/* Le français est la source de vérité : son objet définit le type de la
   dictionnaire, et toute autre langue doit se tenir à cette forme. Un
   namespace anglais incomplet ou en trop ne compile pas. */
export const fr = {
  meta: metaFr,
  nav: navFr,
  footer: footerFr,
  ui: uiFr,
  lang: langFr,
  home: homeFr,
  restaurant: restaurantFr,
  terrasse: terrasseFr,
  club: clubFr,
  carte: carteFr,
  news: newsFr,
  event: eventFr,
  about: aboutFr,
  contact: contactFr,
  auth: authFr,
  account: accountFr,
  book: bookFr,
  notFound: notFoundFr,
};

export type Dictionary = typeof fr;
