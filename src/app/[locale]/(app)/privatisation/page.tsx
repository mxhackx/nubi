"use client";

import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { CONTACT } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import {
  Cta,
  Display,
  Eyebrow,
  PageHero,
  Plate,
  ReserveBanner,
  SectionShell,
  UnderlineLink,
} from "@/components/nubi-ui";

/* =========================================================
   PRIVATISATION

   La rubrique que le brief demandait : au-delà de la réservation en
   ligne, un endroit à part où l'on explique le principe, et d'où l'on
   appelle. Rien ne s'écrit ici — le relais est le message ou l'appel.
========================================================= */

export default function PrivatisationPage() {
  const { t } = useI18n();

  const whatsappHref = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
    t.privatisation.relayMessage
  )}`;

  const callHref = `tel:${CONTACT.phoneDial}`;

  const frames = [
    {
      image: NUBI_IMAGES.terrasseLounge,
      name: t.privatisation.formats[0].name,
      line: t.privatisation.formats[0].line,
    },
    {
      image: NUBI_IMAGES.evenementGrandeTable,
      name: t.privatisation.formats[1].name,
      line: t.privatisation.formats[1].line,
    },
    {
      image: NUBI_IMAGES.neonComptoir,
      name: t.privatisation.formats[2].name,
      line: t.privatisation.formats[2].line,
    },
  ];

  return (
    <main className="min-h-screen bg-blanc text-encre">
      <PageHero
        eyebrow={t.privatisation.heroEyebrow}
        image={NUBI_IMAGES.evenementTableFleurs}
        imageAlt={t.privatisation.heroTitle}
        title={t.privatisation.heroTitle}
        accent={t.privatisation.heroAccent}
        lead={t.privatisation.heroLead}
        cta={t.privatisation.heroCta}
        ctaHref="/contact"
        secondary={t.privatisation.heroSecondary}
        secondaryHref="/book"
        scrim="clair"
        tone="brand"
        ctaTone="brand"
        footer={
          <>
            <span>{t.privatisation.heroFooterFrom}</span>
            <span>{t.privatisation.heroFooterCity}</span>
          </>
        }
      />

      {/* =========================================================
          LES TROIS CADRES — une planche par univers, la légende dessous
      ========================================================== */}

      <SectionShell surface="clair" className="border-t border-encre/12">
        <div className="mb-16 grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Eyebrow surface="clair" tone="brand" rule>
              {t.privatisation.formatsEyebrow}
            </Eyebrow>

            <Display surface="clair" className="mt-7 text-[clamp(2.6rem,6.5vw,5.5rem)]">
              {t.privatisation.formatsTitle}
              <br />
              <span className="text-violet">
                {t.privatisation.formatsAccent}
              </span>
            </Display>
          </div>

          <p className="max-w-sm text-sm leading-7 text-encre/70 md:col-span-4 md:col-start-9">
            {t.privatisation.formatsLead}
          </p>
        </div>

        <div className="nubi-cascade grid gap-x-8 gap-y-16 md:grid-cols-3">
          {frames.map((frame, index) => (
            <div key={frame.name}>
              <Plate
                alt={frame.name}
                focus={index === 1 ? "haut" : "centre"}
                height="aspect-[4/5]"
                src={frame.image}
                surface="clair"
              />

              <div className="mt-7 flex items-center gap-4">
                <span className="text-[10px] tracking-[0.25em] text-violet">
                  0{index + 1}
                </span>

                <span className="h-px w-8 bg-violet" />
              </div>

              <h3 className="mt-5 font-revolve text-[clamp(1.8rem,2.6vw,2.4rem)] leading-[0.94] tracking-[-0.02em] text-encre">
                {frame.name}
              </h3>

              <p className="mt-4 text-sm leading-7 text-encre/70">
                {frame.line}
              </p>
            </div>
          ))}
        </div>
      </SectionShell>

      {/* =========================================================
          LE DÉROULÉ — un index numéroté, aucune case à cocher

          La bande sombre de la page : le déroulé se lit sur la nuit du
          lieu, en réponse à la façade.
      ========================================================== */}

      {/* La bande sombre de la page : le voile violet du lieu, le même fond
          que les univers de l'accueil — pas un aplatissement gris. */}

      <SectionShell surface="noir" className="nubi-voile">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Eyebrow rule tone="brand">
              {t.privatisation.stepsEyebrow}
            </Eyebrow>

            <Display className="mt-7 text-[clamp(2.6rem,6vw,5rem)]">
              {t.privatisation.stepsTitle}
              <br />
              <span className="text-violet-clair">
                {t.privatisation.stepsAccent}
              </span>
            </Display>

            <UnderlineLink className="mt-10" href="/contact">
              {t.privatisation.relayTitle}
            </UnderlineLink>
          </div>

          <ol className="lg:col-span-7 lg:col-start-6">
            {t.privatisation.steps.map((step, index) => (
              <li
                key={step.title}
                className="grid gap-4 border-b border-mauve/25 py-8 first:border-t sm:grid-cols-[70px_1fr] sm:gap-8"
              >
                <span className="font-revolve text-3xl leading-none text-violet-clair/70">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div>
                  <h3 className="font-revolve text-xl leading-tight tracking-[-0.01em] text-blanc md:text-2xl">
                    {step.title}
                  </h3>

                  <p className="mt-3 max-w-md text-sm leading-7 text-mauve-clair/75">
                    {step.line}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </SectionShell>

      {/* =========================================================
          LE RELAIS — trois portes, aucune base de données
      ========================================================== */}

      <SectionShell surface="perle">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <Eyebrow surface="perle" rule tone="brand">
              {t.privatisation.relayEyebrow}
            </Eyebrow>

            <Display surface="perle" className="mt-7 text-[clamp(2.6rem,6.5vw,5.5rem)]">
              {t.privatisation.relayTitle}
              <br />
              <span className="text-violet-profond">
                {t.privatisation.relayAccent}
              </span>
            </Display>

            <p className="mt-9 max-w-md text-sm leading-8 text-encre/70">
              {t.privatisation.relayLead}
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Cta href={whatsappHref} newTab variant="noir">
                {t.privatisation.relayWhatsApp}
              </Cta>

              <Cta href={callHref} variant="contour">
                {t.privatisation.relayCall}
              </Cta>

              <Cta href="/contact" variant="contour">
                {t.privatisation.relayWrite}
              </Cta>
            </div>
          </div>

          {/* Une vitrine de verre, la planche dedans, la note de contact
              au pied : la matière de l'accueil, pas sa mise en page. */}
          <div className="nubi-glass-jour rounded-cadre p-4 md:p-5 lg:col-span-5 lg:col-start-8">
            <Plate
              alt={t.privatisation.relayTitle}
              focus="centre"
              height="aspect-[4/5]"
              radius="rounded-carte"
              src={NUBI_IMAGES.preOuvertureTapisRouge}
              surface="perle"
            />

            <p className="mx-1 mt-8 border-t border-encre/20 pt-6 text-[10px] uppercase leading-6 tracking-[0.2em] text-encre/70">
              {t.privatisation.relayNote}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-10 gap-y-4 px-1 text-[10px] uppercase tracking-[0.22em]">
              <a
                href={callHref}
                className="text-encre transition-colors hover:text-violet"
              >
                {CONTACT.phoneDisplay}
              </a>

              <a
                href={`mailto:${CONTACT.email}`}
                className="text-encre transition-colors hover:text-violet"
              >
                {CONTACT.email}
              </a>
            </div>

            <UnderlineLink
              className="mt-10 px-1"
              href="/book"
              surface="perle"
              tone="brand"
            >
              {t.privatisation.relayBack}
            </UnderlineLink>
          </div>
        </div>
      </SectionShell>

      <ReserveBanner
        eyebrow={t.privatisation.heroEyebrow}
        lead={t.privatisation.bannerLead}
        title={t.privatisation.bannerTitle}
        accent={t.privatisation.bannerAccent}
        primary={{ href: whatsappHref, label: t.privatisation.relayWhatsApp }}
        secondary={{
          href: "/#worlds",
          label: t.privatisation.bannerSecondary,
        }}
      />
    </main>
  );
}
