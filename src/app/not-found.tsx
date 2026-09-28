"use client";

import Link from "next/link";
import { CONTACT } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { Cta, Display, Eyebrow, Glow, Grain } from "./(app)/components/nubi-ui";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center overflow-hidden bg-noir py-24 text-ivoire">
      <Grain />

      <img
        src={NUBI_IMAGES.facadeNuit2}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-25 saturate-[0.6]"
      />

      <div className="absolute inset-0 bg-gradient-to-b from-noir via-noir/70 to-noir" />

      <Glow color="#D4A44B" opacity="18" className="left-1/2 top-1/4 -translate-x-1/2" />

      <div className="absolute left-0 right-0 top-0 z-10 flex justify-center pt-10">
        <Link href="/" aria-label="Retour à l'accueil NUBI">
          <img
            src="/logo.png"
            alt="NUBI"
            className="h-10 w-auto object-contain transition-opacity hover:opacity-70"
          />
        </Link>
      </div>

      <div className="nubi-shell relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow tone="or" rule className="justify-center">
            Erreur 404 · Page introuvable
          </Eyebrow>

          <p className="mt-10 font-revolve text-[clamp(6rem,18vw,13rem)] leading-[0.82] tracking-[-0.03em] text-or">
            404
          </p>

          <Display className="mt-6 text-[clamp(2.2rem,5.5vw,4rem)]">
            Cette table
            <br />
            <span className="text-or">n&apos;existe pas.</span>
          </Display>

          <p className="mx-auto mt-8 max-w-md text-sm leading-7 text-ivoire/50">
            La page que vous cherchez semble avoir quitté la salle. Revenez
            à l&apos;accueil ou découvrez ce que NUBI vous réserve.
          </p>

          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Cta href="/">Retour à l&apos;accueil</Cta>

            <Cta href="/book" variant="outline">
              Réserver une table
            </Cta>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-ivoire/10 pt-8 text-[10px] uppercase tracking-[0.25em]">
            <Link
              href="/carte"
              className="text-ivoire/40 transition-colors hover:text-or"
            >
              La carte
            </Link>

            <Link
              href="/events"
              className="text-ivoire/40 transition-colors hover:text-or"
            >
              Événements
            </Link>

            <Link
              href="/about"
              className="text-ivoire/40 transition-colors hover:text-or"
            >
              À propos
            </Link>
          </div>

          <p className="mt-10 text-[9px] uppercase tracking-[0.25em] text-ivoire/30">
            {CONTACT.address.full}
          </p>
        </div>
      </div>
    </main>
  );
}
