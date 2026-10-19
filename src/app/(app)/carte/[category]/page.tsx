import { findSection, menuSections } from "@/lib/nubi/menu";
import { documentMeta } from "@/lib/nubi/site";
import CarteCategoryView from "./category-view";

export function generateStaticParams() {
  return menuSections.map((section) => ({ category: section.slug }));
}

export function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  return params.then(({ category }) => {
    const section = findSection(category);

    /* Le moule commun ajoute le canonical et la carte de partage, que cette
       page ne rendait pas : un lien partagé depuis la carte ne montrait ni
       image ni adresse. */
    return documentMeta({
      title: section ? section.title : "La carte",
      description: section?.intro,
      path: `/carte/${category}`,
      image: section?.image,
      imageAlt: section ? `${section.title} — la carte NUBI` : undefined,
    });
  });
}

export default async function CarteCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  return <CarteCategoryView category={category} />;
}
