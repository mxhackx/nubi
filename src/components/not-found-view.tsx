"use client";

import { CONTACT } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { NubiLink as Link } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";
import {
  Cta,
  Display,
  Eyebrow,
  Grain,
  Plate,
} from "@/components/nubi-ui";

/* Un seul 404 pour tout le projet : il est rendu hors du groupe (app),
   donc il porte lui-même son logo. La façade est dans son cadre, le
   texte sur l'encre — rien n'est écrit par-dessus la photo. */
export default function NotFoundView() {
  const { t } = useI18n();

  return (
    <main className="bg-encre text-blanc">
      <Grain />

      <div className="nubi-shell relative flex min-h-screen flex-col justify-center gap-10 py-16 lg:grid lg:grid-cols-12 lg:items-center lg:gap-16">
        <header className="lg:col-span-12">
          <Link href="/" aria-label={t.nav.logoAria} className="inline-flex">
            <img
              alt="NUBI"
              className="h-10 w-auto object-contain transition-opacity hover:opacity-70"
              src="/logo.png"
            />
          </Link>
        </header>

        <div className="lg:col-span-6">
          <Plate
            alt=""
            height="h-[36vh] max-h-[460px] min-h-[240px] md:h-[52vh]"
            src={NUBI_IMAGES.facadeNuit2}
            surface="noir"
          />
        </div>

        <div className="lg:col-span-6">
          <Eyebrow rule tone="brand">
            {t.notFound.eyebrow}
          </Eyebrow>

          <p className="mt-8 font-revolve text-[clamp(5rem,13vw,10rem)] leading-[0.82] tracking-[-0.03em] text-violet-clair">
            404
          </p>

          <Display className="mt-6 text-[clamp(2.2rem,5.5vw,4rem)]">
            {t.notFound.titleOne}
            <br />
            <span className="text-violet-clair">{t.notFound.titleAccent}</span>
          </Display>

          <p className="mt-8 max-w-md text-sm leading-7 text-mauve-clair/75">
            {t.notFound.lead}
          </p>

          <div className="mt-12 flex flex-wrap gap-4">
            <Cta href="/">{t.notFound.homeCta}</Cta>

            <Cta href="/book" variant="outline">
              {t.notFound.bookCta}
            </Cta>
          </div>

          <div className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-mauve/25 pt-8 text-[10px] uppercase tracking-[0.25em]">
            <Link
              href="/carte"
              className="text-mauve-clair/75 transition-colors hover:text-violet-clair"
            >
              {t.notFound.linkCarte}
            </Link>

            <Link
              href="/blog"
              className="text-mauve-clair/75 transition-colors hover:text-violet-clair"
            >
              {t.notFound.linkEvents}
            </Link>

            <Link
              href="/about"
              className="text-mauve-clair/75 transition-colors hover:text-violet-clair"
            >
              {t.notFound.linkAbout}
            </Link>
          </div>

          <p className="mt-10 text-[9px] uppercase tracking-[0.25em] text-mauve-clair/75">
            {CONTACT.address.full}
          </p>
        </div>
      </div>
    </main>
  );
}
