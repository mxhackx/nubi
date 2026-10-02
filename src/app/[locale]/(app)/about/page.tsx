"use client";

import { ArrowUpRight } from "lucide-react";
import { CONTACT } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import {
  CtaPair,
  Display,
  Eyebrow,
  PageHero,
  Plate,
  ReserveBanner,
  UnderlineLink,
} from "@/components/nubi-ui";

export default function AboutPage() {
  const { t } = useI18n();

  const principles = [
    {
      number: "01",
      title: t.about.principle1Title,
      text: t.about.principle1Text,
      image: NUBI_IMAGES.plateauFruitsDeMer,
    },
    {
      number: "02",
      title: t.about.principle2Title,
      text: t.about.principle2Text,
      image: NUBI_IMAGES.soireeNeon4,
    },
    {
      number: "03",
      title: t.about.principle3Title,
      text: t.about.principle3Text,
      image: NUBI_IMAGES.evenementDecorFleurs,
    },
  ];

  return (
    <main className="bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.facadeNuitLarge}
        eyebrow={t.about.heroEyebrow}
        title={t.about.heroTitle}
        accent={t.about.heroAccent}
        lead={t.about.heroLead}
        cta={t.ui.reserveTable}
        ctaHref="/book"
        secondary={t.ui.viewCarte}
        secondaryHref="/carte"
        scrim="clair"
        tone="brand"
        ctaTone="brand"
        imageAlt={t.about.heroTitle}
        footer={
          <>
            <span>{CONTACT.address.full}</span>
            <span className="hidden md:inline">{t.about.heroTagline}</span>
          </>
        }
      />

      {/* =========================================================
          MANIFESTE — la page de jour, posée sur le marbre
      ========================================================== */}

      <section className="border-t border-encre/12 bg-perle py-32 text-encre md:py-44">
        <div className="nubi-shell nubi-vue">
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Eyebrow surface="perle" tone="brand" rule>
                {t.about.manifestoEyebrow}
              </Eyebrow>

              <Display
                surface="perle"
                className="mt-8 text-[clamp(2.4rem,5.6vw,5rem)]"
              >
                {t.about.manifestoTitle}
              </Display>
            </div>

            <div className="flex items-end lg:col-span-5">
              <div>
                <p className="text-sm leading-8 text-encre/70">
                  {t.about.manifestoParagraphOne}
                </p>

                <p className="mt-6 text-sm leading-8 text-encre/70">
                  {t.about.manifestoParagraphTwo}
                </p>

                <CtaPair className="mt-10" surface="perle" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          PRINCIPES — trois planches, la légende dessous
      ========================================================== */}

      <section className="border-t border-encre/12 py-28 md:py-36">
        <div className="nubi-shell nubi-vue">
          <div className="nubi-cascade grid gap-14 md:grid-cols-3 md:gap-8">
            {principles.map((item) => (
              <div key={item.number}>
                <Plate
                  alt={item.title}
                  focus="bas"
                  height="aspect-[4/5]"
                  src={item.image}
                  surface="clair"
                />

                <div className="mt-7 flex items-center gap-3">
                  <span className="text-[10px] tracking-[0.25em] text-violet">
                    [{item.number}]
                  </span>

                  <span className="h-px w-8 bg-violet" />
                </div>

                <h3 className="mt-5 font-revolve text-[clamp(1.9rem,2.8vw,2.6rem)] leading-[0.92] tracking-[-0.02em] text-encre">
                  {item.title}
                </h3>

                <p className="mt-5 text-sm leading-7 text-encre/70">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          CUISINE — le peu de noir de la page

          Le comptoir se lit dans sa nuit : c'est la seule bande sombre,
          elle répond à la façade du hero.
      ========================================================== */}

      <section className="nubi-voile py-28 md:py-36">
        <div className="nubi-shell nubi-vue">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <Plate
                alt={t.about.cuisineAlt}
                caption={
                  <>
                    <span>{CONTACT.address.district}</span>
                    <span>{CONTACT.address.city}</span>
                  </>
                }
                focus="centre"
                height="aspect-[4/5]"
                src={NUBI_IMAGES.comptoirService}
              />
            </div>

            <div className="lg:col-span-5 lg:col-start-8">
              <Eyebrow tone="brand" rule>
                {t.about.cuisineEyebrow}
              </Eyebrow>

              <Display className="mt-7 text-[clamp(2.6rem,6.5vw,5.5rem)]">
                {t.about.cuisineTitle}
                <br />
                <span className="text-violet-clair">
                  {t.about.cuisineAccent}
                </span>
              </Display>

              <p className="mt-9 max-w-md text-sm leading-8 text-mauve-clair/75">
                {t.about.cuisineParagraphOne}
              </p>

              <p className="mt-5 max-w-md text-sm leading-8 text-mauve-clair/75">
                {t.about.cuisineParagraphTwo}
              </p>

              <UnderlineLink href="/carte" className="mt-10">
                {t.about.cuisineLink}
              </UnderlineLink>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          LE LIEU — l'adresse et les horaires sur leur bande de glace

          Rien d'écrit sur la photo : la carte de visite prend son cadre
          de verre, en dessous de la planche.
      ========================================================== */}

      <section className="border-t border-encre/12 py-28 text-encre md:py-36">
        <div className="nubi-shell nubi-vue">
          <Plate
            alt={t.about.placeTitle}
            focus="centre"
            height="h-[46vh] max-h-[560px] min-h-[260px] md:h-[62vh]"
            src={NUBI_IMAGES.terrasseFacadeJour}
            surface="clair"
          />

          <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <Eyebrow surface="clair" tone="brand" rule>
                {t.about.placeEyebrow}
              </Eyebrow>

              <Display
                surface="clair"
                className="mt-7 text-[clamp(2.6rem,6.5vw,5.5rem)]"
              >
                {t.about.placeTitle}
                <br />
                <span className="text-violet">{t.about.placeAccent}</span>
              </Display>

              <p className="mt-8 max-w-md text-sm leading-8 text-encre/70">
                {t.about.placeLead}
              </p>

              <UnderlineLink
                href="/contact"
                surface="clair"
                tone="brand"
                className="mt-10"
              >
                {t.about.placeLink}
              </UnderlineLink>
            </div>

            <div className="lg:col-span-5 lg:col-start-8 lg:pt-3">
              <div className="nubi-glass-jour rounded-cadre px-7 py-8 md:px-9">
                <div className="flex items-start gap-4">
                  <span className="mt-2 h-px w-8 bg-violet" />

                  <div>
                    <p className="text-sm font-medium text-encre">
                      {CONTACT.address.street}, {CONTACT.address.district}
                    </p>

                    <p className="mt-1 text-sm text-encre/70">
                      {CONTACT.address.city}, {CONTACT.address.country}
                    </p>
                  </div>
                </div>

                <div className="mt-8 divide-y divide-encre/12 border-y border-encre/12">
                  {t.ui.hours.map((row, index) => (
                    <div
                      key={row.days}
                      className="flex items-center justify-between py-3.5 text-[10px] uppercase tracking-[0.2em]"
                    >
                      <span className="text-encre/70">{row.days}</span>

                      <span
                        className={
                          index === t.ui.hours.length - 1
                            ? "text-encre/70"
                            : "text-violet"
                        }
                      >
                        {row.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          ÉVÉNEMENTS — un bandeau de passage, rien de plus
      ========================================================== */}

      <section className="border-t border-encre/12 bg-violet-profond">
        <div className="nubi-shell nubi-vue">
          <Link
            href="/blog"
            className="group flex items-center justify-between gap-8 py-12"
          >
            <div>
              <p className="text-[10px] uppercase tracking-[0.28em] text-violet-clair">
                {t.about.eventsEyebrow}
              </p>

              <p className="mt-4 font-revolve text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[0.92] tracking-[-0.02em] text-blanc transition-colors duration-500 group-hover:text-violet-clair">
                {t.about.eventsTitle}
              </p>
            </div>

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-violet-clair/45 text-violet-clair transition-all duration-500 group-hover:border-violet-clair group-hover:bg-violet-clair group-hover:text-encre">
              <ArrowUpRight
                size={19}
                className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </div>
          </Link>
        </div>
      </section>

      <ReserveBanner
        eyebrow={t.about.heroEyebrow}
        title={t.about.bannerTitle}
        accent={t.about.bannerAccent}
        lead={t.about.bannerLead}
        tone="brand"
      />
    </main>
  );
}
