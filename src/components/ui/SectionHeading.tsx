import Reveal from "../Reveal";

/* =========================================================
   TITRE DE SECTION

   La structure des pages secondaires tient en trois lignes :
   un surtitre (souvent numéroté, comme dans la version en ligne
   du site), un titre, un chapeau. Les trois composants portent
   chacun leur Reveal : le décalage de 80 ms entre la ligne
   d'au-dessus et la suivante vient de là.

   En portrait, le bloc se centre — il occupe toute la largeur et ses trois
   lignes tombaient en escalier. L'alignement à gauche revient avec la
   colonne, à partir de md.
========================================================= */

export default function SectionHeading({
  eyebrow,
  title,
  lede,
  /** Les grands titres sans accents ni apostrophes prennent Creators Type. */
  display = false,
  className = "",
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  display?: boolean;
  className?: string;
}) {
  return (
    <header className={`text-center md:text-left ${className}`}>
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
      </Reveal>
      <Reveal delay={80}>
        <h2
          className={`mt-5 text-[clamp(2.1rem,4.8vw,3.2rem)] ${
            display ? "face-display" : ""
          }`}
        >
          {title}
        </h2>
      </Reveal>
      {lede && (
        <Reveal delay={150}>
          <p className="mx-auto mt-6 max-w-lg leading-relaxed text-ink-soft md:mx-0">{lede}</p>
        </Reveal>
      )}
    </header>
  );
}
