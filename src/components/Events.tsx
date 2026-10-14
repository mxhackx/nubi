import Link from "next/link";
import Reveal from "./Reveal";
import GlassSurface from "./ui/GlassSurface";
import ReflectiveCard from "./ui/ReflectiveCard";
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
            <div className="max-w-xs text-sm leading-relaxed text-ink-soft">
              <p>L’accès reste libre. Les tables, elles, partent vite le week-end.</p>
              <Link href="/events" className="navlink mt-3 block font-medium text-ink">
                Tout l’agenda
              </Link>
            </div>
          </Reveal>
        </div>

        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {UPCOMING.map((event, index) => (
            <Reveal as="li" key={event.slug} delay={index * 90}>
              <ReflectiveCard
                src={event.image}
                alt={event.alt}
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"
                radius={10}
                className="min-h-[400px]"
                overlayColor="transparent"
              >
                <div className="flex h-full min-h-[400px] flex-col justify-between p-3">
                  <GlassSurface
                    borderRadius={6}
                    blur={7}
                    displace={6}
                    tint="var(--veil-chip)"
                    className="self-start"
                  >
                    <p className="px-2.5 py-1 text-[0.6875rem] font-medium tracking-[0.08em] text-canvas uppercase">
                      {compactDate(event.startsAt)}
                    </p>
                  </GlassSurface>

                  <GlassSurface
                    borderRadius={6}
                    blur={7}
                    displace={6}
                    tint="var(--veil-plate)"
                  >
                    <div className="p-5">
                      <p className="text-[0.625rem] font-medium tracking-[0.16em] text-canvas uppercase">
                        {event.category}
                      </p>
                      <h3 className="mt-2.5 text-[1.5rem] text-canvas">
                        <Link
                          href={`/events/${event.slug}`}
                          className="transition-colors duration-300 hover:text-brand-soft"
                        >
                          {event.title}
                        </Link>
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-canvas/82">
                        {event.excerpt}
                      </p>
                      <p className="mt-4 text-xs text-canvas/64">
                        {timeRange(event.startsAt, event.endsAt)} · {event.place}
                      </p>
                      <Link
                        href="/book"
                        className="mt-3 inline-block text-sm font-medium text-canvas underline decoration-[var(--color-brand-soft)]/60 underline-offset-4 transition-colors duration-300 hover:text-brand-soft"
                      >
                        Réserver sa place
                      </Link>
                    </div>
                  </GlassSurface>
                </div>
              </ReflectiveCard>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
