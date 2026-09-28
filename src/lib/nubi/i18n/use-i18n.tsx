"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { DEFAULT_LOCALE, localePath, resolveLocale, type Locale } from "./config";
import { fr, type Dictionary } from "./fr";
import { en } from "./en";

type I18nValue = {
  locale: Locale;
  t: Dictionary;
  /* Un chemin interne du site, rendu dans la langue ouverte. */
  path: (href: string) => string;
};

/* Hors du segment [locale] — page 404 racine, back-office — il n'y a pas
   de fournisseur : on retombe sur le français, langue par défaut du site. */
const FALLBACK: I18nValue = {
  locale: DEFAULT_LOCALE,
  t: fr,
  path: (href) => href,
};

const I18nContext = createContext<I18nValue>(FALLBACK);

export function I18nProvider({
  locale: rawLocale,
  children,
}: {
  locale: string;
  children: ReactNode;
}) {
  const locale = resolveLocale(rawLocale);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      t: locale === "en" ? en : fr,
      path: (href: string) => localePath(locale, href),
    }),
    [locale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

export function useLocalePath() {
  return useContext(I18nContext).path;
}
