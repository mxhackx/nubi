"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import {
  ChevronRight,
  Eye,
  EyeOff,
  GalleryHorizontal,
  Layers,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  adminFetch,
  errorMessage,
} from "@/app/admin/components/admin-api";
import {
  AdminButton,
  IconButton,
} from "@/app/admin/components/admin-fields";
import {
  Chip,
  ConfirmDialog,
  EmptyState,
  Notice,
  PageHeader,
  StatGroup,
  useFlash,
} from "@/app/admin/components/admin-ui";
import { Thumbnail, deleteMedia } from "@/app/admin/components/media-field";
import { AlbumDialog } from "./album-dialog";
import {
  GalleryAlbumRow,
  SpaceRow,
  hiddenImageCount,
  visibleImageCount,
} from "./gallery-shared";

type AlbumsPayload = { albums: GalleryAlbumRow[] };
type SpacesPayload = { spaces: SpaceRow[] };

/* /api/gallery/images ne filtre pas l'album : ses lignes portent donc
   aussi les albums masqués, que GET /api/gallery/albums ne renvoie pas
   (la route publique garde isActive: true). */
type ImagesHarvest = {
  images: {
    album: Omit<
      GalleryAlbumRow,
      "images" | "coverImage"
    > | null;
  }[];
};

/* GET /api/gallery/albums filtre par type d'espace, pas par identifiant. */
function albumsPath(spaceFilter: string, spaces: SpaceRow[]) {
  const selected =
    spaceFilter === "all"
      ? null
      : spaces.find((space) => space.id === spaceFilter) ?? null;

  return selected?.type && selected.type.trim() !== ""
    ? `/api/gallery/albums?space=${selected.type}`
    : "/api/gallery/albums";
}

export default function AdminGalleriesPage() {
  const [spaces, setSpaces] = useState<SpaceRow[]>([]);
  const [albums, setAlbums] = useState<GalleryAlbumRow[]>([]);
  const [hiddenAlbums, setHiddenAlbums] = useState<
    GalleryAlbumRow[]
  >([]);

  const [spaceFilter, setSpaceFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [dialog, setDialog] = useState<{
    open: boolean;
    album: GalleryAlbumRow | null;
  }>({ open: false, album: null });

  const [confirm, setConfirm] =
    useState<GalleryAlbumRow | null>(null);
  const [confirming, setConfirming] = useState(false);

  const flash = useFlash();

  /* Chargement : l'etat n'est pose que dans les callbacks de la
     promesse, jamais dans le corps de l'effet. */
  const load = useCallback(
    () =>
      Promise.all([
        adminFetch<AlbumsPayload>(albumsPath(spaceFilter, spaces)),
        adminFetch<ImagesHarvest>("/api/gallery/images"),
      ])
        .then(([albumsPayload, harvest]) => {
          const visible = albumsPayload.albums ?? [];
          const known = new Set(visible.map((album) => album.id));
          const selected =
            spaceFilter === "all"
              ? null
              : spaces.find((space) => space.id === spaceFilter) ??
                null;

          const hidden = new Map<string, GalleryAlbumRow>();

          for (const row of harvest.images ?? []) {
            const album = row.album;

            if (
              !album ||
              known.has(album.id) ||
              album.isActive !== false
            ) {
              continue;
            }

            if (selected && album.spaceId !== selected.id) {
              continue;
            }

            hidden.set(album.id, {
              ...album,
              coverImage: null,
              images: [],
            });
          }

          setAlbums(visible);
          setHiddenAlbums(Array.from(hidden.values()));
          setLoadError(null);
        })
        .catch((error) => {
          setLoadError(errorMessage(error));
        })
        .finally(() => {
          setLoading(false);
          setRefreshing(false);
        }),
    [spaceFilter, spaces]
  );

  function refresh() {
    setRefreshing(true);
    void load();
  }

  function filterBySpace(spaceId: string) {
    setSpaceFilter(spaceId);
    setLoading(true);
  }

  useEffect(() => {
    adminFetch<SpacesPayload>("/api/spaces")
      .then((payload) => setSpaces(payload.spaces ?? []))
      .catch(() => setSpaces([]));
  }, []);

  useEffect(() => {
    /* Sans espace connu, le filtre par type resterait muet. */
    if (spaceFilter !== "all" && spaces.length === 0) {
      return;
    }

    void load();
  }, [load, spaceFilter]);

  async function patchAlbum(
    album: GalleryAlbumRow,
    body: Record<string, unknown>,
    successText: string
  ) {
    setBusyId(album.id);

    try {
      await adminFetch(
        `/api/gallery/albums/${album.id}`,
        { method: "PATCH", body }
      );

      await load();
      flash.setSuccess(successText);
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  }

  /* Suppression : l'album emporte ses images (cascade), on libère
     ensuite les fichiers Media qui n'ont plus de slot. */
  async function deleteAlbum(album: GalleryAlbumRow) {
    setConfirming(true);

    try {
      const detail = await adminFetch<{
        album: GalleryAlbumRow;
      }>(`/api/gallery/albums/${album.id}`);

      const mediaIds = [
        detail.album.coverImage?.id ?? null,
        ...(detail.album.images ?? []).map(
          (image) => image.media?.id ?? null
        ),
      ];

      await adminFetch(
        `/api/gallery/albums/${album.id}`,
        { method: "DELETE" }
      );

      await Promise.all(
        mediaIds.map((mediaId) =>
          deleteMedia(mediaId)
        )
      );

      flash.setSuccess(
        `Album « ${album.title} » supprimé.`
      );

      setConfirm(null);
      await load();
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setConfirming(false);
    }
  }

  const totalVisible = albums.reduce(
    (sum, album) => sum + visibleImageCount(album),
    0
  );

  const totalHiddenImages = albums.reduce(
    (sum, album) => sum + hiddenImageCount(album),
    0
  );

  if (loading) {
    return <GalleriesSkeleton />;
  }

  if (loadError) {
    return (
      <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
        <div className="mx-auto flex min-h-[50vh] w-full max-w-[900px] flex-col items-center justify-center text-center">
          <h1 className="text-[22px] font-semibold tracking-[-0.03em]">
            Les galeries n'ont pas pu être chargées
          </h1>

          <p className="mt-2 max-w-md text-[13px] leading-6 text-black/45">
            {loadError}
          </p>

          <button
            type="button"
            onClick={refresh}
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[#141312] px-5 text-[11px] font-semibold text-white"
          >
            <RefreshCw size={14} />
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-[1500px]">
        <PageHeader
          eyebrow={
            <>
              <GalleryHorizontal
                size={13}
                strokeWidth={1.7}
              />

              <span>Administration</span>

              <span>/</span>

              <span>Galeries</span>
            </>
          }
          title="Les galeries"
          description="Les albums de NUBI, classés par espace. Chaque visuel est une image indépendante : on l'ajoute, on la légende, on la place, on la retire."
          actions={
            <>
              <AdminButton
                variant="outline"
                onClick={refresh}
              >
                <RefreshCw
                  size={15}
                  className={
                    refreshing ? "animate-spin" : ""
                  }
                />
                Actualiser
              </AdminButton>

              <AdminButton
                onClick={() =>
                  setDialog({
                    open: true,
                    album: null,
                  })
                }
              >
                <Plus size={15} strokeWidth={1.8} />
                Nouvel album
              </AdminButton>
            </>
          }
        />

        <StatGroup
          items={[
            {
              label: "Albums",
              value: albums.length,
              detail: `${albums.filter((album) => visibleImageCount(album) > 0).length} avec visuels`,
            },
            {
              label: "Visuels publiés",
              value: totalVisible,
              detail: "images vues sur le site",
            },
            {
              label: "Visuels masqués",
              value: totalHiddenImages,
              detail: "conservés sans être publiés",
            },
            {
              label: "Albums masqués",
              value: hiddenAlbums.length,
              detail: "toujours enregistrés",
            },
          ]}
        />

        {/* ------------------------------------------------------
            OUTILS
        ------------------------------------------------------ */}

        <div className="flex gap-2 overflow-x-auto border-b border-black/[0.07] py-5">
          <SpacePill
            active={spaceFilter === "all"}
            onClick={() => filterBySpace("all")}
            label="Tous les espaces"
            count={albums.length}
          />

          {spaces.map((space) => (
            <SpacePill
              key={space.id}
              active={spaceFilter === space.id}
              onClick={() => filterBySpace(space.id)}
              label={space.name}
              count={space._count?.galleryAlbums}
            />
          ))}
        </div>

        {flash.flash && (
          <div className="mt-5">
            <Notice
              tone={flash.flash.tone}
              onDismiss={flash.clear}
            >
              {flash.flash.text}
            </Notice>
          </div>
        )}

        {/* ------------------------------------------------------
            ALBUMS
        ------------------------------------------------------ */}

        {albums.length === 0 &&
        hiddenAlbums.length === 0 ? (
          <div className="mt-7 rounded-[18px] border border-black/[0.07] bg-white">
            <EmptyState
              icon={GalleryHorizontal}
              title={
                spaceFilter === "all"
                  ? "Aucun album en ligne"
                  : "Aucun album pour cet espace"
              }
              text={
                spaceFilter === "all"
                  ? "Les visuels de NUBI n'ont pas encore été rangés. Un album tient un moment — la terrasse en journée, une nuit à La Boîte — et se remplit image par image."
                  : "Cet espace n'a pas d'album publié. Vous pouvez en créer un ici, ou lever le filtre pour retrouver les albums masqués."
              }
              action={
                <AdminButton
                  size="sm"
                  onClick={() =>
                    setDialog({
                      open: true,
                      album: null,
                    })
                  }
                >
                  <Plus size={14} strokeWidth={1.8} />
                  Nouvel album
                </AdminButton>
              }
            />
          </div>
        ) : (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {albums.map((album) => {
              const visible =
                visibleImageCount(album);
              const hidden =
                hiddenImageCount(album);
              const busy = busyId === album.id;

              return (
                <article
                  key={album.id}
                  className="group overflow-hidden rounded-[18px] border border-black/[0.07] bg-white"
                >
                  <Link
                    href={`/admin/galleries/${album.id}`}
                    className="block aspect-[3/2] overflow-hidden bg-black/[0.04]"
                  >
                    <Thumbnail
                      media={album.coverImage}
                      alt={album.title}
                      className="h-full w-full"
                      rounded="rounded-none"
                    />
                  </Link>

                  <div className="px-5 py-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="truncate text-[15px] font-semibold tracking-[-0.02em]">
                          {album.title}
                        </h2>

                        <p className="mt-1 text-[10px] text-black/35">
                          {album.space.name} · {album.slug}
                        </p>
                      </div>

                      {busy && (
                        <Loader2
                          size={14}
                          className="mt-1 animate-spin text-black/25"
                        />
                      )}
                    </div>

                    {album.description && (
                      <p className="mt-3 line-clamp-2 text-[11px] leading-5 text-black/45">
                        {album.description}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Chip tone="gold">
                        <Layers
                          size={11}
                          strokeWidth={1.8}
                        />
                        {visible} visuel
                        {visible > 1 ? "s" : ""}
                      </Chip>

                      {hidden > 0 && (
                        <Chip tone="muted">
                          {hidden} masqué
                          {hidden > 1 ? "s" : ""}
                        </Chip>
                      )}

                      <span className="text-[10px] text-black/30">
                        position {album.position}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-black/[0.06] pt-4">
                      <div className="flex items-center gap-1.5">
                        <IconButton
                          label={
                            album.isActive
                              ? "Masquer l'album"
                              : "Publier l'album"
                          }
                          disabled={busy}
                          onClick={() =>
                            void patchAlbum(
                              album,
                              {
                                isActive: !album.isActive,
                              },
                              album.isActive
                                ? `« ${album.title} » est masqué.`
                                : `« ${album.title} » est en ligne.`
                            )
                          }
                        >
                          {album.isActive ? (
                            <Eye
                              size={14}
                              strokeWidth={1.7}
                            />
                          ) : (
                            <EyeOff
                              size={14}
                              strokeWidth={1.7}
                            />
                          )}
                        </IconButton>

                        <IconButton
                          label="Modifier l'album"
                          tone="gold"
                          disabled={busy}
                          onClick={() =>
                            setDialog({
                              open: true,
                              album,
                            })
                          }
                        >
                          <Pencil
                            size={14}
                            strokeWidth={1.7}
                          />
                        </IconButton>

                        <IconButton
                          label="Supprimer l'album"
                          tone="danger"
                          disabled={busy}
                          onClick={() =>
                            setConfirm(album)
                          }
                        >
                          <Trash2
                            size={14}
                            strokeWidth={1.7}
                          />
                        </IconButton>
                      </div>

                      <Link
                        href={`/admin/galleries/${album.id}`}
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-black/55 transition hover:text-black"
                      >
                        Ouvrir

                        <ChevronRight
                          size={13}
                          strokeWidth={1.8}
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* ------------------------------------------------------
            ALBUMS MASQUÉS
        ------------------------------------------------------ */}

        {hiddenAlbums.length > 0 && (
          <section className="mt-9 overflow-hidden rounded-[18px] border border-black/[0.07] bg-white">
            <div className="border-b border-black/[0.06] px-6 py-5">
              <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-black/30">
                Hors ligne
              </p>

              <h2 className="mt-1.5 text-[16px] font-semibold tracking-[-0.02em]">
                Albums masqués
              </h2>

              <p className="mt-2 text-[11px] leading-5 text-black/40">
                Un album masqué ne se liste plus côté public : il
                réapparaît ici dès qu'il porte au moins une image.
              </p>
            </div>

            <div className="divide-y divide-black/[0.06]">
              {hiddenAlbums.map((album) => {
                const busy = busyId === album.id;

                return (
                  <div
                    key={album.id}
                    className="flex items-center gap-4 px-6 py-4"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold">
                        {album.title}
                      </p>

                      <p className="mt-1 text-[10px] text-black/35">
                        {album.space?.name ?? "Espace inconnu"} ·
                        position {album.position}
                      </p>
                    </div>

                    {busy && (
                      <Loader2
                        size={14}
                        className="animate-spin text-black/25"
                      />
                    )}

                    <div className="flex items-center gap-1.5">
                      <IconButton
                        label="Publier de nouveau cet album"
                        tone="gold"
                        disabled={busy}
                        onClick={() =>
                          void patchAlbum(
                            album,
                            { isActive: true },
                            `« ${album.title} » est de nouveau en ligne.`
                          )
                        }
                      >
                        <Eye
                          size={14}
                          strokeWidth={1.7}
                        />
                      </IconButton>

                      <Link
                        href={`/admin/galleries/${album.id}`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white text-black/45 transition hover:border-black/20 hover:text-black"
                        aria-label={`Ouvrir ${album.title}`}
                      >
                        <ChevronRight
                          size={15}
                          strokeWidth={1.8}
                        />
                      </Link>

                      <IconButton
                        label="Supprimer l'album"
                        tone="danger"
                        disabled={busy}
                        onClick={() => setConfirm(album)}
                      >
                        <Trash2
                          size={14}
                          strokeWidth={1.7}
                        />
                      </IconButton>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <AlbumDialog
          open={dialog.open}
          album={dialog.album}
          spaces={spaces}
          albums={albums}
          onClose={() =>
            setDialog({ open: false, album: null })
          }
          onSaved={(message) => {
            setDialog({ open: false, album: null });

            flash.setSuccess(message);
            void load();
          }}
        />

        <ConfirmDialog
          open={confirm !== null}
          title="Supprimer cet album"
          description="L'album et toutes ses images seront retirés des galeries."
          details={
            confirm ? (
              <Notice tone="error">
                Les fichiers liés à «&nbsp;
                {confirm.title}
                &nbsp;» seront supprimés avec lui. Pour garder les
                visuels sans les publier, masquez l'album à la
                place.
              </Notice>
            ) : null
          }
          busy={confirming}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            if (confirm) {
              void deleteAlbum(confirm);
            }
          }}
        />
      </div>
    </div>
  );
}

/* ============================================================
   PASTILLE ESPACE
============================================================ */

function SpacePill({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[11px] font-semibold transition ${
        active
          ? "bg-[#141312] text-white"
          : "border border-black/[0.08] bg-white text-black/55 hover:border-black/15 hover:text-black"
      }`}
    >
      {label}

      {typeof count === "number" && (
        <span
          className={
            active ? "text-white/45" : "text-black/30"
          }
        >
          {count}
        </span>
      )}
    </button>
  );
}

/* ============================================================
   SQUELETTE
============================================================ */

function GalleriesSkeleton() {
  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1500px] animate-pulse">
        <div className="h-3 w-28 rounded bg-black/[0.06]" />

        <div className="mt-4 h-10 w-64 rounded bg-black/[0.07]" />

        <div className="mt-3 h-3 w-96 rounded bg-black/[0.05]" />

        <div className="mt-11 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((card) => (
            <div
              key={card}
              className="h-[420px] rounded-[18px] bg-white"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
