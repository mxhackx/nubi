import type { Metadata } from "next";
import Image from "next/image";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Reveal from "@/components/Reveal";
import SpecularButton from "@/components/ui/SpecularButton";
import { MENU_SELECTION } from "@/lib/content";

export const metadata: Metadata = {
  title: "La carte — NUBI",
  description:
    "Une sélection de cocktails signatures et d’assiettes à partager au NUBI, à Cotonou.",
};

export default function MenuPage() {
  return (
    <>
      <SiteHeader />
      <main className="shell pt-32 pb-24">
        <p className="eyebrow">La carte</p>
        <h1 className="mt-6 max-w-2xl text-[clamp(2.4rem,6vw,3.6rem)]">
          Ce qu’on commande deux fois.
        </h1>
        <p className="mt-6 max-w-xl leading-relaxed text-ink-soft">
          Une sélection, pas l’exhaustivité. Les prix se règlent au comptoir et changent avec la
          saison — les produits, eux, restent.
        </p>

        <ul className="mt-14 divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
          {MENU_SELECTION.map((item, index) => (
            <Reveal as="li" key={item.name} delay={index * 70}>
              <div className="flex items-center gap-6 py-6">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-card)] sm:h-24 sm:w-24">
                  <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="eyebrow text-[0.625rem]">{item.kind}</p>
                  <h2 className="mt-1.5 text-[1.5rem]">{item.name}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{item.description}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>

        <div className="mt-12 flex flex-wrap items-center gap-3">
          <SpecularButton href="/reserver" size="md">
            Réserver une table
          </SpecularButton>
          <SpecularButton href="/" size="md" tone="line">
            Retour à l’accueil
          </SpecularButton>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
