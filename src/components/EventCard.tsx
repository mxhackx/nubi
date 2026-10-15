import Link from "next/link";
import Image from "next/image";
import { AGENDA } from "@/lib/agenda";
import type { NubiEvent } from "@/lib/content";
import { calendarDate, dayNumber, isUpcoming, monthLong, timeRange } from "@/lib/format";

/* =========================================================
   CARTE D'UN RENDEZ-VOUS — la fiche de nubi

   Le gabarit vient de la page d'événements du site en ligne : une
   photo 4/3, la date écrite DEDANS en Revolve, le genre de soirée en
   face, et un filet d'accent qui se tend sous l'image quand la main
   passe. Au-dessous, sur le blanc de la page : la date longue, les
   horaires, le titre, une ligne.

   Les angles sont carrés comme le reste du site (4 px), et la couleur
   de l'accent reste celle du jour — le violet du lieu, pas le néon.
========================================================= */

type Props = {
  event: NubiEvent;
  /** Calculé côté page : une carte figée à la construction ne peut pas
     dire « passé » à l'heure où le visiteur la lit. */
  maintenant: number;
  /** « une » : la grande carte du haut de l'agenda. */
  variant?: "liste" | "une";
  priority?: boolean;
};

export default function EventCard({
  event,
  maintenant,
  variant = "liste",
  priority = false,
}: Props) {
  const passe = !isUpcoming(event.endsAt, maintenant);
  const large = variant === "une";

  return (
    <Link href={`/events/${event.slug}`} className="group block">
      <article>
        {/* Le visuel : la date se lit sur la photo, pas à côté. */}
        <div
          className={`argent relative w-full overflow-hidden rounded-[var(--radius-photo)] ${
            large ? "aspect-[16/10]" : "aspect-[4/3]"
          }`}
        >
          <Image
            src={event.image}
            alt={event.alt}
            fill
            priority={priority}
            sizes={
              large
                ? "(max-width: 767px) 87vw, 42vw"
                : "(max-width: 640px) 87vw, (max-width: 1023px) 42vw, 27vw"
            }
            className="object-cover saturate-[0.82] transition-all duration-700 group-hover:scale-[1.04] group-hover:saturate-100"
          />

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, transparent 34%, var(--veil-5) 78%, var(--veil-7))",
            }}
          />

          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
            <div className="flex items-end gap-2">
              <span className="face-display text-[3rem] leading-none text-canvas md:text-[3.4rem]">
                {dayNumber(event.startsAt)}
              </span>
              <span className="pb-1 text-[0.625rem] font-medium uppercase tracking-[0.22em] text-canvas/85">
                {monthLong(event.startsAt)}
              </span>
            </div>

            <span className="pb-1 text-[0.625rem] uppercase tracking-[0.22em] text-canvas/70">
              {passe ? AGENDA.carte.passe : event.category}
            </span>
          </div>

          {/* Le filet d'accent se tend sous la main. */}
          <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-brand transition-all duration-700 group-hover:w-full" />
        </div>

        {/* La fiche, sur le blanc de la page. */}
        <div className="border-b border-[var(--color-line)] py-6">
          <div
            className={`mb-3 flex items-center justify-between gap-4 text-[0.625rem] uppercase tracking-[0.18em] ${
              passe ? "text-wine-deep" : "text-ink-soft"
            }`}
          >
            <span>{calendarDate(event.startsAt)}</span>
            <span>{timeRange(event.startsAt, event.endsAt)}</span>
          </div>

          <h3
            className={`face-display leading-[1.05] transition-colors duration-300 group-hover:text-brand-deep ${
              large ? "text-[clamp(2rem,4.4vw,2.9rem)]" : "text-[1.6rem]"
            }`}
          >
            {event.title}
          </h3>

          <p
            className={`mt-3 max-w-md leading-relaxed text-ink-soft ${
              large ? "text-[0.95rem]" : "text-sm"
            }`}
          >
            {event.excerpt}
          </p>
        </div>
      </article>
    </Link>
  );
}
