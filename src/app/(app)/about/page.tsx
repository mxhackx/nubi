"use client";

import { NUBI_IMAGES } from "@/lib/nubi/images";
import {
  Cta,
  Display,
  Eyebrow,
  PageHero,
} from "../components/nubi-ui";

/* =========================================================
   À PROPOS

   ORDRE DU 2026-10-30 — « dans à propos finalement met juste un bloc de
   texte à gauche et une image à droite ». Le récit ne se disperse plus en
   trois panneaux : sous le fronton, une seule section tient la page, le
   texte à gauche et la photographie à droite. Le lieu, son adresse et ses
   horaires restent portés par `/contact` et par le pied de page.
========================================================= */

export default function AboutPage() {
  return (
    <main className="nubi-jour bg-blanc text-encre">
      {/* LE HERO — la photo de nuit ouvre le récit, centrée sur son axe. */}
      <PageHero
        image={NUBI_IMAGES.facadeNuitLarge}
        alt="La façade du NUBI illuminée, vue large depuis la rue de nuit"
        eyebrow="À propos"
        title="Un lieu."
        accent="Une culture."
        lead="NUBI est un lieu pensé autour de la cuisine, de la musique, du design et de la rencontre. Une expérience cohérente, de l'assiette à l'atmosphère."
        cta="Réserver une table"
        ctaHref="/book"
        tone="or"
        align="center"
      />

      {/* LE RÉCIT — un bloc de texte à gauche, une image à droite. */}
      <section
        id="esprit"
        className="relative overflow-hidden bg-blanc py-20 md:py-28"
      >
        <div className="nubi-shell">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="lg:col-span-6">
              <Eyebrow tone="or">L&apos;esprit NUBI</Eyebrow>

              <Display className="mt-7 text-[clamp(2.2rem,5.2vw,4.6rem)]">
                Trois gestes,
                <br />
                <span className="text-or">un même lieu.</span>
              </Display>

              <p className="mt-8 max-w-lg text-base leading-8 text-encre/70">
                La cuisine rencontre la musique. Le jour rencontre la nuit.
                Les traditions rencontrent les nouvelles façons de créer, de
                partager et de vivre.
              </p>

              <p className="mt-5 max-w-lg text-sm leading-7 text-encre/60">
                Chaque détail de NUBI est pensé pour que ces mondes tiennent
                ensemble, de l&apos;assiette à l&apos;espace, de l&apos;accueil
                à l&apos;atmosphère.
              </p>

              {/* ORDRE DU 2026-10-30 — « le "Nous trouver" de la page About,
                  mets ça en bouton ». La porte prend la même glace frugale
                  que les autres liens d'accent. */}
              <Cta href="/contact" variant="outline" className="mt-9">
                Nous trouver
              </Cta>
            </div>

            <div className="lg:col-span-5 lg:col-start-8">
              <div className="relative aspect-[4/5] overflow-hidden bg-perle">
                <img
                  src={NUBI_IMAGES.evenementDecorFleurs}
                  alt="Le décor floral d'une table dressée au NUBI"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
