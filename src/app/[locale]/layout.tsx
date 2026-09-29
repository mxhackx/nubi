import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/lib/nubi/i18n";
import { isLocale } from "@/lib/nubi/i18n/config";
import { I18nProvider } from "@/lib/nubi/i18n/use-i18n";

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) return {};

  const { meta } = getDictionary(locale);

  return {
    title: { default: meta.title, template: meta.template },
    description: meta.description,
    openGraph: {
      locale: meta.ogLocale,
      siteName: "NUBI",
      type: "website",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  /* /de/carte n'est pas une langue du site : mieux vaut un 404 qu'un
     français déguisé en allemand dans l'URL. */
  if (!isLocale(locale)) {
    notFound();
  }

  return <I18nProvider locale={locale}>{children}</I18nProvider>;
}
