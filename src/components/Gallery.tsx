"use client";

/* =========================================================
   Petite galerie : huit visuels rangés en quatre tas de deux.

   Quatre tas côte à côte : la rangée occupe toute la largeur du
   gabarit, et chaque paire tient un moment du lieu — le jour, le
   bar, la table, la nuit. Un glissement fait passer la carte du
   dessous, un clic agrandit. Flèches et Échap dans l'agrandissement.
========================================================= */

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import Reveal from "./Reveal";
import Stack from "./ui/Stack";
import { GALLERY } from "@/lib/content";

const PILE_SIZE = 2;
const PILES = Array.from({ length: Math.ceil(GALLERY.length / PILE_SIZE) }, (_, index) =>
  GALLERY.slice(index * PILE_SIZE, index * PILE_SIZE + PILE_SIZE)
);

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
            <p className="max-w-[18rem] text-sm leading-relaxed text-ink-soft">
              Glissez la carte du dessus pour faire passer le tas. Un clic l’agrandit. Les
              photos viennent du lieu, jamais d’une banque d’images.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 sm:gap-x-8 lg:grid-cols-4 lg:gap-x-10">
          {PILES.map((pile, pileIndex) => (
            <Reveal as="li" key={pileIndex} delay={pileIndex * 100}>
              <div className="relative aspect-[4/5] w-full">
                <Stack
                  ariaLabel={`Images ${pileIndex * PILE_SIZE + 1} à ${
                    pileIndex * PILE_SIZE + pile.length
                  } du lieu`}
                  layout="fan"
                  visible={PILE_SIZE}
                  spread={0.16}
                  depth={0.5}
                  radius={10}
                  frame={0}
                  shadow
                  tilt={16}
                  threshold={86}
                  speed={1}
                  onActivate={(index) => setOpen(pileIndex * PILE_SIZE + index)}
                  cards={pile.map((photo) => (
                    <Image
                      key={photo.src}
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 1023px) 44vw, 21vw"
                    />
                  ))}
                />
              </div>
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
