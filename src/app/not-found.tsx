import { headers } from "next/headers";
import { I18nProvider } from "@/lib/nubi/i18n/use-i18n";
import { LOCALE_HEADER, resolveLocale } from "@/lib/nubi/i18n/config";
import NotFoundView from "@/components/not-found-view";

/* Le 404 de correspondance est rendu par la racine, hors du segment
   [locale] : c'est l'en-tête posé par le middleware qui dit la langue. */
export default async function NotFound() {
  const locale = resolveLocale((await headers()).get(LOCALE_HEADER));

  return (
    <I18nProvider locale={locale}>
      <NotFoundView />
    </I18nProvider>
  );
}
