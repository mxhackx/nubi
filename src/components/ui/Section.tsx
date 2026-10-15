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
          /* Le rang de tête se pile et se centre en portrait : le titre et sa
             note tenaient côte à côte dans 390 px, et la note tombait sous le
             tout, collée au bord gauche. Le face-à-face revient avec la
             place, à partir de md. */
          <div className="flex flex-col items-center gap-y-6 text-center md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-x-16 md:text-left">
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
