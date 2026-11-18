
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CONTACT } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { Cta, Display, Eyebrow, Glow, Grain } from "./nubi-ui";

import { Photo } from "@/components/photo";
const portes = [
  { label: "La carte", note: "Boire et manger", href: "/carte" },
  { label: "Événements", note: "Ce soir et après", href: "/events" },
  { label: "Nous écrire", note: "Une question", href: "/contact" },
];

export function Page404({ isole = false }: { isole?: boolean }) {
  return (
    <main
      className={`relative flex items-center overflow-hidden bg-noir py-24 text-ivoire ${
        isole ? "min-h-screen" : "min-h-[calc(100vh-76px)]"
      }`}
    >
      {isole && (
        <Grain />
      )}

      <Photo
        src={NUBI_IMAGES.facadeNuit2}
        alt="La façade du NUBI de nuit"
        className="nubi-ampleur absolute inset-0 h-full w-full object-cover opacity-20 saturate-[0.6]"
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
      />

      <div className="absolute inset-0 bg-gradient-to-b from-noir via-noir/72 to-noir" />
      <div className="absolute inset-0 bg-gradient-to-t from-noir via-transparent to-transparent" />

      <Glow
        opacity="20"
        size={560}
        className="left-1/2 top-1/4 -translate-x-1/2"
      />

      {isole && (
        <div className="absolute inset-x-0 top-0 z-10 flex justify-center pt-10">
          <Link
            href="/"
            aria-label="Retour à l'accueil"
            className="font-revolve text-[13px] tracking-[0.14em] text-ivoire transition-colors duration-500 hover:text-or"
          >
            NUBI
          </Link>
        </div>
      )}

      <div className="nubi-shell relative z-10 w-full">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow tone="or" className="justify-center">
            Erreur 404 · Page introuvable
          </Eyebrow>

          <p className="nubi-enseigne mt-10 font-revolve text-[clamp(6rem,18vw,13rem)] leading-[0.82] tracking-[-0.03em] text-metal">
            404
          </p>

          <span className="nubi-filet mx-auto mt-9 block h-px w-full max-w-[19rem] bg-gradient-to-r from-transparent via-metal to-transparent" />

          <Display className="mt-10 text-[min(clamp(2.2rem,5.5vw,4rem),var(--nubi-plainte))]">
            Cette table
            <br />
            <span className="text-or nubi-accent-titre">n&apos;existe pas.</span>
          </Display>

          <p className="mx-auto mt-8 max-w-md text-sm leading-7 text-ivoire/60">
            La page que vous cherchez semble avoir quitté la salle. Revenez à
            l&apos;accueil, ou découvrez ce que{" "}
            NUBI vous réserve.
          </p>

          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Cta href="/">Retour à l&apos;accueil</Cta>

            <Cta href="/book" variant="outline">
              Réserver une table
            </Cta>
          </div>

          <nav className="mt-16 grid border-t border-ivoire/10 text-left sm:grid-cols-2 sm:divide-x sm:divide-ivoire/10 lg:grid-cols-4">
            {portes.map((porte) => (
              <Link
                key={porte.href}
                href={porte.href}
                className="group border-b border-ivoire/10 px-5 py-6 transition-colors duration-500 hover:bg-ivoire/[0.04]"
              >
                <span className="flex items-center justify-between gap-4">
                  <span className="text-[12px] font-medium uppercase tracking-[0.14em] text-ivoire transition-colors duration-500 group-hover:text-or">
                    {porte.label}
                  </span>

                  <ArrowUpRight
                    size={14}
                    className="text-ivoire/40 transition-colors duration-500 group-hover:text-or"
                  />
                </span>

                <span className="mt-2 block text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
                  {porte.note}
                </span>
              </Link>
            ))}
          </nav>

          <p className="mt-12 text-[12px] uppercase tracking-[0.14em] text-ivoire/70">
            <a
              href={`tel:${CONTACT.phoneDial}`}
              className="transition-colors duration-500 hover:text-or"
            >
              {CONTACT.phoneDisplay}
            </a>

            <span className="mx-3 text-ivoire/40">·</span>

            {CONTACT.address.full}
          </p>
        </div>
      </div>
    </main>
  );
}
