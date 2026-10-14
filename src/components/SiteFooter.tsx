import Link from "next/link";
import { ArrowRight, AtSign, MapPin } from "lucide-react";
import Logo from "./Logo";
import Reveal from "./Reveal";
import { CONTACT, HOURS, NUBI, ROUTES, SPACES } from "@/lib/content";

/* =========================================================
   PIED DE PAGE — nubi, posé sur du blanc

   Quatre colonnes, dans l'ordre de nubi : la maison, ses univers,
   ses horaires, sa adresse. Puis la bande de réservation, seule
   entorse sombre du site — la même place que le « bg-neutral-950 »
   de booking-app dans ses pages intérieures : un seul moment fort
   par page, et c'est celui-ci.
========================================================= */

const EXPERIENCE = [
  ...SPACES.map((space) => ({ name: space.name, href: space.route })),
  { name: "La carte", href: "/carte" },
  { name: "Galerie", href: "/galerie" },
  { name: "À la une", href: "/blog" },
];

export default function SiteFooter() {
  return (
    <footer id="contact">
      {/* -------------------------------------------------
          BANDE DE RÉSERVATION
      ------------------------------------------------- */}
      <section className="bg-encre text-canvas">
        <div className="shell flex flex-col gap-10 py-16 md:flex-row md:items-end md:justify-between md:py-20">
          <Reveal>
            <div>
              <p className="text-[0.625rem] uppercase tracking-[0.3em] text-argent">
                Votre prochaine expérience
              </p>
              <h2 className="mt-5 face-display text-[clamp(2.2rem,5.4vw,3.4rem)] leading-[1.02]">
                Une table.
                <br />
                <span className="text-argent">Une soirée.</span>
                <br />
                Un souvenir.
              </h2>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <Link
              href="/book"
              className="group inline-flex items-center gap-4 rounded-[var(--radius-control)] bg-canvas px-7 py-4 text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-ink transition-transform duration-300 hover:-translate-y-0.5"
            >
              Réserver une table
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------
          COLONNES
      ------------------------------------------------- */}
      <div className="border-t border-[var(--color-line)] bg-surface">
        <div className="shell py-16">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <Reveal>
              <div>
                <Logo size="md" />
                <p className="mt-6 max-w-xs text-sm leading-relaxed text-ink-soft">
                  <span className="marque text-ink">{NUBI.name}</span> est un lieu
                  où la gastronomie, la convivialité et la nuit se rencontrent, à
                  Togbin, sur la Route des Pêches.
                </p>
                <p className="mt-6 flex items-center gap-2 text-[0.6875rem] uppercase tracking-[0.16em] text-ink-soft">
                  <MapPin className="h-4 w-4" />
                  {CONTACT.district} · {CONTACT.street}
                </p>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div>
                <p className="eyebrow">L’expérience</p>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {EXPERIENCE.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="navlink">
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={140}>
              <div>
                <p className="eyebrow">Informations</p>
                <dl className="mt-5 space-y-3 text-sm">
                  {HOURS.map((slot) => (
                    <div key={slot.days}>
                      <dt className="text-ink">{slot.days}</dt>
                      <dd className={slot.time === "Fermé" ? "text-ink-soft" : "text-ink-soft"}>
                        {slot.time}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>

            <Reveal delay={200}>
              <div>
                <p className="eyebrow">Nous trouver</p>
                <address className="mt-5 space-y-3 text-sm not-italic leading-relaxed">
                  <a href={`tel:${CONTACT.phoneDial}`} className="navlink block w-fit">
                    {CONTACT.phoneDisplay}
                  </a>
                  <a
                    href={CONTACT.maps}
                    target="_blank"
                    rel="noreferrer"
                    className="navlink flex items-start gap-2"
                  >
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {CONTACT.street}
                      <br />
                      {CONTACT.district}, {CONTACT.city}
                    </span>
                  </a>
                  <Link href="/contact" className="navlink block w-fit">
                    Écrire à la maison
                  </Link>
                  <a
                    href={CONTACT.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="navlink flex items-center gap-2 w-fit"
                  >
                    <AtSign className="h-4 w-4" />
                    Instagram
                  </a>
                </address>

                <p className="eyebrow mt-8">Le site</p>
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs">
                  {ROUTES.map((route) => (
                    <li key={route.href}>
                      <Link href={route.href} className="navlink">
                        {route.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-line)] pt-6 text-[0.6875rem] uppercase tracking-[0.14em] text-ink-soft">
            <p>
              © {new Date().getFullYear()}{" "}
              <span className="marque text-ink">{NUBI.name}</span> Bar &amp; Restaurant ·{" "}
              {NUBI.legal}
            </p>
            <p>L’accès est libre, les tables se réservent.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
