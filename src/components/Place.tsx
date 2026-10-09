import Image from "next/image";
import Reveal from "./Reveal";
import { SPACES } from "@/lib/content";

export default function Place() {
  return (
    <section id="lieu" className="shell py-20 sm:py-28">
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
                <div className="flex gap-5 border-t border-[var(--color-line)] py-6">
                  <span className="eyebrow w-6 shrink-0 pt-1 text-[0.625rem]">{space.number}</span>
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-[var(--radius-card)] sm:h-20 sm:w-20">
                    <Image
                      src={space.image}
                      alt={space.alt}
                      fill
                      sizes="80px"
                      className="object-cover transition-transform duration-700 hover:scale-[1.06]"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="flex flex-wrap items-baseline gap-x-3 text-[1.35rem]">
                      {space.name}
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
          <div className="grid h-full grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-photo)]">
              <Image
                src="/images/terrasse-lounge.webp"
                alt="Salon de la terrasse en journée, rotin et végétation"
                fill
                sizes="(max-width: 640px) 42vw, 30vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-photo)]">
              <Image
                src="/images/soiree-bar-hote.webp"
                alt="Verre à la main sur la terrasse illuminée le soir"
                fill
                sizes="(max-width: 640px) 42vw, 30vw"
                className="object-cover"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
