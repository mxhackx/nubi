import Reveal from "./Reveal";
import SpecularButton from "./ui/SpecularButton";
import { CONTACT } from "@/lib/content";

export default function FinalCta() {
  return (
    <section className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-28">
        <div className="rounded-[var(--radius-photo)] border border-[var(--color-line)] bg-surface px-7 py-12 sm:px-12 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <Reveal>
                <p className="eyebrow">
                  {CONTACT.district} · {CONTACT.street}
                </p>
              </Reveal>
              <Reveal delay={80}>
                <h2 className="mt-5 text-[clamp(2.3rem,5.6vw,3.6rem)]">Découvrir NUBI</h2>
              </Reveal>
              <Reveal delay={140}>
                <p className="mt-5 max-w-md leading-relaxed text-ink-soft">
                  L’histoire de la maison, ses trois espaces et la suite du programme — le
                  restaurant gastronomique — tiennent en une page.
                </p>
              </Reveal>
            </div>

            <Reveal delay={200}>
              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <SpecularButton href="/decouvrir" size="lg">
                  Découvrir NUBI
                </SpecularButton>
                <SpecularButton href="/privatisation" size="lg" tone="line" accent="wine">
                  Privatiser le lieu
                </SpecularButton>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
