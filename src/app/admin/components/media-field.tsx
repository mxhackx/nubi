"use client";

import { useRef, useState } from "react";
import {
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Trash2,
} from "lucide-react";
import {
  MediaSummary,
  adminFetch,
  errorMessage,
} from "./admin-api";

/* ============================================================
   ADMIN — CHAMP IMAGE

   Chaque emplacement d'image du projet est une ligne Media liée
   par un champ @unique (imageId / coverImageId / mediaId) :
   une seule Media par emplacement. On envoie donc le fichier
   dans /api/uploads, puis on ne transmet que la mediaId.
   Un mediaId null délie l'emplacement.
============================================================ */

export type UploadCategory =
  | "menu-sections"
  | "menu-items"
  | "gallery-albums"
  | "gallery-images";

export function MediaField({
  label,
  hint,
  category,
  value,
  onChange,
  disabled,
  ratio = "aspect-[4/3]",
}: {
  label: string;
  hint?: string;
  category: UploadCategory;
  value: MediaSummary | null;
  onChange: (
    mediaId: string | null,
    media: MediaSummary | null
  ) => void;
  disabled?: boolean;
  ratio?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("category", category);

      if (value?.alt) {
        formData.append("alt", value.alt);
      }

      const payload = await adminFetch<{
        media: MediaSummary;
      }>("/api/uploads", {
        method: "POST",
        formData,
      });

      onChange(payload.media.id, payload.media);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40">
          {label}
        </span>

        {hint && (
          <span className="text-[10px] text-black/35">
            {hint}
          </span>
        )}
      </div>

      <div className="flex gap-4">
        <div
          className={`relative w-[136px] shrink-0 overflow-hidden rounded-[12px] border border-black/[0.08] bg-black/[0.04] ${ratio}`}
        >
          {value?.url ? (
            <img
              src={value.url}
              alt={value.alt ?? label}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ImageIcon
                size={20}
                strokeWidth={1.4}
                className="text-black/20"
              />
            </div>
          )}

          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#1C1B1A]/55">
              <Loader2
                size={18}
                className="animate-spin text-white"
              />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-black/[0.09] bg-white px-4 text-[11px] font-semibold text-black/65 transition hover:border-black/20 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? (
                <Loader2
                  size={14}
                  className="animate-spin"
                />
              ) : (
                <ImagePlus size={14} strokeWidth={1.7} />
              )}

              {value ? "Remplacer" : "Choisir un fichier"}
            </button>

            {value && (
              <button
                type="button"
                disabled={disabled || uploading}
                onClick={() => onChange(null, null)}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-[#9B2C2C]/15 px-4 text-[11px] font-semibold text-[#9B2C2C]/70 transition hover:bg-[#9B2C2C]/[0.05] hover:text-[#9B2C2C] disabled:opacity-50"
              >
                <Trash2 size={14} strokeWidth={1.7} />
                Retirer
              </button>
            )}
          </div>

          <p className="mt-3 text-[10px] leading-4 text-black/35">
            JPEG, PNG, WEBP ou AVIF — 10 MB maximum.
          </p>

          {error && (
            <p className="mt-2 text-[11px] leading-4 text-[#9B2C2C]">
              {error}
            </p>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];

          if (file) {
            void upload(file);
          }
        }}
      />
    </div>
  );
}

/* ============================================================
   ADMIN — VIGNETTE
============================================================ */

export function Thumbnail({
  media,
  alt,
  className = "h-[52px] w-[72px]",
  rounded = "rounded-[9px]",
}: {
  media: MediaSummary | null | undefined;
  alt: string;
  className?: string;
  rounded?: string;
}) {
  return (
    <div
      className={`${className} ${rounded} shrink-0 overflow-hidden bg-black/[0.045]`}
    >
      {media?.url ? (
        <img
          src={media.url}
          alt={media.alt ?? alt}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <ImageIcon
            size={15}
            strokeWidth={1.5}
            className="text-black/20"
          />
        </div>
      )}
    </div>
  );
}

/* ============================================================
   ADMIN — NETTOYAGE D'UN MÉDIA ORPHELIN

   Quand un emplacement est remplacé ou retiré, l'ancienne Media
   n'est plus référencée (relation en SetNull). On tente de
   supprimer le fichier, sans jamais bloquer l'éditeur si la
   route répond en erreur.
============================================================ */

export async function deleteMedia(mediaId: string | null) {
  if (!mediaId) {
    return;
  }

  try {
    await adminFetch(`/api/uploads/${mediaId}`, {
      method: "DELETE",
    });
  } catch {
    /* Le média reste en base : rien d'visible côté carte. */
  }
}
