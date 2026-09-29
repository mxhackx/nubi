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
  Glow,
  PageHero,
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
    <main className="bg-noir text-ivoire">
      <PageHero
        image={NUBI_IMAGES.facadeNuitLarge}
        eyebrow={t.about.heroEyebrow}
        title={t.about.heroTitle}
        accent={t.about.heroAccent}
        lead={t.about.heroLead}
        cta={t.nav.reserve}
        ctaHref="/book"
        secondary={t.ui.viewCarte}
        secondaryHref="/carte"
        tone="or"
        footer={
          <>
            <span>{CONTACT.address.full}</span>
            <span className="hidden md:inline">{t.about.heroTagline}</span>
          </>
        }
      />

      {/* Le manifeste passe sur ivoire : après le hero sombre, le blanc
          cassé de la charte remet de l'air et rend le texte plus rapide
          à lire. Les accents y sont verts, l'or n'y lit pas. */}
      <section className="relative overflow-hidden bg-ivoire py-28 text-noir md:py-40">
        <div className="nubi-shell relative">
          <div className="grid gap-16 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Eyebrow tone="vert" surface="clair" rule>
                {t.about.manifestoEyebrow}
              </Eyebrow>

              <Display
                surface="clair"
                className="mt-8 text-[clamp(2.2rem,5.2vw,4.6rem)]"
              >
                {t.about.manifestoTitle}
              </Display>
            </div>

            <div className="flex items-end lg:col-span-5">
              <div>
                <p className="text-sm leading-7 text-noir/65">
                  {t.about.manifestoParagraphOne}
                </p>

                <p className="mt-6 text-sm leading-7 text-noir/65">
                  {t.about.manifestoParagraphTwo}
                </p>

                <CtaPair
                  className="mt-10"
                  surface="clair"
                  primary={{ label: t.nav.reserve, href: "/book" }}
                  secondary={{ label: t.ui.viewCarte, href: "/carte" }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ivoire/10 bg-noir-profond">
        <div className="grid grid-cols-1 md:grid-cols-3">
          {principles.map((item, index) => (
            <div
              key={item.number}
              className={`group relative min-h-[560px] overflow-hidden border-ivoire/10 ${
                index !== principles.length - 1 ? "md:border-r" : ""
              }`}
            >
              <img
                src={item.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-30 saturate-[0.6] transition duration-1000 group-hover:scale-105 group-hover:opacity-50 group-hover:saturate-100"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/50 to-transparent" />

              <div className="relative flex min-h-[560px] flex-col justify-between p-7 md:p-9">
                <span className="text-[10px] tracking-[0.25em] text-or">
                  [{item.number}]
                </span>

                <div>
                  <h3 className="font-revolve text-[clamp(2.4rem,3.4vw,3.4rem)] leading-[0.9] tracking-[-0.02em]">
                    {item.title}
                  </h3>

                  <p className="mt-5 max-w-sm text-sm leading-7 text-ivoire/50">
                    {item.text}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-noir py-28 md:py-40">
        <Glow color="#D4A44B" opacity="14" className="right-0 top-1/4" />

        <div className="nubi-shell relative">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div className="relative aspect-[4/5] overflow-hidden">
              <img
                src={NUBI_IMAGES.comptoirService}
                alt={t.about.cuisineAlt}
                className="h-full w-full object-cover saturate-[0.85] transition duration-1000 hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-noir/60 via-transparent to-transparent" />

              <span className="absolute bottom-6 left-6 text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
                {CONTACT.address.district} · {CONTACT.address.city}
              </span>
            </div>

            <div>
              <Eyebrow tone="or" rule className="mb-8">
                {t.about.cuisineEyebrow}
              </Eyebrow>

              <Display className="text-[clamp(2.6rem,6.5vw,5.5rem)]">
                {t.about.cuisineTitle}
                <br />
                <span className="text-or">{t.about.cuisineAccent}</span>
              </Display>

              <p className="mt-9 max-w-md text-sm leading-7 text-ivoire/50">
                {t.about.cuisineParagraphOne}
              </p>

              <p className="mt-5 max-w-md text-sm leading-7 text-ivoire/50">
                {t.about.cuisineParagraphTwo}
              </p>

              <UnderlineLink href="/carte" className="mt-10">
                {t.about.cuisineLink}
              </UnderlineLink>
            </div>
          </div>
        </div>
      </section>

      <section className="relative min-h-[85vh] overflow-hidden bg-noir">
        <img
          src={NUBI_IMAGES.terrasseFacadeJour}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover saturate-[0.8] brightness-[0.65]"
        />

        <div className="absolute inset-0 bg-noir/55" />
        <div className="absolute inset-0 bg-gradient-to-r from-noir via-noir/50 to-transparent" />

        <div className="nubi-shell relative z-10 flex min-h-[85vh] flex-col justify-end py-28">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Eyebrow tone="or" rule className="mb-8">
                {t.about.placeEyebrow}
              </Eyebrow>

              <Display className="text-[clamp(2.6rem,6.5vw,5.5rem)]">
                {t.about.placeTitle}
                <br />
                <span className="text-or">{t.about.placeAccent}</span>
              </Display>

              <p className="mt-8 max-w-md text-sm leading-7 text-ivoire/50">
                {t.about.placeLead}
              </p>

              <UnderlineLink href="/contact" className="mt-10">
                {t.about.placeLink}
              </UnderlineLink>
            </div>

            <div className="lg:col-span-5 lg:col-start-8 lg:pt-24">
              <div className="border-t border-ivoire/15 pt-6">
                <div className="flex items-start gap-4">
                  <span className="mt-1 h-px w-8 bg-or" />

                  <div>
                    <p className="text-sm font-medium text-ivoire">
                      {CONTACT.address.street}, {CONTACT.address.district}
                    </p>

                    <p className="mt-1 text-sm text-ivoire/50">
                      {CONTACT.address.city}, {CONTACT.address.country}
                    </p>
                  </div>
                </div>

                <div className="mt-8 divide-y divide-ivoire/10 border-y border-ivoire/10">
                  {t.ui.hours.map((row, index) => (
                    <div
                      key={row.days}
                      className="flex items-center justify-between py-3.5 text-[10px] uppercase tracking-[0.2em]"
                    >
                      <span className="text-ivoire/45">{row.days}</span>

                      <span
                        className={
                          index === t.ui.hours.length - 1
                            ? "text-ivoire/30"
                            : "text-or"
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

      <section className="border-t border-ivoire/10 bg-noir">
        <div className="nubi-shell">
          <Link
            href="/events"
            className="group flex items-center justify-between py-10"
          >
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-or">
                {t.about.eventsEyebrow}
              </p>

              <p className="mt-3 font-revolve text-[clamp(1.8rem,3.2vw,2.6rem)] leading-[0.9] tracking-[-0.02em]">
                {t.about.eventsTitle}
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center border border-ivoire/15 text-ivoire/60 transition-all duration-500 group-hover:border-or group-hover:bg-or group-hover:text-noir">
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
        tone="or"
      />
    </main>
  );
}
