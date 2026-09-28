"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Camera,
  Eye,
  EyeOff,
  GalleryHorizontal,
  ImageOff,
  Loader2,
  Pencil,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import {
  MediaSummary,
  adminFetch,
  errorMessage,
} from "@/app/admin/components/admin-api";
import {
  AdminButton,
  IconButton,
  TextArea,
  TextInput,
} from "@/app/admin/components/admin-fields";
import {
  Chip,
  ConfirmDialog,
  EmptyState,
  Notice,
  StatGroup,
  useFlash,
} from "@/app/admin/components/admin-ui";
import { deleteMedia } from "@/app/admin/components/media-field";
import { AlbumDialog } from "../album-dialog";
import {
  GalleryAlbumRow,
  GalleryImageRow,
  SpaceRow,
  hiddenImageCount,
  nextPosition,
  visibleImageCount,
} from "../gallery-shared";

type AlbumPayload = { album: GalleryAlbumRow };

type Edit = {
  alt: string;
  caption: string;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function AlbumWorkspace({
  albumId,
}: {
  albumId: string;
}) {
  const [album, setAlbum] =
    useState<GalleryAlbumRow | null>(null);

  const [spaces, setSpaces] = useState<SpaceRow[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [edits, setEdits] = useState<Record<string, Edit>>({});

  const [uploading, setUploading] = useState<{
    done: number;
    total: number;
  } | null>(null);

  const [uploadError, setUploadError] = useState<string | null>(
    null
  );

  const [dialogOpen, setDialogOpen] = useState(false);

  const [confirm, setConfirm] =
    useState<GalleryImageRow | null>(null);
  const [confirming, setConfirming] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const flash = useFlash();

  /* ------------------------------------------------------------
      CHARGEMENT
  ------------------------------------------------------------ */

  const load = useCallback(
    () =>
      adminFetch<AlbumPayload>(`/api/gallery/albums/${albumId}`)
        .then((payload) => {
          setAlbum(payload.album);
          setMissing(false);
          setLoadError(null);
        })
        .catch((error) => {
          const message = errorMessage(error);

          if (message.toLowerCase().includes("introuvable")) {
            setMissing(true);
          } else {
            setLoadError(message);
          }
        })
        .finally(() => {
          setLoading(false);
        }),
    [albumId]
  );

  /* Rien n'est rendu avant la réponse : l'effet ne fait que lancer. */
  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    adminFetch<{ spaces: SpaceRow[] }>("/api/spaces")
      .then((payload) => setSpaces(payload.spaces ?? []))
      .catch(() => setSpaces([]));
  }, []);

  const orderedImages = useMemo(
    () =>
      [...(album?.images ?? [])].sort(
        (a, b) => a.position - b.position
      ),
    [album]
  );

  /* ------------------------------------------------------------
      ENVOI DE FICHIERS
  ------------------------------------------------------------ */

  async function uploadFiles(files: File[]) {
    if (!album) {
      return;
    }

    const oversized = files.find(
      (file) => file.size > MAX_FILE_SIZE
    );

    if (oversized) {
      setUploadError(
        `« ${oversized.name} » dépasse 10 MB. Compressez le fichier avant de l'envoyer.`
      );
      return;
    }

    setUploadError(null);
    setUploading({ done: 0, total: files.length });

    let position = nextPosition(album.images);
    let done = 0;

    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("category", "gallery-images");

        const uploaded = await adminFetch<{
          media: MediaSummary;
        }>("/api/uploads", {
          method: "POST",
          formData,
        });

        await adminFetch("/api/gallery/images", {
          method: "POST",
          body: {
            mediaId: uploaded.media.id,
            albumId: album.id,
            position,
            isActive: true,
          },
        });

        position += 1;
        done += 1;

        setUploading({ done, total: files.length });
      }

      await load();

      flash.setSuccess(
        `${done} visuel${done > 1 ? "s" : ""} ajouté${done > 1 ? "s" : ""} à « ${album.title} ».`
      );
    } catch (error) {
      setUploadError(errorMessage(error));

      if (done > 0) {
        await load();
      }
    } finally {
      setUploading(null);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  /* ------------------------------------------------------------
      MUTATIONS D'IMAGE
  ------------------------------------------------------------ */

  async function patchImage(
    image: GalleryImageRow,
    body: Record<string, unknown>,
    successText: string
  ) {
    setBusyId(image.id);

    try {
      await adminFetch(
        `/api/gallery/images/${image.id}`,
        { method: "PATCH", body }
      );

      setEdits((current) => {
        const next = { ...current };
        delete next[image.id];

        return next;
      });

      await load();
      flash.setSuccess(successText);
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  }

  async function reorderImage(
    image: GalleryImageRow,
    direction: -1 | 1
  ) {
    const index = orderedImages.findIndex(
      (row) => row.id === image.id
    );

    const target = index + direction;

    if (index < 0 || target < 0 || target >= orderedImages.length) {
      return;
    }

    const current = orderedImages[index];
    const neighbour = orderedImages[target];

    const equalPositions =
      current.position === neighbour.position;

    setBusyId(image.id);

    try {
      await adminFetch(
        `/api/gallery/images/${current.id}`,
        {
          method: "PATCH",
          body: {
            position: equalPositions
              ? target
              : neighbour.position,
          },
        }
      );

      await adminFetch(
        `/api/gallery/images/${neighbour.id}`,
        {
          method: "PATCH",
          body: {
            position: equalPositions
              ? index
              : current.position,
          },
        }
      );

      await load();
      flash.setSuccess("Ordre mis à jour.");
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  }

  async function setAsCover(image: GalleryImageRow) {
    if (!album || !image.media) {
      flash.setError(
        "Ce visuel n'a plus de fichier : il ne peut pas servir de couverture."
      );
      return;
    }

    setBusyId(image.id);

    try {
      await adminFetch(
        `/api/gallery/albums/${album.id}`,
        {
          method: "PATCH",
          body: { mediaId: image.media.id },
        }
      );

      await load();
      flash.setSuccess("Couverture mise à jour.");
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  }

  async function deleteImage(image: GalleryImageRow) {
    setConfirming(true);

    const mediaId = image.media?.id ?? null;

    /* La couverture peut partager ce fichier : on ne le retire
       que si aucun slot ne le réclame. */
    const usedAsCover = album?.coverImageId === mediaId;

    try {
      await adminFetch(
        `/api/gallery/images/${image.id}`,
        { method: "DELETE" }
      );

      if (mediaId && !usedAsCover) {
        await deleteMedia(mediaId);
      }

      setConfirm(null);

      await load();
      flash.setSuccess("Visuel retiré de l'album.");
    } catch (error) {
      flash.setError(errorMessage(error));
    } finally {
      setConfirming(false);
    }
  }

  /* ------------------------------------------------------------
      RENDU
  ------------------------------------------------------------ */

  if (loading) {
    return (
      <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-[1500px] animate-pulse">
          <div className="h-3 w-32 rounded bg-black/[0.06]" />

          <div className="mt-5 h-10 w-72 rounded bg-black/[0.07]" />

          <div className="mt-9 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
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

  if (missing) {
    return (
      <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-[1500px] rounded-[18px] border border-black/[0.07] bg-white">
          <EmptyState
            icon={GalleryHorizontal}
            title="Cet album n'existe plus"
            text="Il a peut-être été supprimé pendant que cette page était ouverte."
            action={
              <Link
                href="/admin/galleries"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#141312] px-4 text-[11px] font-semibold text-white"
              >
                <ArrowLeft size={14} />
                Retour aux galeries
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (loadError || !album) {
    return (
      <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
        <div className="mx-auto flex min-h-[40vh] w-full max-w-[900px] flex-col items-center justify-center text-center">
          <h1 className="text-[22px] font-semibold tracking-[-0.03em]">
            L’album n’a pas pu être chargé
          </h1>

          <p className="mt-2 max-w-md text-[13px] leading-6 text-black/45">
            {loadError}
          </p>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void load();
            }}
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[#141312] px-5 text-[11px] font-semibold text-white"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  const visible = visibleImageCount(album);
  const hidden = hiddenImageCount(album);

  return (
    <div className="px-5 py-8 sm:px-7 lg:px-10 lg:py-10">
      <div className="mx-auto w-full max-w-[1500px]">
        <Link
          href="/admin/galleries"
          className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-black/35 transition hover:text-black"
        >
          <ArrowLeft size={13} strokeWidth={1.8} />
          Galeries
        </Link>

        {/* ------------------------------------------------------
            EN-TÊTE DE L'ALBUM
        ------------------------------------------------------ */}

        <header className="mt-5 flex flex-col gap-6 border-b border-black/[0.07] pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 gap-5">
            <div className="hidden h-[96px] w-[128px] shrink-0 overflow-hidden rounded-[14px] bg-black/[0.05] sm:block">
              {album.coverImage?.url ? (
                <img
                  src={album.coverImage.url}
                  alt={album.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <ImageOff
                    size={18}
                    strokeWidth={1.5}
                    className="text-black/20"
                  />
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
                <GalleryHorizontal
                  size={13}
                  strokeWidth={1.7}
                />

                <span>{album.space.name}</span>

                {!album.isActive && (
                  <Chip tone="muted">Masqué</Chip>
                )}
              </div>

              <h1 className="text-[28px] font-semibold tracking-[-0.035em] sm:text-[34px]">
                {album.title}
              </h1>

              <p className="mt-2 max-w-2xl text-[13px] leading-6 text-black/45">
                {album.description ??
                  "Cet album n'a pas de description."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <AdminButton
              variant="outline"
              onClick={() => setDialogOpen(true)}
            >
              <Pencil size={15} strokeWidth={1.7} />
              Modifier l’album
            </AdminButton>

            <AdminButton
              onClick={() =>
                inputRef.current?.click()
              }
              disabled={uploading !== null}
            >
              {uploading ? (
                <Loader2
                  size={15}
                  className="animate-spin"
                />
              ) : (
                <Upload size={15} strokeWidth={1.7} />
              )}
              Ajouter des visuels
            </AdminButton>
          </div>
        </header>

        <StatGroup
          items={[
            {
              label: "Visuels publiés",
              value: visible,
              detail: "dans cet album",
            },
            {
              label: "Masqués",
              value: hidden,
              detail: "conservés, non publiés",
            },
            {
              label: "Position",
              value: album.position,
              detail: "ordre entre albums",
            },
            {
              label: "Slug",
              value: album.slug,
              detail: "généré depuis le titre",
            },
          ]}
        />

        {/* ------------------------------------------------------
            BANDEAU D'ENVOI
        ------------------------------------------------------ */}

        <div className="mt-6 rounded-[18px] border border-dashed border-black/[0.13] bg-white px-5 py-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[12px] font-semibold text-black/75">
                Déposez vos visuels ici
              </p>

              <p className="mt-1 text-[11px] leading-5 text-black/40">
                JPEG, PNG, WEBP ou AVIF — 10 MB par fichier. Chaque
                envoi crée une image dans l’album, à la suite des
                autres.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {uploading && (
                <span className="inline-flex items-center gap-2 text-[11px] font-medium text-black/50">
                  <Loader2
                    size={14}
                    className="animate-spin"
                  />
                  {uploading.done} / {uploading.total}
                </span>
              )}

              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading !== null}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-semibold text-black/65 transition hover:border-black/20 hover:text-black disabled:opacity-50"
              >
                <Upload size={14} strokeWidth={1.7} />
                Choisir des fichiers
              </button>
            </div>
          </div>

          {uploadError && (
            <div className="mt-4">
              <Notice tone="error">{uploadError}</Notice>
            </div>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(event) => {
            const files = event.target.files;

            if (files && files.length > 0) {
              void uploadFiles(Array.from(files));
            }
          }}
        />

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
            IMAGES
        ------------------------------------------------------ */}

        {orderedImages.length === 0 ? (
          <div className="mt-7 rounded-[18px] border border-black/[0.07] bg-white">
            <EmptyState
              icon={GalleryHorizontal}
              title="Cet album est vide"
              text="Aucun visuel rangé pour l'instant. Les fichiers que vous enverrez ici apparaîtront dans la galerie de l'espace, dans l'ordre que vous leur donnerez."
              action={
                <AdminButton
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                >
                  <Upload size={14} strokeWidth={1.8} />
                  Ajouter des visuels
                </AdminButton>
              }
            />
          </div>
        ) : (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {orderedImages.map((image, index) => {
              const edit = edits[image.id] ?? {
                alt: image.alt ?? "",
                caption: image.caption ?? "",
              };

              const dirty =
                edit.alt !== (image.alt ?? "") ||
                edit.caption !== (image.caption ?? "");

              const busy = busyId === image.id;

              return (
                <article
                  key={image.id}
                  className="overflow-hidden rounded-[18px] border border-black/[0.07] bg-white"
                >
                  <div className="relative aspect-[4/3] bg-black/[0.04]">
                    {image.media?.url ? (
                      <img
                        src={image.media.url}
                        alt={
                          image.alt ??
                          image.media.alt ??
                          album.title
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-black/25">
                        <ImageOff
                          size={20}
                          strokeWidth={1.5}
                        />

                        <span className="text-[10px]">
                          Fichier manquant
                        </span>
                      </div>
                    )}

                    {!image.isActive && (
                      <div className="absolute left-3 top-3">
                        <Chip tone="muted">Masqué</Chip>
                      </div>
                    )}

                    {album.coverImageId &&
                      album.coverImageId ===
                        image.mediaId && (
                      <div className="absolute right-3 top-3">
                        <Chip tone="gold">
                          <Camera
                            size={10}
                            strokeWidth={1.8}
                          />
                          Couverture
                        </Chip>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 px-4 py-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/30">
                        Position {image.position}
                      </p>

                      <div className="flex items-center gap-1.5">
                        <IconButton
                          label="Monter le visuel"
                          disabled={index === 0 || busy}
                          onClick={() =>
                            void reorderImage(
                              image,
                              -1
                            )
                          }
                        >
                          <ArrowUp
                            size={13}
                            strokeWidth={1.7}
                          />
                        </IconButton>

                        <IconButton
                          label="Descendre le visuel"
                          disabled={
                            index ===
                              orderedImages.length - 1 ||
                            busy
                          }
                          onClick={() =>
                            void reorderImage(
                              image,
                              1
                            )
                          }
                        >
                          <ArrowDown
                            size={13}
                            strokeWidth={1.7}
                          />
                        </IconButton>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`alt-${image.id}`}
                        className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35"
                      >
                        Texte alternatif
                      </label>

                      <TextInput
                        id={`alt-${image.id}`}
                        value={edit.alt}
                        placeholder="Décrire la scène pour un lecteur d'écran"
                        onChange={(event) =>
                          setEdits((current) => ({
                            ...current,
                            [image.id]: {
                              ...edit,
                              alt: event.target.value,
                            },
                          }))
                        }
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`caption-${image.id}`}
                        className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35"
                      >
                        Légende
                      </label>

                      <TextArea
                        id={`caption-${image.id}`}
                        rows={2}
                        value={edit.caption}
                        placeholder="Ce que le visiteur lit sous l'image"
                        onChange={(event) =>
                          setEdits((current) => ({
                            ...current,
                            [image.id]: {
                              ...edit,
                              caption:
                                event.target.value,
                            },
                          }))
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-black/[0.06] pt-3">
                      {dirty ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            void patchImage(
                              image,
                              {
                                alt: edit.alt.trim() || null,
                                caption:
                                  edit.caption.trim() ||
                                  null,
                              },
                              "Légende enregistrée."
                            )
                          }
                          className="inline-flex h-9 items-center gap-2 rounded-full bg-[#141312] px-4 text-[11px] font-semibold text-white transition hover:bg-black disabled:opacity-50"
                        >
                          <Save size={13} strokeWidth={1.8} />
                          Enregistrer
                        </button>
                      ) : (
                        <span className="text-[10px] text-black/25">
                          À jour
                        </span>
                      )}

                      <div className="flex items-center gap-1.5">
                        <IconButton
                          label="Définir comme couverture"
                          tone="gold"
                          disabled={busy || !image.media}
                          onClick={() =>
                            void setAsCover(image)
                          }
                        >
                          <Camera
                            size={13}
                            strokeWidth={1.7}
                          />
                        </IconButton>

                        <IconButton
                          label={
                            image.isActive
                              ? "Masquer ce visuel"
                              : "Publier ce visuel"
                          }
                          disabled={busy}
                          onClick={() =>
                            void patchImage(
                              image,
                              {
                                isActive:
                                  !image.isActive,
                              },
                              image.isActive
                                ? "Visuel masqué."
                                : "Visuel publié."
                            )
                          }
                        >
                          {image.isActive ? (
                            <Eye
                              size={13}
                              strokeWidth={1.7}
                            />
                          ) : (
                            <EyeOff
                              size={13}
                              strokeWidth={1.7}
                            />
                          )}
                        </IconButton>

                        <IconButton
                          label="Retirer ce visuel"
                          tone="danger"
                          disabled={busy}
                          onClick={() =>
                            setConfirm(image)
                          }
                        >
                          <Trash2
                            size={13}
                            strokeWidth={1.7}
                          />
                        </IconButton>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* ------------------------------------------------------
            DIALOGUES
        ------------------------------------------------------ */}

        {dialogOpen && (
          <AlbumDialog
            open={dialogOpen}
            album={album}
            spaces={spaces}
            albums={[album]}
            onClose={() => setDialogOpen(false)}
            onSaved={(message, updated) => {
              setDialogOpen(false);

              if (updated) {
                setAlbum(updated);
              }

              flash.setSuccess(message);
              void load();
            }}
          />
        )}

        <ConfirmDialog
          open={confirm !== null}
          title="Retirer ce visuel"
          description="L'image quitte l'album et son fichier est supprimé du stockage."
          details={
            confirm ? (
              <Notice tone="error">
                Retirer un visuel publié ne peut pas être annulé :
                la photo devra être renvoyée pour revenir dans
                l’album. Pour la garder sans la montrer, masquez-la
                à la place.
              </Notice>
            ) : null
          }
          busy={confirming}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            if (confirm) {
              void deleteImage(confirm);
            }
          }}
        />
      </div>
    </div>
  );
}
