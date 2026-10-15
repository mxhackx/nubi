import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import { EVENTS } from "@/lib/content";
import { dayNumber, isUpcoming, monthShort, timeRange } from "@/lib/format";

/* Trois événements, jamais plus : la landing annonce, elle n’archive pas. */
const UPCOMING = EVENTS.filter((event) => isUpcoming(event.endsAt)).slice(0, 3);

/* =========================================================
   LES RENDEZ-VOUS DE L’ACCUEIL

   La fiche vient de la page d’accueil de nubi : plus de cartes posées
   dans une grille, mais des lignes séparées par un seul filet — l’image à
   16/10, le titre, et un carré de flèche qui se remplit de la couleur du
   lieu sous la main.

   Sa composition, elle, a changé d’un cran. La date était une colonne de
   110 px à gauche, avec un quantième de 52 px et le mois en étiquette
   espacée ; l’heure et le lieu, eux, étaient écrits deux fois plus loin,
   sous le résumé. Le lecteur devait donc relier un chiffre isolé à un titre
   séparé par une photo, et trois informations de temps se répartissaient
   sur trois lignes. La colonne de date est devenue une ligne :
   « 19 SEPT · 18 — 23 », dans l’étiquette du lieu, juste au-dessus du
   titre. Le titre prend alors la parole la plus forte de la ligne — c’est
   lui qui date, visuellement, maintenant que le chiffre n’est plus là pour
   crier. Trois colonnes au lieu de quatre : image · texte · flèche.

   La structure de la section ne bouge pas : même bandeau, même colonne,
   même place dans la page. Sous 768 px, la ligne ne se joue plus en
   colonnes : image, texte et flèche s’empilent, centrés, dans cet ordre —
   la photo se voit d’abord, l’empilement tient en trois morceaux au lieu
   de quatre.
========================================================= */

export default function Events() {
  if (UPCOMING.length === 0) return null;

  return (
    <section
      id="evenements"
      className="relative overflow-hidden border-t border-[var(--color-line)]"
    >
      {/* Le halo de la section : la même nappe que sur nubi, en jour. Elle ne
          se voit pas, elle rend l'affiche moins plate. */}
      <span aria-hidden="true" className="nappe -left-24 top-8 h-72 w-72 bg-brand/8" />
      <div className="shell py-20 sm:py-24">
        {/* Le rang de tête se pile et se centre en portrait — le titre et sa
            note tenaient côte à côte dans 390 px. Le titre à gauche et la
            note à droite reviennent avec la place, à partir de md. */}
        <div className="flex flex-col items-center gap-y-6 text-center md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4 md:text-left">
          <div>
            <Reveal>
              <p className="eyebrow">À l’affiche</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="face-display mt-5 text-[clamp(2.1rem,4.8vw,3.2rem)]">
                Les nuits qui viennent
              </h2>
            </Reveal>
          </div>
          <Reveal delay={140}>
            <div className="max-w-xs text-sm leading-relaxed text-ink-soft">
              <p>L’accès reste libre. Les tables, elles, partent vite le week-end.</p>
              <Link href="/blog" className="navlink mt-3 block font-medium text-ink">
                Tout l’agenda
              </Link>
            </div>
          </Reveal>
        </div>

        <ul className="mt-12 divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
          {UPCOMING.map((event, index) => {
            return (
              <Reveal as="li" key={event.slug} delay={index * 80}>
                <Link href={`/events/${event.slug}`} className="group block">
                  {/* En portrait, la ligne ne tient plus en colonnes : à 390 px,
                      le texte tombait dans 46 % de la largeur — sept lignes pour
                      un résumé de deux. Les trois morceaux se pilent donc,
                      centrés, dans l'ordre du DOM — photo, écriture, flèche —,
                      et la grille en revient à trois colonnes au-dessus de
                      768 px, là où elle a sa place. */}
                  <article className="flex flex-col items-center gap-y-5 py-8 text-center md:grid md:grid-cols-[minmax(0,300px)_minmax(0,1fr)_auto] md:items-center md:gap-8 md:py-10 md:text-left">
                    {/* IMAGE — l’argent tient la place pendant la charge, et
                        se dérobe dès que la photo arrive. */}
                    <div className="argent relative block aspect-[16/10] w-full max-w-[300px] overflow-hidden rounded-[var(--radius-photo)] md:max-w-none">
                      <Image
                        src={event.image}
                        alt={event.alt}
                        fill
                        sizes="(max-width: 767px) 87vw, 21vw"
                        className="object-cover saturate-[0.78] transition-all duration-700 group-hover:scale-[1.03] group-hover:saturate-100"
                      />
                    </div>

                    {/* ÉCRITURE — la date, l'heure et le lieu se lisent dans la
                        même étiquette, au-dessus du titre : plus rien n'est
                        colonne à part. */}
                    <div className="w-full md:w-auto">
                      <p className="text-[0.625rem] font-medium uppercase tracking-[0.22em] text-wine">
                        {dayNumber(event.startsAt)} {monthShort(event.startsAt)} ·{" "}
                        {timeRange(event.startsAt, event.endsAt)}
                      </p>
                      <h3 className="face-display mt-3 text-[1.75rem] leading-[1.08] text-ink transition-colors duration-300 group-hover:text-brand-deep md:text-[2rem]">
                        {event.title}
                      </h3>
                      <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft md:max-w-lg">
                        {event.excerpt}
                      </p>
                      <p className="mt-3 text-[0.8125rem] text-ink-soft">
                        {event.category} · {event.place}
                      </p>
                    </div>

                    {/* FLECHE — le carré se remplit de la couleur du lieu. */}
                    <div className="flex h-11 w-11 items-center justify-center border border-[var(--color-line-strong)] text-ink-soft transition-all duration-500 group-hover:border-brand group-hover:bg-brand group-hover:text-canvas">
                      <ArrowUpRight
                        className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </article>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
