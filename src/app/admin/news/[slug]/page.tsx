import { NewsEditor } from "../news-editor";

export default async function AdminNewsEditPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <NewsEditor slug={decodeURIComponent(slug)} />;
}
