import { findSection, menuSections } from "@/lib/nubi/menu";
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

    return {
      title: section ? `${section.title} · La carte NUBI` : "La carte NUBI",
      description: section?.intro,
    };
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
