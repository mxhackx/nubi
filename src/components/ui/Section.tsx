import Reveal from "../Reveal";

/* =========================================================
   SECTION — le rythme vertical du site

   Une section = un filet plein cadre au-dessus, le gabarit de
   87 %, 80/96 px de blanc. Mesuré sur l'accueil : six sections
   tiennent ce rythme, les pages secondaires le reprennent à
   l'identique au lieu d'inventer le leur.
========================================================= */

export default function Section({
  children,
  id,
  heading,
  aside,
  className = "",
}: {
  children: React.ReactNode;
  /** Ancre locale, pour qu'un lien depuis une autre page tombe au bon endroit. */
  id?: string;
  /** Titre de section posé en tête ; il occupe la colonne de gauche. */
  heading?: React.ReactNode;
  /** Un bloc qui tient en face du titre, aligné bas : une note, un lien. */
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={`border-t border-[var(--color-line)] ${className}`}
    >
      <div className="shell py-20 sm:py-24">
        {(heading || aside) && (
          <div className="flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
            <div className="min-w-0 max-w-2xl">{heading}</div>
            {aside && (
              <Reveal delay={140}>
                <div className="max-w-xs text-sm leading-relaxed text-ink-soft">{aside}</div>
              </Reveal>
            )}
          </div>
        )}
        {!heading && children}
        {heading && <div className="mt-12">{children}</div>}
      </div>
    </section>
  );
}
