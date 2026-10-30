"use client";

import {
  Cta,
  Display,
  Eyebrow,
  PageHero,
  UnderlineLink,
} from "../components/nubi-ui";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { CONTACT } from "@/lib/nubi/brand";

/* =========================================================
   PRIVATISATION

   Au-delà de la réservation en ligne, le lieu se loue entier. Cette
   rubrique est un relais, pas un formulaire : rien n'est enregistré
   ici et aucun acompte n'est demandé en ligne. La conversation se
   tient sur WhatsApp, par téléphone ou via la page contact, et les
   coordonnées viennent de brand.ts.

   RETOUR AU FRONTON COMMUN — ordre du 2026-10-30 : « je préfère le
   rendu d'avant, je demandais juste de changer l'image ». Le hero en
   deux pans est donc retiré : `PageHero` reprend le cadre, et seule
   la photographie change — les invitées de la soirée de préouverture
   remplacent la salle de néon, qui disait le lieu mais pas la soirée
   privée. Le tapis rouge reste la photo de la section contact, comme
   avant.
========================================================= */

const whatsappHref = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
  "Bonjour NUBI, nous souhaiterions privatiser le lieu pour un événement privé. Voici ma demande : "
)}`;

const callHref = `tel:${CONTACT.phoneDial}`;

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
        image={NUBI_IMAGES.privatisationHero}
        alt="La façade du NUBI illuminée dans la nuit, ses lumières jaunes et bleues"
        eyebrow="Privatisation"
        title="Le lieu,"
        accent="rien que pour vous."
        lead="Passé dix convives, ce n'est plus une table à réserver mais une soirée à organiser : la terrasse, la salle ou la boîte s'ouvrent en exclusivité."
        cta="Parler à l'équipe"
        ctaHref="/contact"
        remonte
        footer={
          <>
            <span>Dès 11 convives · Cotonou</span>
            <span className="hidden md:block">Aucun acompte en ligne</span>
          </>
        }
      />

      {/* =========================================================
          01 — LE DÉROULÉ, EN QUATRE TEMPS
      ========================================================= */}

      {/* Le déroulé garde la frise ouverte le 2026-10-30 : un surtitre et
          un titre à gauche, les quatre étapes en deux colonnes à droite.
          Chaque étape porte son numéro au-dessus de son titre, séparée par
          le même filet — la page se lit d'un trait, sans carte ni icône. */}
      <section className="nubi-accent-noir nubi-shell py-24 md:py-32">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Eyebrow>01 / Comment ça se passe</Eyebrow>

            <Display className="mt-7 text-[clamp(2.1rem,4.6vw,4.1rem)]">
              Quatre étapes,
              <br />
              <span className="text-or">un appel.</span>
            </Display>

            <p className="mt-7 max-w-sm text-base leading-8 text-ivoire/60">
              Une date se cale en quelques échanges. L&apos;équipe répond du
              mardi au dimanche et vous donne une réponse ferme sur la
              disponibilité.
            </p>

            <UnderlineLink href="/contact" className="mt-10">
              Écrire à l&apos;équipe
            </UnderlineLink>
          </div>

          <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {etapes.map((etape, index) => (
              <li key={etape.title} className="border-t border-ivoire/15 pt-6">
                <span className="font-revolve text-3xl leading-none text-metal/70">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <h2 className="mt-5 font-revolve text-xl leading-tight tracking-[-0.01em] md:text-2xl">
                  {etape.title}
                </h2>

                <p className="mt-3 max-w-xs text-sm leading-7 text-ivoire/60">
                  {etape.line}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* =========================================================
          02 — LE RELAIS — les portes pour en parler
      ========================================================= */}

      {/* Le contact reprend la surface blanche de la page : les trois
          portes, les coordonnées en lignes et la note d'acompte à gauche ;
          la photo de la soirée privatisée, dans son cadre, à droite. Aucune
          écriture ne se pose sur la photographie. Le filet du haut tient la
          séparation sans rendre le gris de perle que l'ordre du 2026-10-30
          a retiré. */}
      <section className="nubi-accent-noir border-t border-encre/10 bg-blanc">
        <div className="nubi-shell grid gap-14 py-24 md:py-32 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-6">
            <Eyebrow>02 / Parlons-en</Eyebrow>

            <Display className="mt-7 text-[clamp(2.1rem,4.6vw,4.1rem)]">
              Une date,
              <br />
              <span className="text-or">une réponse.</span>
            </Display>

            <p className="mt-7 max-w-md text-base leading-8 text-ivoire/60">
              Un message, un appel : dites-nous le jour, le nombre de convives
              et l&apos;espace qui vous intéresse. Le format, les horaires et
              le budget se règlent ensuite avec l&apos;équipe.
            </p>

            <div className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Cta href={whatsappHref} variant="pleine">
                Écrire sur WhatsApp
              </Cta>

              <Cta href={callHref} variant="outline">
                Appeler NUBI
              </Cta>

              <Cta href="/contact" variant="ghost">
                Écrire un message
              </Cta>
            </div>

            <div className="mt-10 divide-y divide-ivoire/10 border-y border-ivoire/10">
              <a
                href={callHref}
                className="flex flex-wrap items-baseline justify-between gap-3 py-4 text-sm text-ivoire transition-colors duration-500 hover:text-or"
              >
                <span className="text-[10px] uppercase tracking-[0.22em] text-ivoire/60">
                  Téléphone
                </span>

                <span>{CONTACT.phoneDisplay}</span>
              </a>

              <a
                href={`mailto:${CONTACT.email}`}
                className="flex flex-wrap items-baseline justify-between gap-3 py-4 text-sm text-ivoire transition-colors duration-500 hover:text-or"
              >
                <span className="text-[10px] uppercase tracking-[0.22em] text-ivoire/60">
                  Email
                </span>

                <span className="break-all">{CONTACT.email}</span>
              </a>
            </div>

            <p className="mt-8 max-w-md text-[10px] uppercase leading-6 tracking-[0.2em] text-ivoire/60">
              Aucun acompte n&apos;est demandé en ligne : le format, les
              horaires et le budget se conviennent avec l&apos;équipe.
            </p>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <figure>
              <div className="aspect-[4/5] overflow-hidden border border-ivoire/10">
                <img
                  src={NUBI_IMAGES.preOuvertureTapisRouge}
                  alt="Les invités d'une soirée privatisée arrivent sur le tapis rouge du NUBI"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              <figcaption className="mt-4 text-[10px] uppercase leading-6 tracking-[0.22em] text-ivoire/60">
                Une soirée privatisée · NUBI, Cotonou
              </figcaption>
            </figure>

            <UnderlineLink href="/book" className="mt-9">
              Réserver une table classique
            </UnderlineLink>
          </div>
        </div>
      </section>
    </main>
  );
}
