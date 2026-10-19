"use client";

import { Cta, Display, Eyebrow, PageHero, ReserveBanner, SectionHeading, UnderlineLink } from "../components/nubi-ui";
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

const cadres = [
  {
    number: "01",
    name: "Les terrasses",
    line: "Le large en face, les cabanes et les salons. Lumière du soir, cocktails, musique basse.",
    image: NUBI_IMAGES.terrasseLounge,
  },
  {
    number: "02",
    name: "Le restaurant gastronomique",
    line: "Le service du restaurant, la salle et le comptoir. Un menu construit avec la cuisine.",
    image: NUBI_IMAGES.evenementGrandeTable,
  },
  {
    number: "03",
    name: "La boîte de nuit",
    line: "La piste, les néons et le son. Une nuit qui vous appartient, de l'ouverture à la fermeture.",
    image: NUBI_IMAGES.neonComptoir,
  },
];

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
        image={NUBI_IMAGES.evenementTableFleurs}
        alt="Une grande table dressée pour un événement privé, centre de fleurs en son milieu"
        eyebrow="NUBI · Privatisation"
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
          LES TROIS CADRES
      ========================================================= */}

      <section className="relative px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell">
          <div className="mb-16 grid gap-10 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <SectionHeading
                eyebrow="01 / Trois cadres"
                title="Vous prenez"
                accent="tout."
              />
            </div>

            <div className="md:col-span-4 md:col-start-9">
              <p className="text-sm leading-7 text-ivoire/60">
                Un anniversaire sur la terrasse, une grande table au restaurant,
                une fête privée dans la boîte : le lieu se loue entier, pas à
                moitié.
              </p>

              <Cta href="/book" variant="outline" className="mt-8">
                Réserver en ligne
              </Cta>
            </div>
          </div>

          {/* Les trois cadres sont des PHOTOS suivies de leur fiche, posées
              sur le blanc de la page : la cellule était d'encre, ce qui
              faisait trois bandeaux noirs au milieu d'une page blanche. Le
              corps de fiche reprend le fond de la page et le liseré de la
              grille fait la séparation. */}
          <div className="grid grid-cols-1 gap-px bg-ivoire/10 md:grid-cols-3">
            {cadres.map((cadre) => (
              <article key={cadre.number} className="group bg-blanc">
                <div className="aspect-[4/5] overflow-hidden bg-noir">
                  <img
                    src={cadre.image}
                    alt={cadre.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-1000 group-hover:scale-[1.045]"
                  />
                </div>

                <div className="p-7 md:p-8">
                  <p className="text-[10px] tracking-[0.25em] text-metal">
                    {cadre.number}
                  </p>

                  <h3 className="mt-5 font-revolve text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[0.94] tracking-[-0.02em]">
                    {cadre.name}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-ivoire/60">
                    {cadre.line}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          LE DÉROULÉ
      ========================================================= */}

      {/* La page se lit tout en blanc : le fond prend `blanc` (#eef3f7, la
          lumière du jour, jamais un blanc pur) et cette bande garde le même
          blanc — l'argent (#cdd8e2) est retiré du site. La portée ne se
          découpe plus par une teinte mais par le filet du haut. */}
      <section className="border-t border-ivoire/10 px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Eyebrow>02 / Comment ça se passe</Eyebrow>

            <Display className="mt-7 text-[clamp(2.6rem,6.5vw,5.5rem)]">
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
            <Eyebrow>03 / Parlons-en</Eyebrow>

            <Display className="mt-7 text-[clamp(2.6rem,6.5vw,5.5rem)]">
              Contactez-nous directement
              <br />
              <span className="text-or">pour un événement privé.</span>
            </Display>

            <p className="mt-9 max-w-md text-sm leading-8 text-ivoire/60">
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

      <ReserveBanner
        eyebrow="NUBI · Privatisation · Cotonou"
        title="Une date,"
        accent="un lieu, une soirée."
        lead="Dites-nous combien vous serez. Nous nous occupons du reste, à Cotonou."
      />
    </main>
  );
}
