import Image from "next/image";
import Reveal from "./Reveal";
import GlassSurface from "./ui/GlassSurface";
import Bouton from "./ui/Bouton";
import { CONTACT } from "@/lib/content";

/* =========================================================
   L'APPEL FINAL DE L'ACCUEIL

   Le fond est l'entrée du NUBI, en soirée : un bandeau de fin ne peut pas
   parler d'autre chose que de venir. Il commande donc la réservation, comme
   la bande qui ferme les pages secondaires, et le second lien mène à
   l'histoire de la maison. Le titre ne répète jamais le bouton qu'il
   commande — « Découvrir NUBI » en titre et « Découvrir NUBI » en portée, à
   deux colonnes l'un de l'autre, ne laissait lire qu'un seul lien sur deux.

   La carte reste bordée, et non bord à bord : sur l'accueil, le blanc fait
   la règle et l'image l'exception. Le verre ne prend que sur un fond — la
   façade passe sous la nappe dépolie, et le texte devient crème.
========================================================= */
export default function FinalCta() {
  return (
    <section className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        {/* La carte a une hauteur, elle ne se contente plus de celle de son
            texte : l'entrée du NUBI se joue dans le bas du cadre, et le bloc
            titre + chapeau + deux boutons lui marchait dessus. Il se centre
            donc dans la photo. */}
        <div className="argent relative flex min-h-[420px] items-center overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)] lg:min-h-[480px]">
          <Image
            src="/images/nubi-entree-soiree.webp"
            alt="L’entrée du NUBI, illuminée en soirée"
            fill
            sizes="(max-width: 1023px) 92vw, 88vw"
            className="object-cover"
          />

          <GlassSurface
            className="absolute inset-0"
            borderRadius={4}
            blur={7}
            displace={6}
            distortionScale={170}
            tint="var(--veil-plate)"
          />

          <div className="relative w-full px-7 py-12 sm:px-12 sm:py-16">
            {/* En portrait, la carte ne tient qu'une colonne : le bloc se centre
                dans la photo, et retrouve sa répartition en deux colonnes —
                texte à gauche, appels à droite — avec l'espace. */}
            <div className="grid gap-10 text-center lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:text-left">
              <div>
                <Reveal>
                  <p className="eyebrow text-canvas">
                    {CONTACT.district} · {CONTACT.street}
                  </p>
                </Reveal>
                <Reveal delay={80}>
                  <h2 className="mt-5 text-[clamp(2.3rem,5.6vw,3.6rem)] text-canvas">
                    Passer la porte.
                  </h2>
                </Reveal>
                <Reveal delay={140}>
                  <p className="mx-auto mt-5 max-w-md leading-relaxed text-canvas/82 lg:mx-0">
                    On garde la table pour le soir qui vous arrange. Et ce que la maison devient
                    — ses trois espaces, le restaurant qui vient — tient en une page.
                  </p>
                </Reveal>
              </div>

              <Reveal delay={200}>
                <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-end">
                  <Bouton href="/book" taille="lg" fond="sombre">
                    Réserver une table
                  </Bouton>
                  <Bouton
                    href="/about"
                    taille="lg"
                    variante="nue"
                    fond="sombre">
                    Découvrir NUBI
                  </Bouton>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
