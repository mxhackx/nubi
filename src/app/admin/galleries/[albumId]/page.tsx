import AlbumWorkspace from "./album-workspace";

/* Les données de l'album sont lues côté client via /api/gallery. */
export const dynamic = "force-dynamic";

export default async function AdminGalleryAlbumPage({
  params,
}: {
  params: Promise<{ albumId: string }>;
}) {
  const { albumId } = await params;

  return <AlbumWorkspace albumId={albumId} />;
}
