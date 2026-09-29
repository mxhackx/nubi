import { findItem, menuSections } from "@/lib/nubi/menu";
import { getDictionary } from "@/lib/nubi/i18n";
import { isLocale } from "@/lib/nubi/i18n/config";
import DishView from "./dish-view";

type SearchParams = { params: Promise<{ locale: string; category: string; slug: string }> };

export function generateMetadata({ params }: SearchParams) {
  return params.then(({ locale, category, slug }) => {
    /* Le nom du plat vient de la base et reste français ; seule la
       signature du titre suit la langue de la page. */
    const t = isLocale(locale) ? getDictionary(locale) : getDictionary("fr");
    const item = findItem(category, slug);

    return {
      title: item ? `${item.name} · ${t.carte.metaTitle}` : t.carte.metaTitle,
      description: item?.description,
    };
  });
}

export default async function DishPage({ params }: SearchParams) {
  const { category, slug } = await params;

  return <DishView category={category} slug={slug} />;
}
