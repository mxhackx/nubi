import Reveal from "./Reveal";
import SpecularButton from "./ui/SpecularButton";
import { BANDE_RESERVE } from "@/lib/content";

/* =========================================================
   BANDEAU DE RÉSERVATION

   La fin de chaque page secondaire. Plate, sans photo : l'accueil
   garde l'exclusive du visuel en fond de CTA, et le verre sur fond
   beige ne capte rien à déformer. Deux boutons, jamais trois.

   Le titre reste en Instrument Serif : la copie du bandeau porte des
   accents (« soirée »), et Creators Type n'a ni accentues distinctes,
   ni chiffres, ni ponctuation autre que la virgule et le point.
========================================================= */

export default function ReserveBand({
  title = BANDE_RESERVE.title,
  lede = BANDE_RESERVE.lede,
  primary = BANDE_RESERVE.primary,
  secondary = BANDE_RESERVE.secondary,
}: {
  title?: string;
  lede?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
} = {}) {
  return (
    <section className="border-t border-[var(--color-line)]">
      <div className="shell py-16 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <Reveal>
              <p className="eyebrow">{BANDE_RESERVE.eyebrow}</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="mt-5 text-[clamp(2rem,4.4vw,2.9rem)]">{title}</h2>
            </Reveal>
            <Reveal delay={140}>
              <p className="mt-5 max-w-md leading-relaxed text-ink-soft">{lede}</p>
            </Reveal>
          </div>

          <Reveal delay={200}>
            <div className="flex flex-wrap items-center gap-3 lg:justify-end">
              <SpecularButton href={primary.href} size="md">
                {primary.label}
              </SpecularButton>
              <SpecularButton href={secondary.href} size="md" tone="line" accent="wine">
                {secondary.label}
              </SpecularButton>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
