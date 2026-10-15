/* =========================================================
   LE BANDEAU QUI COURT

   Repris de la page « nuit » de nubi : la même ligne de mots écrite
   deux fois, l'animation décale exactement la première copie, la boucle
   n'a donc pas de couture.

   Sur l'accueil, le bandeau reste de jour — pas de fond coloré, une
   ligne d'encre adoucie et un éclat d'argent entre les mots. Il ne
   prend pas de place dans la page : il occupe la couture entre deux
   sections, à la hauteur d'une ligne de texte.
========================================================= */

import { CONTACT, HOURS, SPACES } from "@/lib/content";

/* Le nom de la maison en Revolve, le reste en Poppins : la ligne doit se
   lire comme une phrase, pas comme un titre. */
const MOTS: { marque?: boolean; texte: string }[] = [
  { marque: true, texte: "NUBI" },
  { texte: `Bar, table et nuit à ${CONTACT.district}` },
  { texte: SPACES[0].name },
  { texte: "Cocktails signatures" },
  { marque: true, texte: "NUBI" },
  { texte: `Week-end — ${HOURS[1].time}` },
  { texte: SPACES[2].name },
  { texte: "Réservations ouvertes" },
];

function Copie({ cachee = false }: { cachee?: boolean }) {
  return (
    <div
      className="flex shrink-0 items-center gap-10 pr-10"
      aria-hidden={cachee ? true : undefined}
    >
      {MOTS.map((mot, index) => (
        <span key={index} className="flex items-center gap-3">
          <span
            className={
              mot.marque
                ? "face-display whitespace-nowrap text-[1.0625rem] tracking-[0.18em] text-ink"
                : "whitespace-nowrap text-[0.75rem] uppercase tracking-[0.16em] text-ink-soft"
            }
          >
            {mot.texte}
          </span>
          <span aria-hidden="true" className="text-[var(--color-wine)]">
            &#10022;
          </span>
        </span>
      ))}
    </div>
  );
}

export default function Marquee() {
  return (
    <section aria-label="L’esprit du lieu en une ligne" className="overflow-hidden py-4">
      {/* La seconde copie ne sert qu'à l'animation : un lecteur d'écran ne
          lit que la première. */}
      <div className="marquee">
        <Copie />
        <Copie cachee />
      </div>
    </section>
  );
}
