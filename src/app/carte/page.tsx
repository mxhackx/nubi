import type { Metadata } from "next";
import Image from "next/image";
import Subpage from "@/components/Subpage";
import SubpageHero from "@/components/SubpageHero";
import ReserveBand from "@/components/ReserveBand";
import Section from "@/components/ui/Section";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/Reveal";
import SpecularButton from "@/components/ui/SpecularButton";
import { CARTE, COUNTS, ICONIQUES, findItem } from "@/lib/carte";

export const metadata: Metadata = {
  title: "La carte — NUBI",
  description:
    "La carte du NUBI à Cotonou : dix-sept cocktails préparés à la commande et treize assiettes à partager, braisés au feu de bois, grillades, pizzas et fruits de mer.",
};

const ICONIQUES_ITEMS = ICONIQUES.map((key) => findItem(key)).filter(
  (item): item is NonNullable<typeof item> => Boolean(item)
);

export default function MenuPage() {
  return (
    <Subpage>
      <SubpageHero
        breadcrumb="La carte"
        eyebrow="NUBI · La carte"
        title="Ce que nous servons."
        lede="Dix-sept cocktails et treize assiettes, préparés à la commande. Le bar tient la terrasse, la cuisine tient la table."
        image="/images/bar-cocktails-en-main.webp"
        alt="Cocktails servis au comptoir du NUBI"
      >
        <SpecularButton href="/book" size="md">
          Réserver une table
        </SpecularButton>
        <SpecularButton href="/about" size="md" tone="line" accent="wine" textColor="#ffffff">
          Découvrir le lieu
        </SpecularButton>
      </SubpageHero>

      {/* Les quatre fiches qu'on commande deux fois */}
      <Section
        heading={
          <SectionHeading
            eyebrow="01 / Les incontournables"
            title="Ce qu’on commande deux fois."
            lede="Une entrée en matière : deux verres, deux assiettes. Le reste de la carte suit juste après."
            display={false}
          />
        }
      >
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {ICONIQUES_ITEMS.map((item, index) => (
            <Reveal as="li" key={item.slug} delay={index * 90}>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)] shadow-[var(--shadow-photo)]">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 87vw, (max-width: 1023px) 43vw, 21vw"
                  className="object-cover"
                />
              </div>
              <h3 className="mt-5 text-[1.25rem]">{item.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{item.description}</p>
            </Reveal>
          ))}
        </ul>

        {/* Le point sur les prix, dit une seule fois et sans détour. */}
        <Reveal delay={120}>
          <p className="mt-12 max-w-2xl border-t border-[var(--color-line)] pt-7 text-sm leading-relaxed text-ink-soft">
            Aucun prix n’est affiché ici. La carte imprimée remise en salle fait foi : c’est elle
            qui suit les arrivages et la saison, et nous préférons l’écrire plutôt que d’inventer
            une grille en ligne.
          </p>
        </Reveal>
      </Section>

      {/* Les deux sections de la carte, groupées par famille de service */}
      {CARTE.map((section, index) => (
        <Section
          key={section.slug}
          id={section.slug}
          heading={
            <SectionHeading
              eyebrow={`${String(index + 2).padStart(2, "0")} / ${section.title} — ${section.subtitle}`}
              title={section.title}
              lede={section.intro}
              display
            />
          }
          aside={
            index === 0
              ? `${COUNTS.cocktails} recettes, ${COUNTS.table} assiettes. Tout se commande au comptoir ou à la table.`
              : "Une famille par bloc. Dépliez une ligne pour lire la fiche du bar ou de la cuisine."
          }
        >
          <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
            {section.families.map((famille) => (
              <div key={famille.label}>
                <Reveal>
                  <p className="eyebrow">{famille.label}</p>
                </Reveal>

                <div className="mt-4">
                  {famille.items.map((item) => (
                    <details key={item.slug} className="fiche border-t border-[var(--color-line)] py-5">
                      <summary className="flex items-baseline justify-between gap-6">
                        <span className="min-w-0">
                          <span className="fiche-nom block text-[1.0625rem] transition-colors duration-300">
                            {item.name}
                          </span>
                          <span className="mt-1 block text-sm leading-relaxed text-ink-soft">
                            {item.description}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="fiche-signe shrink-0 pt-1 text-[1.1rem] leading-none text-wine"
                        />
                      </summary>

                      <div className="mt-4 max-w-xl space-y-4 text-sm leading-relaxed">
                        {item.details && <p className="text-ink-soft">{item.details}</p>}

                        {item.ingredients && (
                          <div>
                            <p className="eyebrow text-[0.625rem]">Composition</p>
                            <ul className="mt-2.5 flex flex-wrap gap-2">
                              {item.ingredients.map((ingredient) => (
                                <li
                                  key={ingredient}
                                  className="rounded-[var(--radius-control)] border border-[var(--color-line)] px-2.5 py-1 text-xs text-ink-soft"
                                >
                                  {ingredient}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {item.preparation && (
                          <p className="text-ink-soft">
                            <span className="text-ink">Au bar ou en cuisine — </span>
                            {item.preparation}
                          </p>
                        )}

                        {item.note && (
                          <p className="border-l border-[var(--color-line-strong)] pl-4 text-ink-soft">
                            {item.note}
                          </p>
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>
      ))}

      <ReserveBand />
    </Subpage>
  );
}
