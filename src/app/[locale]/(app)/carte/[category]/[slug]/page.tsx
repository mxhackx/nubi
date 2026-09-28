import { findItem, menuSections } from "@/lib/nubi/menu";
import DishView from "./dish-view";

export function generateStaticParams() {
  return menuSections.flatMap((section) =>
    section.items.map((item) => ({
      category: section.slug,
      slug: item.slug,
    }))
  );
}

export function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  return params.then(({ category, slug }) => {
    const item = findItem(category, slug);

    return {
      title: item ? `${item.name} · La carte NUBI` : "La carte NUBI",
      description: item?.description,
    };
  });
}

export default async function DishPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;

  return <DishView category={category} slug={slug} />;
}
