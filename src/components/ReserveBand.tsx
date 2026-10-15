import Image from "next/image";
import Reveal from "./Reveal";
import GlassSurface from "./ui/GlassSurface";
import Bouton from "./ui/Bouton";
import { BANDE_RESERVE, type Sol } from "@/lib/content";

/* =========================================================
   BANDEAU DE RÉSERVATION

   La fin de chaque page secondaire, et le seul endroit où elle se
   joue : le pied de page commun ne porte plus de bandeau, le message de
   fin dépend de la page où l'on est. Deux boutons, jamais trois.

   Trois états, un seul composant :
     · avec une image (le défaut) — une photo de la maison tenue sous un
       voile d'encre et la nappe de verre de l'appel final de l'accueil ;
       le texte passe en crème et le contraste monte à 62 % sous les
       boutons ;
     · plate et blanche (`image={null}`) — la bande de jour, celle des
       pages qui rendent le blanc ;
     · plate et d'encre (`fond="nuit"`) — la même bande, sans photo, mais
       posée sur la nuit : /club ne rend plus le blanc avant son pied de
       page, puisque le pied de page porte désormais le sol de la page.
       Une bande blanche entre deux barres d'encre n'aurait été qu'une
       couture.
========================================================= */

const FOND_PAR_DEFAUT = "/images/nubi-exterieur-soiree.webp";

export default function ReserveBand({
  title = BANDE_RESERVE.title,
  lede = BANDE_RESERVE.lede,
  primary = BANDE_RESERVE.primary,
  secondary = BANDE_RESERVE.secondary,
  image = FOND_PAR_DEFAUT,
  fond = "jour",
}: {
  title?: string;
  lede?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  image?: string | null;
  fond?: Sol;
} = {}) {
  const photo = image !== null;
  const nuit = fond === "nuit";
  /* Le texte se met en crème dès que le fond est sombre, qu'il le soit par
     une photo ou par l'encre de la nuit. */
  const creme = photo || nuit;

  return (
    <section
      className={`relative isolate overflow-hidden border-t ${
        nuit
          ? "border-canvas/10 bg-encre"
          : `border-[var(--color-line)] ${photo ? "" : "bg-canvas"}`
      }`}
    >
      {photo && (
        <>
          {/* Le fond : l'argent tient la place pendant la charge, comme
              partout ailleurs sur le site. */}
          <div className="argent absolute inset-0" aria-hidden="true">
            <Image src={image} alt="" fill sizes="100vw" className="object-cover" />
          </div>

          {/* Le voile, plus dense en bas : les deux boutons se posent sur
              l'ombre, pas sur la photo. */}
          <div
            className="absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(180deg, var(--veil-3) 0%, var(--veil-5) 100%)",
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
        </>
      )}

      {/* Le bloc se centre dans la bande, il ne tombe plus au bas du cadre :
          les photos de fond ont leur sujet en bas — une façade, une table, une
          allée — et l'écriture posée là marchait dessus. La bande plate,
          elle, garde sa hauteur de contenu. */}
      <div
        className={`shell relative z-10 flex flex-col justify-center py-16 sm:py-20 ${
          photo ? "min-h-[46vh] sm:min-h-[52vh]" : ""
        }`}
      >
        {/* En portrait, la bande ne tient qu'une colonne : l'écriture et les
            deux appels se centrent. La répartition en deux colonnes — texte à
            gauche, appels à droite — revient avec l'espace, à partir de lg. */}
        <div className="grid w-full gap-8 text-center lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:text-left">
          <div>
            <Reveal>
              <p className={`${nuit ? "eyebrow-nuit" : "eyebrow"} ${photo ? "text-canvas/85" : ""}`}>
                {BANDE_RESERVE.eyebrow}
              </p>
            </Reveal>
            <Reveal delay={80}>
              <h2
                className={`mt-5 text-[clamp(2rem,4.4vw,2.9rem)] ${
                  creme ? "text-canvas" : "text-ink"
                }`}
              >
                {title}
              </h2>
            </Reveal>
            <Reveal delay={140}>
              <p
                className={`mx-auto mt-5 max-w-md leading-relaxed ${
                  creme ? "text-canvas/82" : "text-ink-soft"
                } lg:mx-0`}
              >
                {lede}
              </p>
            </Reveal>
          </div>

          <Reveal delay={200}>
            <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-end">
              <Bouton href={primary.href} taille="md" fond={creme ? "sombre" : "clair"}>
                {primary.label}
              </Bouton>
              <Bouton
                href={secondary.href}
                taille="md"
                variante="nue"
                fond={creme ? "sombre" : "clair"}>
                {secondary.label}
              </Bouton>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
