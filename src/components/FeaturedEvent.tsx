import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarDays, Clock3 } from "lucide-react";
import { AGENDA } from "@/lib/agenda";
import type { NubiEvent } from "@/lib/content";
import { calendarDate, isUpcoming, longDate, timeRange } from "@/lib/format";

/* =========================================================
   LA SOIRÉE À LA UNE — la fiche double de nubi

   Sur nubi, la sélection de la maison est une seule carte posée en
   travers de la page : le visuel à gauche sur une colonne et demie,
   la fiche à droite, et le pied de carte qui porte les horaires en
   face d'un carré de flèche. On garde ce partage exact, en valeurs
   de jour : carte blanche, filet gris, angle à quatre pixels, et
   l'accent du lieu dans la pastille et le carré.

   Les deux pastilles posées sur la photo (date, horaires) sont les
   seuls éclairs de la page : elles portent l'encre, comme sur nubi.
========================================================= */

export default function FeaturedEvent({
  event,
  maintenant,
}: {
  event: NubiEvent;
  maintenant: number;
}) {
  const passe = !isUpcoming(event.endsAt, maintenant);

  return (
    <Link href={`/events/${event.slug}`} className="group block">
      <article className="grid overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-line)] bg-surface-raised shadow-[var(--shadow-card)] lg:grid-cols-[1.5fr_1fr]">
        {/* LE VISUEL */}
        <div className="argent relative min-h-[300px] overflow-hidden md:min-h-[400px] lg:min-h-[440px]">
          <Image
            src={event.image}
            alt={event.alt}
            fill
            priority
            sizes="(max-width: 1023px) 87vw, 52vw"
            className="object-cover saturate-[0.85] transition-all duration-1000 group-hover:scale-[1.03] group-hover:saturate-100"
          />

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, transparent 42%, var(--veil-4))",
            }}
          />

          <div className="absolute bottom-5 left-5 flex items-center gap-3 rounded-[var(--radius-control)] border border-canvas/20 bg-ink/72 px-4 py-3 backdrop-blur-sm">
            <CalendarDays className="h-4 w-4 shrink-0 text-brand-soft" strokeWidth={1.5} />
            <span>
              <span className="block text-[0.625rem] uppercase tracking-[0.22em] text-canvas/65">
                {passe ? AGENDA.carte.passe : "Le rendez-vous"}
              </span>
              <span className="mt-1 block text-[0.9375rem] text-canvas">
                {longDate(event.startsAt)}
              </span>
            </span>
          </div>
        </div>

        {/* LA FICHE */}
        <div className="flex flex-col justify-between gap-10 p-8 sm:p-10 lg:p-12">
          <div>
            <div className="flex items-center justify-between gap-4">
              <p className="eyebrow">{AGENDA.aLaUne.eyebrow}</p>
              <p className="text-[0.625rem] uppercase tracking-[0.2em] text-ink-soft">
                {event.category}
              </p>
            </div>

            <h3 className="face-display mt-8 text-[clamp(2rem,4.6vw,3rem)] leading-[1.02]">
              {event.title}
            </h3>

            <p className="mt-6 max-w-md leading-relaxed text-ink-soft">{event.excerpt}</p>
          </div>

          <div className="flex items-end justify-between gap-6 border-t border-[var(--color-line)] pt-6">
            <div>
              <p className="flex items-center gap-2 text-[0.625rem] uppercase tracking-[0.22em] text-ink-soft">
                <Clock3 className="h-3.5 w-3.5 text-wine" strokeWidth={1.5} />
                {AGENDA.fiche.hours}
              </p>
              <p className="mt-2 text-[0.9375rem]">
                {timeRange(event.startsAt, event.endsAt)}
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                {calendarDate(event.startsAt)} · {event.place}
              </p>
            </div>

            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-[var(--color-line-strong)] text-ink-soft transition-all duration-500 group-hover:border-brand group-hover:bg-brand group-hover:text-canvas">
              <ArrowRight
                className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
