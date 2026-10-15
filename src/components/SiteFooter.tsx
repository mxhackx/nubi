import Link from "next/link";
import Logo from "./Logo";
import { CONTACT, HOURS, NUBI, SPACES, type Sol } from "@/lib/content";

const LE_SITE = [
  { name: "La carte", href: "/carte" },
  { name: "Privatisation", href: "/privatisation" },
];

const EN_Dessous = [
  { name: "À la une", href: "/blog" },
  { name: "À propos", href: "/about" },
  { name: "Contact", href: "/contact" },
];

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
    >
      {diagonal ? (
        <path
          d="M4.5 11.5 11.5 4.5M5 4.5h6.5V11"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M2.5 8h10m-4-4 4 4-4 4"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-[18px] w-[18px]"
    >
      <rect
        x="3.25"
        y="3.25"
        width="17.5"
        height="17.5"
        rx="5.2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle
        cx="12"
        cy="12"
        r="4"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="17.7" cy="6.6" r="1" fill="currentColor" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="h-[18px] w-[18px]"
    >
      <path
        d="M20.1 11.7a8.1 8.1 0 0 1-11.9 7.1L4 20l1.3-4a8.1 8.1 0 1 1 14.8-4.3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 8.1c.2-.4.4-.4.7-.4h.4c.2 0 .3.1.4.4l.7 1.7c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.3 0 .6.6 1 1.4 1.8 2.5 2.3.2.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.7-.5 1.3-1.1 1.6-.6.3-1.4.4-2.2.1-1-.3-2.3-.9-3.5-2.1-1.1-1.1-1.8-2.5-2-3.4-.2-.8.1-1.5.8-2.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function SiteFooter({
  fond = "jour",
}: {
  fond?: Sol;
}) {
  const nuit = fond === "nuit";
  const rubrique = nuit ? "eyebrow-nuit" : "eyebrow";

  const lien =
    "group inline-flex w-fit items-center gap-2 text-sm text-[var(--barre-texte-eteint)] transition-colors duration-200 hover:text-[var(--barre-texte)]";

  return (
    <footer
      id="contact"
      className={`barre ${nuit ? "barre-nuit" : ""} border-t border-[var(--barre-filet)] bg-[var(--barre-pied)]`}
    >
      <div className="px-[clamp(1.25rem,4vw,2.75rem)] pt-12 sm:pt-14 lg:pt-16">
        {/* Identité et adresse */}
        <div className="flex flex-col gap-6 border-b border-[var(--barre-filet)] pb-8 sm:flex-row sm:items-center sm:justify-between sm:gap-10 sm:pb-9">
          <div className="shrink-0">
            <Logo size="md" ton={fond} />
          </div>

          <a
            href={CONTACT.maps}
            target="_blank"
            rel="noreferrer"
            className="group flex w-fit items-center gap-3 text-sm text-[var(--barre-texte-eteint)] transition-colors hover:text-[var(--barre-texte)]"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="h-[18px] w-[18px] shrink-0"
            >
              <path
                d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              <circle
                cx="12"
                cy="10"
                r="2.3"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </svg>

            <span>{CONTACT.addressLine}</span>

            <ArrowIcon diagonal />
          </a>
        </div>

        {/* Trois colonnes */}
        <div className="grid gap-9 py-10 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-16 lg:py-12">
          {/* Contact */}
          <section>
            <p className={rubrique}>Contact</p>

            <ul className="mt-5 space-y-3">
              <li>
                <a
                  href={`tel:${CONTACT.phoneDial}`}
                  className="w-fit text-sm text-[var(--barre-texte-eteint)] transition-colors hover:text-[var(--barre-texte)]"
                >
                  {CONTACT.phoneDisplay}
                </a>
              </li>

              <li>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="break-all text-sm text-[var(--barre-texte-eteint)] transition-colors hover:text-[var(--barre-texte)]"
                >
                  {CONTACT.email}
                </a>
              </li>
            </ul>

            <div className="mt-6 flex items-center gap-4">
              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="Nubi sur Instagram"
                title="Instagram"
                className="flex h-9 w-9 items-center justify-center border border-[var(--barre-filet)] text-[var(--barre-texte-eteint)] transition-colors hover:border-[var(--barre-texte)] hover:text-[var(--barre-texte)]"
              >
                <InstagramIcon />
              </a>

              <a
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noreferrer"
                aria-label="Contacter Nubi sur WhatsApp"
                title="WhatsApp"
                className="flex h-9 w-9 items-center justify-center border border-[var(--barre-filet)] text-[var(--barre-texte-eteint)] transition-colors hover:border-[var(--barre-texte)] hover:text-[var(--barre-texte)]"
              >
                <WhatsAppIcon />
              </a>
            </div>
          </section>

          {/* Navigation */}
          <section className="border-t border-[var(--barre-filet)] pt-7 sm:border-t-0 sm:pt-0">
            <p className={rubrique}>Découvrir</p>

            <ul className="mt-5 space-y-3">
              {SPACES.map((space) => (
                <li key={space.slug}>
                  <Link href={space.route} className={lien}>
                    {space.name}
                  </Link>
                </li>
              ))}

              {LE_SITE.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={lien}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Horaires et réservation */}
          <section className="border-t border-[var(--barre-filet)] pt-7 sm:col-span-2 lg:col-span-1 lg:border-t-0 lg:pt-0">
            <p className={rubrique}>Horaires</p>

            <dl className="mt-5 border-t border-[var(--barre-filet)]">
              {HOURS.map((row) => (
                <div
                  key={row.days}
                  className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-[var(--barre-filet)] py-3"
                >
                  <dt className="text-sm text-[var(--barre-texte-eteint)]">
                    {row.days}
                  </dt>

                  <dd
                    className={`text-right text-sm tabular-nums ${
                      row.time === "Fermé"
                        ? "text-[var(--barre-texte-eteint)]"
                        : "text-[var(--barre-texte)]"
                    }`}
                  >
                    {row.time}
                  </dd>
                </div>
              ))}
            </dl>

            <Link
              href="/book"
              className={`plaque plaque-pleine ${
                nuit ? "plaque-nuit" : ""
              } group mt-6 inline-flex min-h-12 w-full items-center justify-between gap-5 px-5 py-3 text-[0.6875rem] font-medium uppercase tracking-[0.15em] sm:w-auto sm:min-w-60`}
            >
              <span>Réserver une table</span>
              <ArrowIcon />
            </Link>
          </section>
        </div>

        {/* Mentions et navigation secondaire */}
        <div className="flex flex-col gap-4 border-t border-[var(--barre-filet)] py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p className="text-[10px] leading-5 tracking-wide text-[var(--barre-texte-eteint)]">
            © {new Date().getFullYear()}{" "}
            <span className="marque text-[var(--barre-texte)]">
              {NUBI.name}
            </span>
            {" · "}
            {NUBI.legal}
          </p>

          <nav aria-label="Navigation secondaire">
            <ul className="flex flex-wrap gap-x-5 gap-y-3">
              {EN_Dessous.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[10px] tracking-wide text-[var(--barre-texte-eteint)] transition-colors hover:text-[var(--barre-texte)]"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
