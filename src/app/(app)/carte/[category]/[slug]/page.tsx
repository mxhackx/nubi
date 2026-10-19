import { findItem, menuSections } from "@/lib/nubi/menu";
import { documentMeta } from "@/lib/nubi/site";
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

    return documentMeta({
      title: item ? item.name : "La carte",
      description: item?.description,
      path: `/carte/${category}/${slug}`,
      image: item?.image,
      imageAlt: item ? `${item.name} — la carte NUBI` : undefined,
    });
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
