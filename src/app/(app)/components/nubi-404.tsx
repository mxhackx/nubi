"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CONTACT } from "@/lib/nubi/brand";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { Cta, Display, Eyebrow, Glow, Grain } from "./nubi-ui";
import { BoutonWhatsApp } from "./nubi-flotte";

/* Les quatre portes de secours : une page qu'on ne trouve pas doit mener
   ailleurs sans qu'on ait à rouvrir le menu. Les trois univers ne sont pas
   de la partie — ils tiennent déjà dans le bandeau du haut. */
const portes = [
  { label: "La carte", note: "Boire et manger", href: "/carte" },
  { label: "Événements", note: "Ce soir et après", href: "/events" },
  { label: "À propos", note: "Le lieu, la maison", href: "/about" },
  { label: "Nous écrire", note: "Une question", href: "/contact" },
];

/* Une seule page introuvable, deux montages.

   `isole` : l'URL ne ressemble à aucune route du site. Next la sert hors du
   gabarit commun — pas de bandeau, pas de pied, pas de grain. On les lui
   rend donc, et le nom du lieu devient la porte de retour.

   Posée dans le gabarit (une fiche événement qui n'existe plus, par
   exemple), la page reprend la place exacte d'un contenu : le chrome est
   déjà là, il ne faut rien ajouter. */
export function Page404({ isole = false }: { isole?: boolean }) {
  return (
    <main
      className={`relative flex items-center overflow-hidden bg-noir py-24 text-ivoire ${
        isole ? "min-h-screen" : "min-h-[calc(100vh-76px)]"
      }`}
    >
      {isole && (
        <>
          {/* Le grain et la porte de WhatsApp : hors gabarit, la page ne les
              reçoit de personne. */}
          <Grain />

          <BoutonWhatsApp />
        </>
      )}

      <img
        src={NUBI_IMAGES.facadeNuit2}
        alt=""
        aria-hidden="true"
        className="nubi-ampleur absolute inset-0 h-full w-full object-cover opacity-20 saturate-[0.6]"
      />

      {/* Deux voiles, pas un : la façade reste une présence, pas un fond
          d'écran. Le premier descend vers le noir du site, le second le
          referme sous les pieds. */}
      <div className="absolute inset-0 bg-gradient-to-b from-noir via-noir/72 to-noir" />
      <div className="absolute inset-0 bg-gradient-to-t from-noir via-transparent to-transparent" />

      {/* La nappe lit `--nubi-halo` : sur le site elle est d'argent, et la
          page introuvable ne la dit plus elle-même. */}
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
            className="font-revolve text-[13px] tracking-[0.34em] text-ivoire transition-colors duration-500 hover:text-or"
          >
            NUBI
          </Link>
        </div>
      )}

      <div className="nubi-shell relative z-10 w-full">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow tone="or" rule className="justify-center">
            Erreur 404 · Page introuvable
          </Eyebrow>

          {/* Le chiffre s'allume comme l'enseigne du lieu et, seule
              différence avec la première venue, il reste allumé. */}
          <p className="nubi-enseigne mt-10 font-revolve text-[clamp(6rem,18vw,13rem)] leading-[0.82] tracking-[-0.03em] text-metal">
            404
          </p>

          <span className="nubi-filet mx-auto mt-9 block h-px w-full max-w-[19rem] bg-gradient-to-r from-transparent via-metal to-transparent" />

          <Display className="mt-10 text-[clamp(2.2rem,5.5vw,4rem)]">
            Cette table
            <br />
            <span className="text-or nubi-accent-titre">n&apos;existe pas.</span>
          </Display>

          <p className="mx-auto mt-8 max-w-md text-sm leading-7 text-ivoire/60">
            La page que vous cherchez semble avoir quitté la salle. Revenez à
            l&apos;accueil, ou découvrez ce que{" "}
            <span className="font-revolve">NUBI</span> vous réserve.
          </p>

          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Cta href="/">Retour à l&apos;accueil</Cta>

            <Cta href="/book" variant="outline">
              Réserver une table
            </Cta>
          </div>

          {/* L'index de secours : quatre portes plates, tenues par un filet.
              Rien ne se soulève — c'est une page d'attente, pas une vitrine. */}
          <nav className="mt-16 grid border-t border-ivoire/10 text-left sm:grid-cols-2 sm:divide-x sm:divide-ivoire/10 lg:grid-cols-4">
            {portes.map((porte) => (
              <Link
                key={porte.href}
                href={porte.href}
                className="group border-b border-ivoire/10 px-5 py-6 transition-colors duration-500 hover:bg-ivoire/[0.04]"
              >
                <span className="flex items-center justify-between gap-4">
                  <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-ivoire transition-colors duration-500 group-hover:text-or">
                    {porte.label}
                  </span>

                  <ArrowUpRight
                    size={14}
                    className="text-ivoire/40 transition-colors duration-500 group-hover:text-or"
                  />
                </span>

                <span className="mt-2 block text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
                  {porte.note}
                </span>
              </Link>
            ))}
          </nav>

          <p className="mt-12 text-[9px] uppercase tracking-[0.25em] text-ivoire/60">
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
