"use client";

/* -------------------------------------------------------------------------- */
/*                 CONSOLE — CASE D'IMAGE ET ENVOI DU FICHIER                  */
/* -------------------------------------------------------------------------- */
/*
 * Une seule façon de poser une photo dans la console : l'administrateur
 * choisit un fichier, `POST /api/uploads` le dépose sur le stockage et rend
 * un média, et la fiche de l'entité enregistre ensuite `mediaId`. La route
 * d'upload ne connaît que sept catégories — le champ d'affichage n'est donc
 * pas une chaîne libre.
 *
 * Ce que la base impose et que l'écran doit dire : un média ne se pose
 * qu'une fois (`imageId`, `coverImageId` et `mediaId` sont des clés uniques
 * en base). Retirer une image détache le média de la ligne ; la remettre
 * demande un nouvel envoi, pas la réutilisation de l'ancien identifiant.
 */

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

import {
  messageFrom,
  uploadMedia,
  type ConsoleMediaSlot,
  type UploadCategory,
} from "@/lib/admin/console";

export type MediaValue = { id: string; url: string; alt: string | null };

/* Une ligne média lue dans la base (`image`, `coverImage`, `media` — peut être
   absente) vers la case d'envoi. La console ne montre jamais un identifiant nu :
   la case doit dire ce qu'elle porte déjà. */
export function mediaOf(
  image: ConsoleMediaSlot | null | undefined
): MediaValue | null {
  return image ? { id: image.id, url: image.url, alt: image.alt } : null;
}

export function UploadControl({
  category,
  label,
  value,
  onChange,
}: {
  category: UploadCategory;
  label: string;
  value: MediaValue | null;
  onChange: (next: MediaValue | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;

    setError(null);
    setIsUploading(true);

    try {
      const media = await uploadMedia(file, category);

      onChange({ id: media.id, url: media.url, alt: media.alt });
    } catch (caught) {
      setError(messageFrom(caught));
    } finally {
      setIsUploading(false);

      /* Sans ce vidage, le même fichier choisi deux fois ne déclenche
         aucun événement et l'écran ne peut pas reprendre un envoi raté. */
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-[12px] font-medium text-console-note">{label}</p>

      <div className="flex items-center gap-3">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-console-line bg-console-nuage">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value.url}
              alt={value.alt ?? ""}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlus
              size={18}
              strokeWidth={1.6}
              className="text-console-note-claire"
            />
          )}
        </span>

        <div className="min-w-0">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            aria-label={label}
            className="sr-only"
            onChange={(event) => pick(event.target.files?.[0])}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-console-line bg-console-fond px-2.5 text-[12px] font-medium text-console-encre transition-colors hover:bg-console-nuage disabled:cursor-wait disabled:opacity-50"
            >
              {isUploading ? (
                <Loader2 size={14} strokeWidth={1.8} className="animate-spin" />
              ) : (
                <ImagePlus size={14} strokeWidth={1.8} />
              )}

              {isUploading ? "Envoi en cours" : value ? "Remplacer" : "Choisir"}
            </button>

            {value ? (
              <button
                type="button"
                disabled={isUploading}
                onClick={() => onChange(null)}
                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[12px] text-console-note transition-colors hover:bg-console-rouge-pale hover:text-console-rouge"
              >
                <Trash2 size={14} strokeWidth={1.7} />
                Retirer
              </button>
            ) : null}
          </div>

          <p className="mt-1 text-[11px] leading-4 text-console-note-claire">
            JPEG, PNG, WEBP ou AVIF · 10 Mo maximum.
          </p>

          {error ? (
            <p className="mt-1 text-[11px] leading-4 text-console-rouge">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
