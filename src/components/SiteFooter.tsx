import Link from "next/link";
import Logo from "./Logo";
import Reveal from "./Reveal";
import { CONTACT, HOURS, NAV, NUBI } from "@/lib/content";

export default function SiteFooter() {
  return (
    <footer id="contact" className="border-t border-[var(--color-line)]">
      <div className="shell py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_0.9fr]">
          <Reveal>
            <div>
              <Logo size="md" />
              <p className="mt-6 max-w-xs text-sm leading-relaxed text-ink-soft">{NUBI.pitch}</p>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div>
              <p className="eyebrow">Venir</p>
              <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed">
                <a href={CONTACT.maps} target="_blank" rel="noreferrer" className="navlink block w-fit">
                  {CONTACT.street}
                </a>
                <span className="block text-ink-soft">
                  {CONTACT.district}, {CONTACT.city}
                </span>
                <a href={`tel:${CONTACT.phoneDial}`} className="navlink mt-3 block w-fit">
                  {CONTACT.phoneDisplay}
                </a>
                <a href={`mailto:${CONTACT.email}`} className="navlink block w-fit">
                  {CONTACT.email}
                </a>
              </address>
            </div>
          </Reveal>

          <Reveal delay={140}>
            <div>
              <p className="eyebrow">Horaires</p>
              <dl className="mt-4 space-y-2 text-sm">
                {HOURS.map((slot) => (
                  <div key={slot.days} className="flex justify-between gap-6">
                    <dt className="text-ink-soft">{slot.days}</dt>
                    <dd className={slot.time === "Fermé" ? "text-ink-soft" : ""}>{slot.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>

          <Reveal delay={200}>
            <div>
              <p className="eyebrow">Suivre</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <a href={CONTACT.instagram} target="_blank" rel="noreferrer" className="navlink">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" className="navlink">
                    WhatsApp
                  </a>
                </li>
                <li>
                  <Link href="/reserver" className="navlink">
                    Réserver une table
                  </Link>
                </li>
                <li>
                  <Link href="/privatisation" className="navlink">
                    Privatisation
                  </Link>
                </li>
              </ul>
              <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-soft">
                {NAV.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="navlink">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-line)] pt-6 text-xs text-ink-soft">
          <p>© {new Date().getFullYear()} {NUBI.legal}</p>
          <p>Fermé le lundi. L’accès est libre, les tables se réservent.</p>
        </div>
      </div>
    </footer>
  );
}
