"use client";

/* =========================================================
   LE LIEU

   La liste des trois espaces et l'accordéon de photos partagent
   le même index : passer sur « Le bar et la nuit » ouvre le
   panneau correspondant, et l'inverse aussi. Les vignettes qui
   répétaient les photos ont sauté — l'accordéon les montre mieux.
========================================================= */

import { useState } from "react";
import Link from "next/link";
import Reveal from "./Reveal";
import AccordionGallery from "./ui/AccordionGallery";
import { SPACES } from "@/lib/content";

export default function Place() {
  const [active, setActive] = useState(0);

  const panels = SPACES.map((space) => ({
    image: space.image,
    alt: space.alt,
    label: space.name,
    caption: space.teaser,
    badge: space.status === "soon" ? "Bientôt" : undefined,
  }));

  return (
    /* Filet plein cadre comme les autres sections : posé sur la section et non
       sur le gabarit, il ne s'arrête pas à 87 % de la largeur. */
    <section id="lieu" className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div>
            <Reveal>
              <p className="eyebrow">Le lieu</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="face-display mt-5 text-[clamp(2.1rem,4.8vw,3.2rem)]">
                Une maison, trois ambiances.
              </h2>
            </Reveal>
            <Reveal delay={150}>
              <p className="mt-6 max-w-lg leading-relaxed text-ink-soft">
                Le NUBI est une table et un bar ouverts sur des terrasses, à Togbin. On y mange
                des assiettes à partager, on y boit des cocktails que l’on ne trouve qu’ici, et
                quand la lumière baisse, la musique prend la place. Le restaurant gastronomique
                s’ouvrira dans la continuité de la maison.
              </p>
            </Reveal>

            {/* Les cinq valeurs de la charte, posées comme une ligne de crête. */}
            <Reveal delay={200}>
              <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-wine">
                <span>Convivialité</span>
                <span aria-hidden="true">·</span>
                <span>Élégance</span>
                <span aria-hidden="true">·</span>
                <span>Immersion</span>
                <span aria-hidden="true">·</span>
                <span>Modernité</span>
                <span aria-hidden="true">·</span>
                <span>Expérience</span>
              </p>
            </Reveal>

            <ul className="mt-10">
              {SPACES.map((space, index) => (
                <Reveal as="li" key={space.slug} delay={index * 90}>
                  <div
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setActive(index);
                    }}
                    data-on={active === index || undefined}
                    className="space-row flex gap-5 border-t border-[var(--color-line)] py-6"
                  >
                    <span className="eyebrow w-6 shrink-0 pt-1 text-[0.625rem]">{space.number}</span>
                    <div className="min-w-0">
                      <h3 className="flex flex-wrap items-baseline gap-x-3 text-[1.35rem]">
                        <Link
                          href={space.route}
                          className="transition-colors duration-300 hover:text-wine-deep"
                        >
                          {space.name}
                        </Link>
                        {space.status === "soon" && (
                          <span className="rounded-[4px] border border-[var(--color-wine)] px-1.5 py-0.5 font-[family-name:var(--font-sans)] text-[0.625rem] font-medium tracking-[0.14em] text-wine uppercase">
                            Bientôt
                          </span>
                        )}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{space.lede}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>

          <Reveal delay={120}>
            <AccordionGallery
              items={panels}
              activeIndex={active}
              onActiveChange={setActive}
              ariaLabel="Les trois espaces du NUBI"
              height={470}
              mobileHeight={430}
              expandRatio={0.54}
              gap={10}
              radius={10}
              overlayColor="var(--veil-photo)"
              parallax={26}
              duration={0.6}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
