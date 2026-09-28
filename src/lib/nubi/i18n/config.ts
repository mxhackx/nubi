/* =========================================================
   NUBI — i18n : locales et chemins

   Le français est la langue par défaut et occupe les URLs nues
   (/carte) ; l'anglais est préfixé (/en/carte). Aucun cookie,
   aucune négociation Accept-Language : la langue se lit dans
   l'URL, donc le rendu est déterministe et cachable.
========================================================= */

export const LOCALES = ["fr", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "fr";

/* Les URLs publiées et partagées sont nues : seul l'anglais porte
   un préfixe, sinon il faudrait dupliquer chaque lien français. */
export function localePrefix(locale: Locale) {
  return locale === DEFAULT_LOCALE ? "" : `/${locale}`;
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/* Ancre, mailto, tel et URLs absolues sortent du périmètre. */
export function localePath(locale: Locale, href: string) {
  const prefix = localePrefix(locale);

  if (!prefix) return href;
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  if (href === "/") return prefix;

  return `${prefix}${href}`;
}

/* /carte et /en/carte désignent la même page : les comparaisons
   d'actif dans la navigation doivent ignorer le préfixe. */
export function stripLocale(pathname: string) {
  for (const locale of LOCALES) {
    if (pathname === `/${locale}`) return "/";
    if (pathname.startsWith(`/${locale}/`)) {
      return pathname.slice(locale.length + 1);
    }
  }

  return pathname;
}

export function resolveLocale(value: string | null | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

/* En-tête posé par le middleware : la racine <html lang> est rendue
   par le layout racine, qui ne reçoit pas les params du segment. */
export const LOCALE_HEADER = "x-nubi-locale";
