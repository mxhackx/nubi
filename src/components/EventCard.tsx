import Link from "next/link";
import Image from "next/image";
import { AGENDA } from "@/lib/agenda";
import type { NubiEvent } from "@/lib/content";
import { compactDate, isUpcoming, timeRange } from "@/lib/format";

/* =========================================================
   CARTE D'UN RENDEZ-VOUS

   La photo du lieu, puis ce qu'on doit retenir : le genre de soirée,
   la date, le nom, une ligne, les horaires et l'espace. Toute la carte
   est le lien — un seul point d'entrée par rendez-vous.

   Rien ne bouge au survol : la photo d'une soirée se regarde telle
   qu'elle est prise. Le seul mouvement reste le filet du titre vers
   la lie-de-vin, comme sur toute la navigation du site.
========================================================= */

type Props = {
  event: NubiEvent;
  /** Calculé côté page : une carte figée à la construction ne peut pas
     dire « passé » à l'heure où le visiteur la lit. */
  maintenant: number;
  /** « une » : les deux grandes cartes du haut de l'agenda. */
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
      <div
        className={`argent relative w-full overflow-hidden rounded-[var(--radius-photo)] border border-[var(--color-line)] ${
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
          className="object-cover"
        />
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4">
        <p className="eyebrow">{event.category}</p>
        <p className={`shrink-0 text-xs ${passe ? "text-wine-deep" : "text-ink-soft"}`}>
          {compactDate(event.startsAt)}
          {passe && ` · ${AGENDA.carte.passe}`}
        </p>
      </div>

      <h3
        className={`mt-2.5 transition-colors duration-300 group-hover:text-wine-deep ${
          large ? "text-[1.9rem]" : "text-[1.3rem]"
        }`}
      >
        {event.title}
      </h3>

      <p className={`mt-2 max-w-xl leading-relaxed text-ink-soft ${large ? "text-[0.95rem]" : "text-sm"}`}>
        {event.excerpt}
      </p>

      <p className="mt-3 text-xs text-ink-soft">
        {timeRange(event.startsAt, event.endsAt)} · {event.place}
      </p>
    </Link>
  );
}
