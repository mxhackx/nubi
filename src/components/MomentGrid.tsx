import Image from "next/image";
import Reveal from "./Reveal";

/* =========================================================
   LES TROIS MOMENTS D'UN ESPACE
   18:00, le sunset, la nuit — ou le produit, le feu, le temps.
   Trois photos alignées, chacune suivie de son libellé et de sa
   phrase. La colonne est serrée : sous 768 px, elles s'empilent.
========================================================= */

export default function MomentGrid({
  items,
}: {
  items: { label: string; title: string; text: string; image: string; alt: string }[];
}) {
  return (
    <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
      {items.map((item, index) => (
        <Reveal as="li" key={item.title} delay={index * 90}>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)]">
            <Image
              src={item.image}
              alt={item.alt}
              fill
              sizes="(max-width: 640px) 87vw, (max-width: 1023px) 43vw, 28vw"
              className="object-cover"
            />
          </div>
          <p className="eyebrow mt-5 text-[0.625rem]">{item.label}</p>
          <h4 className="mt-2 text-[1.2rem]">{item.title}</h4>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{item.text}</p>
        </Reveal>
      ))}
    </ul>
  );
}
