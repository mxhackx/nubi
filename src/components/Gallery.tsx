"use client";

/* Petite galerie : huit visuels, et un lightbox sobre pour les regarder
   vraiment. Flèches et Échap au clavier. */

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import Reveal from "./Reveal";
import { GALLERY } from "@/lib/content";

export default function Gallery() {
  const [open, setOpen] = useState<number | null>(null);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback(
    (delta: number) => setOpen((i) => (i === null ? i : (i + delta + GALLERY.length) % GALLERY.length)),
    []
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.dataset.intro = "1"; // bloque le défilement du fond
    return () => {
      window.removeEventListener("keydown", onKey);
      delete document.documentElement.dataset.intro;
    };
  }, [open, close, step]);

  return (
    <section id="galerie" className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Reveal>
              <p className="eyebrow">Galerie</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="face-display mt-5 text-[clamp(2.1rem,4.8vw,3.2rem)]">
                Le lieu, en huit images
              </h2>
            </Reveal>
          </div>
          <Reveal delay={140}>
            <p className="max-w-[16rem] text-sm leading-relaxed text-ink-soft">
              Cliquez pour agrandir. Les photos viennent du lieu, jamais d’une banque d’images.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {GALLERY.map((photo, index) => (
            <Reveal as="li" key={photo.src} delay={(index % 4) * 70}>
              <button
                type="button"
                onClick={() => setOpen(index)}
                aria-label={`Agrandir : ${photo.alt}`}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-photo)]"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 23vw"
                  className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.05]"
                />
                <span className="absolute inset-x-0 bottom-0 translate-y-full bg-ink/72 px-3 py-2 text-left text-[0.6875rem] text-canvas transition-transform duration-500 group-hover:translate-y-0">
                  {photo.alt}
                </span>
              </button>
            </Reveal>
          ))}
        </ul>
      </div>

      {open !== null && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-canvas/97 px-4 py-10 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={GALLERY[open].alt}
          onClick={close}
        >
          <figure className="relative max-h-full w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[4/5] max-h-[74vh] w-full overflow-hidden rounded-[var(--radius-photo)] sm:aspect-[16/10]">
              <Image
                src={GALLERY[open].src}
                alt={GALLERY[open].alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
            <figcaption className="mt-4 flex items-center justify-between gap-4 text-sm text-ink-soft">
              <span>{GALLERY[open].alt}</span>
              <span className="tabular-nums text-xs">
                {open + 1} / {GALLERY.length}
              </span>
            </figcaption>
          </figure>

          <div className="absolute right-4 top-4 flex gap-2 sm:right-8 sm:top-8">
            <Arrow label="Image précédente" onClick={() => step(-1)}>
              ‹
            </Arrow>
            <Arrow label="Image suivante" onClick={() => step(1)}>
              ›
            </Arrow>
            <Arrow label="Fermer" onClick={close}>
              ×
            </Arrow>
          </div>
        </div>
      )}
    </section>
  );
}

function Arrow({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-10 w-10 place-items-center rounded-[var(--radius-control)] border border-[var(--color-line-strong)] bg-surface-raised text-xl leading-none text-ink transition-colors duration-300 hover:border-brand hover:text-brand"
    >
      {children}
    </button>
  );
}
