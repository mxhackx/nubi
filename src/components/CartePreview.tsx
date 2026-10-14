import Image from "next/image";
import Reveal from "./Reveal";
import { findItem } from "@/lib/carte";

/* =========================================================
   EXTRAIT DE LA CARTE

   Quatre fiches, choisies par univers dans src/lib/carte.ts — jamais
   inventées ici. Le preview ne détaille pas : la page /carte a le
   dépliage, celle-ci donne seulement l'envie de commander.
========================================================= */

export default function CartePreview({ keys }: { keys: readonly string[] }) {
  const fiches = keys.map(findItem).filter((fiche) => fiche !== undefined);

  return (
    <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
      {fiches.map((fiche, index) => (
        <Reveal as="li" key={fiche.slug} delay={index * 80}>
          <div className="argent relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)]">
            <Image
              src={fiche.image}
              alt={fiche.alt}
              fill
              sizes="(max-width: 640px) 87vw, (max-width: 1023px) 43vw, 21vw"
              className="object-cover"
            />
          </div>
          <h4 className="mt-4 text-[1.15rem]">{fiche.name}</h4>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{fiche.description}</p>
        </Reveal>
      ))}
    </ul>
  );
}
