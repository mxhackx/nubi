import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import { SPACES } from "@/lib/content";

/* =========================================================
   LE LIEU

   Trois ambiances, trois carreaux. L'accordéon animé a sauté : ses
   panneaux se tassaient et se rouvraient sous la main, et le geste
   racontait mieux le mécanisme que le lieu. Les trois photos sont donc
   posées côte à côte, à parts égales, chacune tenant son univers — le
   filet est porté par la cellule, comme sur /carte, pour que la dernière
   rangée ne laisse jamais de trou gris.

   Le texte tient en une ligne : la page d'accueil annonce la maison, le
   détail de chaque ambiance se lit sur sa page.
========================================================= */

export default function Place() {
  return (
    /* Filet plein cadre comme les autres sections : posé sur la section et non
       sur le gabarit, il ne s'arrête pas au bord du contenu. */
    <section id="lieu" className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        {/* Le rang de tête se pile et se centre en portrait ; le titre à
            gauche et sa note à droite reviennent avec la place, à md. */}
        <div className="flex flex-col items-center gap-y-6 text-center md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4 md:text-left">
          <div>
            <Reveal>
              <p className="eyebrow">Le lieu</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="face-display mt-5 text-[clamp(2.1rem,4.8vw,3.2rem)]">
                Une maison, trois ambiances.
              </h2>
            </Reveal>
          </div>
          <Reveal delay={140}>
            <p className="max-w-xs text-sm leading-relaxed text-ink-soft">
              Une table ouverte sur les terrasses, un comptoir de cocktails, une piste qui se
              remplit après minuit.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid border-l border-t border-[var(--color-line)] sm:grid-cols-3">
          {SPACES.map((space, index) => (
            <Reveal as="li" key={space.slug} delay={index * 90}>
              <Link
                href={space.route}
                className="argent group relative block aspect-[3/4] overflow-hidden bg-canvas"
              >
                <Image
                  src={space.image}
                  alt={space.alt}
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  className="object-cover saturate-[0.82] transition-all duration-1000 ease-[var(--ease-nubi)] group-hover:scale-[1.05] group-hover:saturate-100"
                />

                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(0deg, var(--color-nuit) 12%, var(--veil-4) 44%, transparent 72%)",
                  }}
                />

                <span className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-5 md:px-6 md:pt-6">
                  <span className="text-[0.625rem] font-medium tracking-[0.2em] text-canvas/60">
                    {space.number}
                  </span>
                  {space.status === "soon" && (
                    <span className="rounded-[4px] border border-[var(--color-wine-soft)] px-2 py-1 text-[0.5625rem] font-medium uppercase tracking-[0.14em] text-canvas">
                      Bientôt
                    </span>
                  )}
                </span>

                <span className="absolute inset-x-0 bottom-0 block p-5 md:p-6">
                  <span className="face-display block text-[1.5rem] leading-[1.14] text-canvas md:text-[1.75rem]">
                    {space.name}
                  </span>
                  {/* L'emplacement de deux lignes est réservé : sans ça, la
                      légende la plus courte ferait monter ou descendre le nom
                      d'un carreau à l'autre, et la rangée ne lirait plus
                      d'un bloc. */}
                  <span className="mt-2 block min-h-[2.9rem] max-w-[28ch] text-sm leading-relaxed text-canvas/70">
                    {space.teaser}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
