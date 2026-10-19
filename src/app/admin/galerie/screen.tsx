"use client";

/* -------------------------------------------------------------------------- */
/*                       CONSOLE — ÉCRAN GALERIE                              */
/* -------------------------------------------------------------------------- */
/*
 * Les albums de la galerie et leurs photos. `GET /api/gallery/albums` rend
 * déjà chaque album avec ses photos attachées, dans l'ordre de `position` :
 * un seul appel suffit pour les deux niveaux.
 *
 * Trois lois de cette route gouvernent l'écran, et elles sont écrites sur la
 * page plutôt que laissées deviner :
 *
 *   - La liste ne montre QUE ce qui est actif : albums masqués et photos
 *     masquées n'y passent pas. Décocher « visible » retire donc la ligne de
 *     cet écran — c'est le geste de retrait prévu, aucune ligne ne se
 *     supprime, et `DELETE` n'est jamais appelé ici.
 *   - Un fichier ne sert qu'une fois (`coverImageId`, `mediaId` sont uniques
 *     en base). Ajouter une photo = envoyer un fichier ; en remplacer une =
 *     envoyer un autre fichier.
 *   - Le filtre d'espace est lu par le serveur (`?space=`), pas trié après
 *     coup : la liste rendue est déjà celle de l'espace demandé.
 *
 * L'envoi multiple se fait photo par photo : chaque fichier est déposé sur
 * `/api/uploads`, puis la ligne `galleryImage` est créée avec l'identifiant
 * rendu. Un échec au milieu n'annule pas les autres — l'écran dit lesquels
 * sont passés.
 */

import { ImagePlus, Loader2, Plus, RefreshCw } from "lucide-react";
import { useRef, useState } from "react";

import {
  CONSOLE_ROUTES,
  createConsoleRow,
  messageFrom,
  patchConsoleRow,
  uploadMedia,
  type ConsoleAlbum,
  type ConsoleGalleryImage,
  type ConsoleListPath,
  type ConsoleSpace,
} from "@/lib/admin/console";
import { useConsoleTable } from "@/lib/admin/use-console-table";
import { SPACE_LABELS, type SpaceType } from "@/lib/nubi/api";
import {
  Button,
  EmptyState,
  ErrorNote,
  PageHeader,
  Panel,
  ReportStrip,
  Skeleton,
} from "../ui";
import { AlbumForm, ImageForm } from "./forms";

const ALBUMS = CONSOLE_ROUTES.albums;
const IMAGES = CONSOLE_ROUTES.images;
const SPACES = CONSOLE_ROUTES.spaces;

const SPACE_FILTERS: { key: SpaceType | ""; label: string }[] = [
  { key: "", label: "Les trois espaces" },
  { key: "TERRASSE", label: SPACE_LABELS.TERRASSE },
  { key: "RESTAURANT", label: SPACE_LABELS.RESTAURANT },
  { key: "BOITE", label: SPACE_LABELS.BOITE },
];

type Editing =
  | { kind: "album-new" }
  | { kind: "album"; album: ConsoleAlbum }
  | { kind: "image"; image: ConsoleGalleryImage; album: ConsoleAlbum }
  | { kind: "image-new"; album: ConsoleAlbum };

/* Où en est l'envoi multiple d'un album : `null` quand rien ne tourne. */
type UploadState = { albumId: string; done: number; total: number };

export function GalerieScreen() {
  const [spaceFilter, setSpaceFilter] = useState<SpaceType | "">("");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [isWriting, setIsWriting] = useState(false);
  const [upload, setUpload] = useState<UploadState | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  /* Le refus d'une fiche s'écrit dans la fiche, pas sur le bandeau de la
     liste : elle est posée par-dessus l'écran, et un geste manqué se lit là
     où le geste a été fait. */
  const [formError, setFormError] = useState<string | null>(null);

  const {
    rows: albums,
    isLoading,
    loadError,
    busyId,
    report,
    setReport,
    reload,
  } = useConsoleTable<ConsoleAlbum>(ALBUMS, spaceFilter ? { space: spaceFilter } : {});

  const { rows: spaces } = useConsoleTable<ConsoleSpace>(SPACES);

  const photoCount = albums.reduce(
    (total, album) => total + album.images.length,
    0
  );

  const isBusy = isWriting || busyId !== null || upload !== null;

  function openForm(next: Editing) {
    setFormError(null);
    setEditing(next);
  }

  async function save<
    Row extends { id: string; title?: string; alt?: string | null }
  >(
    route: ConsoleListPath,
    body: Record<string, unknown>,
    id: string | null,
    label: string
  ): Promise<Row | null> {
    setIsWriting(true);
    setFormError(null);

    try {
      const row = id
        ? await patchConsoleRow<Row>(route, id, body)
        : await createConsoleRow<Row>(route, body);

      /* La liste se relit plutôt que de se corriger à la main : une photo
         déplacée change d'album, un album changé de titre change d'adresse. */
      reload();
      setReport({
        kind: "ok",
        text: `${label} · ${row.title ?? row.alt ?? "photo"}`,
      });

      return row;
    } catch (error) {
      setFormError(messageFrom(error));

      return null;
    } finally {
      setIsWriting(false);
    }
  }

  /* Les fichiers s'envoient l'un après l'autre : la case d'illustration
     n'accepte qu'un média fraichement déposé, et un envoi parallèle ne
     dirait pas lequel a manqué. */
  async function addPhotos(album: ConsoleAlbum, files: File[]) {
    if (files.length === 0) return;

    setUploadError(null);
    setUpload({ albumId: album.id, done: 0, total: files.length });

    /* Les nouvelles photos se rangent à la fin de l'album : la route écrit
       `position: 0` par défaut, ce qui les mettrait en tête. */
    const firstFreeSlot = album.images.length;

    let added = 0;
    const failures: string[] = [];

    for (const [index, file] of files.entries()) {
      try {
        const media = await uploadMedia(file, "gallery-images");

        await createConsoleRow<{ id: string }>(IMAGES, {
          mediaId: media.id,
          albumId: album.id,
          position: firstFreeSlot + index,
          isActive: true,
        });

        added += 1;
      } catch (error) {
        failures.push(`${file.name} : ${messageFrom(error)}`);
      }

      setUpload({ albumId: album.id, done: index + 1, total: files.length });
    }

    reload();
    setUpload(null);

    if (failures.length > 0) {
      setUploadError(failures.join(" · "));
    }

    setReport(
      added > 0
        ? {
            kind: "ok",
            text: `${added} photo${added > 1 ? "s" : ""} ajoutée${
              added > 1 ? "s" : ""
            } à « ${album.title} »`,
          }
        : { kind: "err", text: "Aucune photo n'a été ajoutée" }
    );
  }

  return (
    <>
      <PageHeader
        title="Galerie"
        note={
          isLoading
            ? "Lecture de la galerie…"
            : `${albums.length} album${albums.length > 1 ? "s" : ""} visible${
                albums.length > 1 ? "s" : ""
              } · ${photoCount} photo${photoCount > 1 ? "s" : ""}`
        }
        actions={
          <>
            <Button onClick={reload} disabled={isLoading}>
              <RefreshCw size={14} strokeWidth={1.8} />
              Actualiser
            </Button>

            <Button
              variant="primary"
              disabled={spaces.length === 0}
              onClick={() => openForm({ kind: "album-new" })}
            >
              <Plus size={14} strokeWidth={1.9} />
              Nouvel album
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-1.5 rounded-lg border border-console-line bg-console-fond p-3">
        {SPACE_FILTERS.map((item) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={spaceFilter === item.key}
            onClick={() => setSpaceFilter(item.key)}
            className={`h-8 rounded-md px-3 text-[12px] font-medium transition-colors ${
              spaceFilter === item.key
                ? "bg-console-accent-pale text-console-accent-fonce"
                : "text-console-note hover:bg-console-nuage hover:text-console-encre"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <ErrorNote>{uploadError}</ErrorNote>

      <div className="mt-3">
        <ReportStrip report={report} />
      </div>

      {isLoading ? (
        <Panel>
          <Skeleton rows={6} />
        </Panel>
      ) : loadError ? (
        <Panel>
          <ErrorNote>{loadError}</ErrorNote>
        </Panel>
      ) : albums.length === 0 ? (
        <Panel>
          <EmptyState
            title={
              spaceFilter
                ? "Aucun album visible pour cet espace"
                : "La galerie est vide"
            }
            note="Un album tient les photos d'un espace. Un album masqué ne se montre ni sur le site, ni dans cette liste."
            action={
              spaces.length > 0 ? (
                <Button
                  variant="primary"
                  onClick={() => openForm({ kind: "album-new" })}
                >
                  <Plus size={14} strokeWidth={1.9} />
                  Nouvel album
                </Button>
              ) : null
            }
          />
        </Panel>
      ) : (
        <div className="space-y-4">
          {albums.map((album) => (
            <AlbumPanel
              key={album.id}
              album={album}
              upload={upload}
              isBusy={isBusy}
              onEdit={() => openForm({ kind: "album", album })}
              onAddPhotos={(files) => addPhotos(album, files)}
              onNewPhoto={() => openForm({ kind: "image-new", album })}
              onEditPhoto={(image) => openForm({ kind: "image", image, album })}
            />
          ))}
        </div>
      )}

      <p className="mt-3 text-[12px] leading-5 text-console-note">
        Cette liste ne montre que les albums et les photos visibles : cocher
        « visible » hors service retire la ligne d&apos;ici comme du site, sans
        rien supprimer. Un fichier ne sert qu&apos;une fois — remplacer une
        photo envoie un nouveau fichier, jamais l&apos;ancien.
      </p>

      {editing ? (
        <EditingForm
          editing={editing}
          albums={albums}
          spaces={spaces}
          error={formError}
          isBusy={isBusy}
          onClose={() => setEditing(null)}
          onSaveAlbum={(body, album) =>
            save<ConsoleAlbum>(
              ALBUMS,
              body,
              album ? album.id : null,
              album ? "Album enregistré" : "Album créé"
            )
          }
          onSaveImage={(body, id) =>
            save<ConsoleGalleryImage>(
              IMAGES,
              body,
              id,
              id ? "Photo enregistrée" : "Photo ajoutée"
            )
          }
        />
      ) : null}
    </>
  );
}

/* ============================================================
   PANEL D'UN ALBUM
   ============================================================ */

function AlbumPanel({
  album,
  upload,
  isBusy,
  onEdit,
  onAddPhotos,
  onNewPhoto,
  onEditPhoto,
}: {
  album: ConsoleAlbum;
  upload: UploadState | null;
  isBusy: boolean;
  onEdit: () => void;
  onAddPhotos: (files: File[]) => void;
  onNewPhoto: () => void;
  onEditPhoto: (image: ConsoleGalleryImage) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const isUploadingHere = upload?.albumId === album.id;

  return (
    <Panel
      title={album.title}
      note={`${album.space?.name ?? "Sans espace"} · ${
        album.images.length
      } photo${album.images.length > 1 ? "s" : ""} · ordre ${album.position}`}
      actions={
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            aria-label={`Ajouter des photos à ${album.title}`}
            className="sr-only"
            onChange={(event) => {
              const files = Array.from(event.target.files ?? []);

              /* Le champ se vide après la lecture des fichiers : sans cela,
                 le même lot choisi deux fois ne déclenche rien. */
              event.target.value = "";

              onAddPhotos(files);
            }}
          />

          <Button
            size="sm"
            disabled={isBusy}
            onClick={() => inputRef.current?.click()}
          >
            {isUploadingHere ? (
              <Loader2 size={13} strokeWidth={1.9} className="animate-spin" />
            ) : (
              <ImagePlus size={13} strokeWidth={1.8} />
            )}

            {isUploadingHere
              ? `Envoi ${upload?.done ?? 0}/${upload?.total ?? 0}`
              : "Ajouter des images"}
          </Button>

          <Button size="sm" disabled={isBusy} onClick={onNewPhoto}>
            <Plus size={13} strokeWidth={1.9} />
            Photo avec légende
          </Button>

          <Button size="sm" onClick={onEdit}>
            Modifier
          </Button>
        </>
      }
    >
      {album.images.length === 0 ? (
        <p className="text-[13px] text-console-note">
          Aucune photo visible dans cet album.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {album.images.map((image) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => onEditPhoto(image)}
                className="block w-full rounded-md px-1 py-1 text-left transition-colors hover:bg-console-nuage"
              >
                <span className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md border border-console-line bg-console-nuage">
                  {image.media ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image.media.url}
                      alt={image.alt ?? image.media.alt ?? ""}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[11px] text-console-note-claire">
                      Fichier détaché
                    </span>
                  )}
                </span>

                <span className="mt-1.5 block truncate text-[12px] text-console-encre">
                  {image.caption || image.alt || "Sans légende"}
                </span>

                <span className="block truncate text-[11px] tabular-nums text-console-note-claire">
                  {`Ordre ${image.position}`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/* ============================================================
   FICHE D'ÉDITION
   ============================================================ */

function EditingForm({
  editing,
  albums,
  spaces,
  error,
  isBusy,
  onClose,
  onSaveAlbum,
  onSaveImage,
}: {
  editing: Editing;
  albums: ConsoleAlbum[];
  spaces: ConsoleSpace[];
  error: string | null;
  isBusy: boolean;
  onClose: () => void;
  onSaveAlbum: (
    body: Record<string, unknown>,
    album: ConsoleAlbum | null
  ) => Promise<ConsoleAlbum | null>;
  onSaveImage: (
    body: Record<string, unknown>,
    id: string | null
  ) => Promise<ConsoleGalleryImage | null>;
}) {
  if (editing.kind === "image" || editing.kind === "image-new") {
    return (
      <ImageForm
        key={
          editing.kind === "image"
            ? editing.image.id
            : `new-${editing.album.id}`
        }
        image={editing.kind === "image" ? editing.image : null}
        album={editing.album}
        albums={albums}
        error={error}
        isBusy={isBusy}
        onClose={onClose}
        onSubmit={onSaveImage}
      />
    );
  }

  return (
    <AlbumForm
      key={editing.kind === "album" ? editing.album.id : "album-new"}
      album={editing.kind === "album" ? editing.album : null}
      spaces={spaces}
      error={error}
      isBusy={isBusy}
      onClose={onClose}
      onSubmit={(body, album) => onSaveAlbum(body, album)}
    />
  );
}
