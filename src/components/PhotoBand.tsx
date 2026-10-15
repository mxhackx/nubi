import Image from "next/image";
import Reveal from "./Reveal";
import GlassSurface from "./ui/GlassSurface";

/* =========================================================
   BANDE PHOTO — bord à bord

   Une section qui ne dit rien d'autre qu'une image et une phrase. Elle
   occupe toute la largeur de l'écran, comme le hero des pages
   secondaires : la photo n'est plus une carte posée dans le gabarit,
   c'est le fond de la section. Le texte reste dans le gabarit, en crème,
   collé au bas de l'image, sur la même nappe de verre — une seule
   recette de verre dans tout le site.

   Le cadrage se règle à l'octave près : `position` quand le sujet n'est
   pas au centre du cadre. La bande reste plus courte que le hero
   (52 vh contre 64) pour qu'elle ponctue la page sans la recommencer.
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
    <section id="bande" className="border-t border-[var(--color-line)]">
      <Reveal>
        <div className="argent relative min-h-[52vh] overflow-hidden md:min-h-[62vh]">
          <Image
            src={image}
            alt={alt}
            fill
            sizes="100vw"
            style={position ? { objectPosition: position } : undefined}
            className="object-cover"
          />

          <div
            className="absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(180deg, var(--veil-2) 0%, var(--veil-3) 48%, var(--veil-6) 100%)",
            }}
          />

          <GlassSurface
            className="absolute inset-0"
            borderRadius={4}
            blur={7}
            displace={6}
            distortionScale={170}
            tint="var(--veil-plate)"
          />

          {/* Le texte se centre dans la bande en portrait, comme les bandeaux
              de fin : la photo garde son sujet, l'écriture prend son axe. Le
              bloc revient collé à gauche avec la place, à md. */}
          <div className="shell relative z-10 flex min-h-[52vh] flex-col items-center justify-end pb-14 text-center md:min-h-[62vh] md:items-start md:pb-20 md:text-left">
            <p className="eyebrow text-canvas">{eyebrow}</p>
            <h2
              className={`mx-auto mt-4 max-w-2xl text-[clamp(1.9rem,4.4vw,2.9rem)] text-canvas md:mx-0 ${
                display ? "face-display" : ""
              }`}
            >
              {title}
            </h2>
            <p className="mx-auto mt-4 max-w-xl leading-relaxed text-canvas/85 md:mx-0">{lede}</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
