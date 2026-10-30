"use client";

import { Cta, Display, Eyebrow, PageHero, UnderlineLink } from "../components/nubi-ui";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { CONTACT } from "@/lib/nubi/brand";

/* =========================================================
   PRIVATISATION

   Au-delà de la réservation en ligne, le lieu se loue entier. Cette
   rubrique est un relais, pas un formulaire : rien n'est enregistré
   ici et aucun acompte n'est demandé en ligne. La conversation se
   tient sur WhatsApp, par téléphone ou via la page contact, et les
   coordonnées viennent de brand.ts.
========================================================= */

const whatsappHref = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
  "Bonjour NUBI, nous souhaiterions privatiser le lieu pour un événement privé. Voici ma demande : "
)}`;

const callHref = `tel:${CONTACT.phoneDial}`;

/* LOI DU 2026-10-21 — LA PAGE NE REPRÉSENTE PLUS LES TROIS ESPACES. « Au
   niveau de privatisation, retire la section sur les 3 espaces » : la loi du
   2026-10-18 ne les laissait se présenter que sur `/`, et cette bande « Trois
   cadres » était la dernière entorse. La fiche de chaque espace se lit sur sa
   propre page (`/terrasse`, `/restaurant`, `/club`) ; la privatisation, elle,
   dit le déroulé et l'acompte, et n'ouvre aucune porte de lieu. Le tableau
   `cadres` part avec la section. */

const etapes = [
  {
    title: "Vous nous écrivez",
    line: "La date, l'espace souhaité et le nombre de convives. C'est tout ce qu'il faut pour démarrer.",
  },
  {
    title: "On définit le format",
    line: "Horaires, service, boissons, musique, disposition. L'équipe vous rappelle avec une proposition.",
  },
  {
    title: "On garde votre date",
    line: "La date est bloquée le temps que vous validiez. Rien n'est débité en ligne.",
  },
  {
    title: "Le jour venu",
    line: "L'équipe est sur place. Vous arrivez, le lieu est à vous.",
  },
];

export default function PrivatisationPage() {
  return (
    <main className="nubi-jour bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.salleNeonEscaliers}
        alt="La salle du NUBI vue d'en bas : le bar éclairé de violet, ses marches lumineuses et le sigle NUBI projeté au sol"
        eyebrow="Privatisation"
        title="Le lieu,"
        accent="rien que pour vous."
        lead="Passé dix convives, ce n'est plus une table à réserver mais une soirée à organiser : la terrasse, la salle ou la boîte s'ouvrent en exclusivité."
        cta="Parler à l'équipe"
        ctaHref="/contact"
        footer={
          <>
            <span>Dès 11 convives · Cotonou</span>
            <span className="hidden md:block">Aucun acompte en ligne</span>
          </>
        }
      />

      {/* =========================================================
          LE DÉROULÉ
      ========================================================= */}

      {/* La page se lit tout en blanc : le fond prend `blanc` (#eef3f7, la
          lumière du jour, jamais un blanc pur) et cette bande garde le même
          blanc — l'argent (#cdd8e2) est retiré du site. ORDRE DU 2026-10-30 :
          les lignes séparatrices de sections sont retirées sur tout le site,
          la portée ne se découpe donc plus par un filet ; l'air de `py-28` /
          `py-40` suffit. */}
      <section className="px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Eyebrow>01 / Comment ça se passe</Eyebrow>

            <Display className="mt-7 text-[clamp(2.1rem,4.6vw,4.1rem)]">
              Quatre étapes,
              <br />
              <span className="text-or">un appel.</span>
            </Display>

            <UnderlineLink href="/contact" className="mt-10">
              Écrire à l&apos;équipe
            </UnderlineLink>
          </div>

          <ol className="lg:col-span-7 lg:col-start-6">
            {etapes.map((etape, index) => (
              <li
                key={etape.title}
                className="grid gap-4 border-b border-ivoire/10 py-8 first:border-t sm:grid-cols-[70px_1fr] sm:gap-8"
              >
                <span className="font-revolve text-3xl leading-none text-metal/70">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div>
                  <h3 className="font-revolve text-xl leading-tight tracking-[-0.01em] md:text-2xl">
                    {etape.title}
                  </h3>

                  <p className="mt-3 max-w-md text-sm leading-7 text-ivoire/60">
                    {etape.line}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* =========================================================
          LE RELAIS — trois portes, aucune base de données
      ========================================================= */}

      <section className="px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <Eyebrow>02 / Parlons-en</Eyebrow>

            <Display className="mt-7 text-[clamp(2.1rem,4.6vw,4.1rem)]">
              Contactez-nous directement
              <br />
              <span className="text-or">pour un événement privé.</span>
            </Display>

            <p className="mt-9 max-w-lg text-base leading-8 text-ivoire/60">
              Un message, un appel : l&apos;équipe répond du mardi au dimanche et
              vous donne une réponse ferme sur la date.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Cta href={whatsappHref}>Écrire sur WhatsApp</Cta>

              <Cta href={callHref} variant="outline">
                Appeler NUBI
              </Cta>

              <Cta href="/contact" variant="ghost">
                Écrire un message
              </Cta>
            </div>

            <p className="mt-10 max-w-md border-t border-ivoire/10 pt-6 text-[10px] uppercase leading-6 tracking-[0.2em] text-ivoire/60">
              Aucun acompte n&apos;est demandé en ligne : le format, les horaires
              et le budget se conviennent avec l&apos;équipe.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-4 text-[10px] uppercase tracking-[0.22em]">
              <a
                href={callHref}
                className="text-ivoire transition-colors hover:text-or"
              >
                {CONTACT.phoneDisplay}
              </a>

              <a
                href={`mailto:${CONTACT.email}`}
                className="text-ivoire transition-colors hover:text-or"
              >
                {CONTACT.email}
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <div className="aspect-[4/5] overflow-hidden border border-ivoire/10">
              <img
                src={NUBI_IMAGES.preOuvertureTapisRouge}
                alt="Une soirée privatisée à NUBI"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>

            <UnderlineLink href="/book" className="mt-9">
              Réserver une table classique
            </UnderlineLink>
          </div>
        </div>
      </section>

      {/* ORDRE DU 2026-10-30 — « retire tous les final CTA sauf celui de la
          page d'accueil ». La bande « Une date, un lieu, une soirée » est
          retirée : la page se ferme sur sa propre porte, « Réserver une table
          classique », et la demande de privatisation est déjà dans le bandeau
          du haut et dans le parcours de `/book`. */}
    </main>
  );
}
