"use client";

/*                 CONSOLE — CASE D'IMAGE ET ENVOI DU FICHIER                  */

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

import {
  messageFrom,
  uploadMedia,
  type ConsoleMediaSlot,
  type UploadCategory,
} from "@/lib/admin/console";

import { Photo } from "@/components/photo";
export type MediaValue = { id: string; url: string; alt: string | null };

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

      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-[12px] font-medium text-console-note">{label}</p>

      <div className="flex items-center gap-3">
        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-console-line bg-console-nuage">
          {value ? (
            <Photo
              src={value.url}
              alt={value.alt ?? "Image téléversée"}
              className="h-full w-full object-cover"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              unoptimized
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

          <p className="mt-1 text-[12px] leading-4 text-console-note-claire">
            JPEG, PNG, WEBP ou AVIF · 10 Mo maximum.
          </p>

          {error ? (
            <p className="mt-1 text-[12px] leading-4 text-console-rouge">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
