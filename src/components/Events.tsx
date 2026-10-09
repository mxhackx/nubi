import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import { EVENTS } from "@/lib/content";
import { compactDate, isUpcoming, timeRange } from "@/lib/format";

/* Trois événements, jamais plus : la landing annonce, elle n’archive pas. */
const UPCOMING = EVENTS.filter((event) => isUpcoming(event.endsAt)).slice(0, 3);

export default function Events() {
  if (UPCOMING.length === 0) return null;

  return (
    <section id="evenements" className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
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
            <p className="max-w-xs text-sm leading-relaxed text-ink-soft">
              L’accès reste libre. Les tables, elles, partent vite le week-end.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {UPCOMING.map((event, index) => (
            <Reveal as="li" key={event.slug} delay={index * 90}>
              <article className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-line)] bg-surface">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={event.image}
                    alt={event.alt}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
                    className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.05]"
                  />
                  <span className="absolute left-3 top-3 rounded-[5px] bg-canvas/95 px-2.5 py-1 text-[0.6875rem] font-medium tracking-[0.08em] text-wine uppercase">
                    {compactDate(event.startsAt)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="eyebrow text-[0.625rem]">{event.category}</p>
                  <h3 className="mt-2 text-[1.5rem] transition-colors duration-300 group-hover:text-wine">
                    {event.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-soft">
                    {event.excerpt}
                  </p>
                  <p className="mt-5 text-xs text-ink-soft">
                    {timeRange(event.startsAt, event.endsAt)} · {event.place}
                  </p>
                  <Link
                    href="/reserver"
                    className="navlink mt-3 self-start text-sm font-medium text-ink"
                  >
                    Réserver sa place
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
