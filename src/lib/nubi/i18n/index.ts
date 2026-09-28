import { en } from "./en";
import { fr, type Dictionary } from "./fr";
import { DEFAULT_LOCALE, type Locale } from "./config";

export const dictionaries: Record<Locale, Dictionary> = {
  fr,
  en,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE];
}

export type { Dictionary } from "./fr";
export * from "./config";
