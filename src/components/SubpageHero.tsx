import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import GlassSurface from "./ui/GlassSurface";

/* =========================================================
   HERO DE PAGE SECONDAIRE

   Le même contrat que le CTA final de l'accueil : une photo du
   lieu, une nappe de verre dessus, un texte crème posé en bas de
   la photo. Le fil d'Ariane, lui, reste sur le fond beige — il
   serait illisible une fois inverti.
========================================================= */

export default function SubpageHero({
  eyebrow,
  title,
  lede,
  image,
  alt,
  imagePosition,
  breadcrumb,
  display = false,
  children,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  image: string;
  alt: string;
  /** Cadrage vertical quand le sujet de la photo n'est pas au centre
      (la façade de nuit, par exemple, a son enseigne dans le bas). */
  imagePosition?: string;
  /** Le nom de la page, tel qu'il apparaît dans le fil d'Ariane. */
  breadcrumb: string;
  /** Creators Type, quand le titre n'a ni accent, ni apostrophe, ni chiffre. */
  display?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section className="pt-28 sm:pt-32">
      <div className="shell">
        <nav aria-label="Fil d’Ariane" className="text-xs text-ink-soft">
          <Link href="/" className="navlink">
            Accueil
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span className="text-ink">{breadcrumb}</span>
        </nav>

        <Reveal delay={60}>
          <div className="argent relative mt-6 overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)]">
            <Image
              src={image}
              alt={alt}
              fill
              priority
              sizes="(max-width: 1023px) 92vw, 88vw"
              style={imagePosition ? { objectPosition: imagePosition } : undefined}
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

            <div className="relative flex min-h-[380px] flex-col justify-end px-7 py-12 sm:min-h-[440px] sm:px-12 sm:py-16">
              {/* L'étiquette reste crème : brand-soft, à onze lettres
                  capitales sur une nappe, ne passe pas le contraste. */}
              <p className="eyebrow text-canvas">{eyebrow}</p>
              <h1
                className={`mt-5 max-w-2xl text-[clamp(2.4rem,6vw,3.8rem)] text-canvas ${
                  display ? "face-display" : ""
                }`}
              >
                {title}
              </h1>
              <p className="mt-5 max-w-xl leading-relaxed text-canvas/82">{lede}</p>
              {children && <div className="mt-9 flex flex-wrap items-center gap-3">{children}</div>}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
