import Image from "next/image";
import Reveal from "./Reveal";
import GlassSurface from "./ui/GlassSurface";

/* =========================================================
   BANDE PHOTO

   Une section qui ne dit rien d'autre qu'une image et une phrase.
   Le texte se pose sur la même nappe de verre que le hero des pages
   secondaires — une seule recette de verre dans tout le site — et le
   cadrage se règle à l'octave près : `position` quand le sujet n'est
   pas au centre du cadre.
========================================================= */

export default function PhotoBand({
  eyebrow,
  title,
  lede,
  image,
  alt,
  position,
  display = false,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  image: string;
  alt: string;
  position?: string;
  /** Creators Type seulement si le titre n'a ni accent, ni apostrophe, ni chiffre. */
  display?: boolean;
}) {
  return (
    <section className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        <Reveal>
          <div className="argent relative overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)] shadow-[var(--shadow-photo)]">
            <Image
              src={image}
              alt={alt}
              fill
              sizes="(max-width: 1023px) 92vw, 88vw"
              style={position ? { objectPosition: position } : undefined}
              className="object-cover"
            />

            <GlassSurface
              className="absolute inset-0"
              borderRadius={10}
              blur={7}
              displace={6}
              distortionScale={170}
              tint="var(--veil-plate)"
            />

            <div className="relative flex min-h-[320px] flex-col justify-end px-7 py-11 sm:min-h-[360px] sm:px-12 sm:py-14">
              <p className="eyebrow text-canvas">{eyebrow}</p>
              <h2
                className={`mt-4 max-w-2xl text-[clamp(1.9rem,4.4vw,2.9rem)] text-canvas ${
                  display ? "face-display" : ""
                }`}
              >
                {title}
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-canvas/82">{lede}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
