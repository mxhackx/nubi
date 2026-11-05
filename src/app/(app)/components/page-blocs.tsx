import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Cta, Display, Eyebrow, SectionHeading } from "./nubi-ui";

/* =========================================================
   LES BLOCS DE PAGE — la grammaire de `/blog`, écrite une fois

   Les pages de référence (la boîte, le restaurant, la réservation, les
   événements) ne sont pas touchées. Ce fichier reprend, classe pour
   classe, ce que `/blog` pose sur sa dalle blanche — la bande, son
   en-tête numéroté et son compteur, la carte bordée, la carte « à la
   une » en deux pans, le petit bouton plein et la porte centrée — pour
   que les autres pages de jour se lisent comme elle.
========================================================= */

/* --- La bande : une section de la dalle, son en-tête et son compteur --- */

export function Bande({
  id,
  eyebrow,
  title,
  accent,
  meta,
  children,
  porte,
}: {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  meta?: ReactNode;
  children: ReactNode;
  /* La porte centrée qui ferme la bande, comme « Voir plus d'événements ». */
  porte?: { href: string; label: string; newTab?: boolean };
}) {
  return (
    <section id={id} className="mx-auto w-full max-w-[1400px] scroll-mt-24 px-6 py-20 md:px-12 md:py-28">
      <div className="mb-12 flex items-end justify-between gap-8 md:mb-16">
        <SectionHeading eyebrow={eyebrow} title={title} accent={accent} />

        {meta && (
          <span className="hidden text-[13px] uppercase tracking-[0.2em] text-ivoire/70 sm:block">
            {meta}
          </span>
        )}
      </div>

      {children}

      {porte && (
        <div className="mt-12 flex justify-center">
          <Cta href={porte.href} variant="outline" newTab={porte.newTab}>
            {porte.label}
          </Cta>
        </div>
      )}
    </section>
  );
}

/* --- La carte bordée, celle des rendez-vous --- */

export function Fiche({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={`flex flex-col border border-black/10 bg-white transition-colors duration-300 hover:border-black/25 ${className}`}
    >
      {children}
    </article>
  );
}

/* L'étiquette de la carte : petites capitales, métal. */
export function Etiquette({ children }: { children: ReactNode }) {
  return (
    <span className="text-[13px] uppercase tracking-[0.2em] text-or">
      {children}
    </span>
  );
}

/* Le pied de la carte : un filet, puis une rangée. */
export function PiedDeFiche({ children }: { children: ReactNode }) {
  return (
    <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5">
      {children}
    </div>
  );
}

/* --- La carte « à la une » : l'image d'un côté, l'écriture de l'autre --- */

export function Vedette({
  image,
  alt,
  media,
  eyebrow,
  coin,
  title,
  children,
  pied,
  inverse = false,
}: {
  image?: string;
  alt?: string;
  /* À la place de l'image : une carte, un formulaire… */
  media?: ReactNode;
  eyebrow: string;
  coin?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  pied?: ReactNode;
  inverse?: boolean;
}) {
  return (
    <article
      className={`grid overflow-hidden border border-black/10 bg-white transition-colors duration-300 hover:border-black/25 ${
        inverse ? "lg:grid-cols-[1fr_1.35fr]" : "lg:grid-cols-[1.35fr_1fr]"
      }`}
    >
      <div
        className={`relative min-h-[260px] overflow-hidden bg-noir-profond sm:min-h-[340px] ${
          inverse ? "lg:order-2" : ""
        }`}
      >
        {media ??
          (image && (
            <Image fill sizes="(min-width: 768px) 50vw, 100vw"
              src={image}
              alt={alt ?? ""}
              className="object-cover"
            />
          ))}
      </div>

      <div className="flex flex-col justify-between p-6 sm:p-8">
        <div>
          <div className="mb-5 flex items-center justify-between gap-4">
            <Eyebrow>{eyebrow}</Eyebrow>
            {coin && <Etiquette>{coin}</Etiquette>}
          </div>

          <Display className="text-encre">
            {title}
          </Display>

          {children}
        </div>

        {pied && <div className="mt-6">{<PiedDeFiche>{pied}</PiedDeFiche>}</div>}
      </div>
    </article>
  );
}

/* --- Le petit bouton plein, celui de « S'inscrire » --- */

export function PetitBouton({
  href,
  children,
  newTab = false,
}: {
  href: string;
  children: ReactNode;
  newTab?: boolean;
}) {
  return (
    <Link
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="nubi-bouton inline-flex items-center gap-2 px-5 py-3 text-[13px] uppercase tracking-[0.2em]"
    >
      <span>{children}</span>
    </Link>
  );
}

/* --- Le lien discret du pied de carte --- */

export function LienDeFiche({
  href,
  children,
  newTab = false,
}: {
  href: string;
  children: ReactNode;
  newTab?: boolean;
}) {
  return (
    <Link
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group inline-flex items-center gap-2 text-[13px] uppercase tracking-[0.2em] text-encre transition-colors duration-300 hover:text-or"
    >
      {children}
      <ArrowRight
        size={13}
        strokeWidth={1.4}
        className="transition-transform duration-300 group-hover:translate-x-1"
      />
    </Link>
  );
}
