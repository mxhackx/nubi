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
