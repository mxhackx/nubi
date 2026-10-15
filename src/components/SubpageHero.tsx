import Image from "next/image";
import Reveal from "./Reveal";
import GlassSurface from "./ui/GlassSurface";

/* =========================================================
   HERO DE PAGE SECONDAIRE — bord à bord

   Une photo du lieu, une nappe de verre dessus, un texte crème posé en
   bas de la photo. La photo ne tient pas dans une carte arrondie — elle
   va d'un bord à l'autre de l'écran, comme sur nubi — et le texte reste
   dans le gabarit pour ne pas s'étirer sur 1600 px de ligne.

   Aucun fil d'Ariane : la page s'ouvre sur son propre titre, et le
   bandeau du haut reste sur le blanc jusqu'au premier pixel de l'image.

   La ligne de méta sous un filet, c'est encore nubi : trois valeurs
   courtes (le compte, le service, le lieu) qui disent la page en un
   regard avant même d'avoir lu le titre.
========================================================= */

export default function SubpageHero({
  eyebrow,
  title,
  lede,
  image,
  alt,
  imagePosition,
  display = false,
  meta,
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
  /** Creators Type, quand le titre n'a ni accent, ni apostrophe, ni chiffre. */
  display?: boolean;
  /** Trois valeurs courtes, sous le filet, comme sur nubi. */
  meta?: { label: string; valeur: string }[];
  children?: React.ReactNode;
}) {
  return (
    /* Le hero commence sous le bandeau du haut : la ligne « Accueil / … »
       a été retirée de toutes les pages, et l'en-tête reste sur le blanc
       jusqu'au premier pixel de la photo. */
    <section className="relative isolate pt-20">
      <Reveal delay={60}>
        {/* L'image pleine largeur : `argent` tient la place pendant la
            charge, le voile descend sur l'encre pour porter le texte. */}
        <div className="argent relative min-h-[64vh] overflow-hidden md:min-h-[76vh]">
          <Image
            src={image}
            alt={alt}
            fill
            priority
            sizes="100vw"
            style={imagePosition ? { objectPosition: imagePosition } : undefined}
            className="object-cover"
          />

          <div
            className="absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(180deg, var(--veil-2) 0%, var(--veil-3) 45%, var(--veil-6) 100%)",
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

          {/* Le texte reste dans le gabarit, collé au bas de l'image. */}
          <div className="shell relative z-10 flex min-h-[64vh] flex-col justify-end pb-14 md:min-h-[76vh] md:pb-20">
            <p className="eyebrow text-canvas">{eyebrow}</p>

            <h1
              className={`mt-5 max-w-3xl text-[clamp(2.4rem,6vw,4.2rem)] leading-[1.04] text-canvas ${
                display ? "face-display" : ""
              }`}
            >
              {title}
            </h1>

            <p className="mt-5 max-w-xl leading-relaxed text-canvas/85">{lede}</p>

            {children && <div className="mt-9 flex flex-wrap items-center gap-3">{children}</div>}

            {meta && meta.length > 0 && (
              <dl className="mt-12 grid gap-x-10 gap-y-5 border-t border-canvas/20 pt-6 sm:grid-cols-2 lg:grid-cols-3">
                {meta.map((line) => (
                  <div key={line.label}>
                    <dt className="eyebrow text-[0.625rem] text-canvas/60">{line.label}</dt>
                    <dd className="mt-1.5 text-canvas">{line.valeur}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
