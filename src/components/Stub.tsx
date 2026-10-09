import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SpecularButton from "@/components/ui/SpecularButton";
import { CONTACT } from "@/lib/content";

/* Page d’attente : la route existe, le contenu arrive.
   Elle donne malgré tout de quoi joindre le lieu. */

export default function Stub({
  title,
  eyebrow,
  lede,
  points,
}: {
  title: string;
  eyebrow: string;
  lede: string;
  points: string[];
}) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex min-h-[72vh] w-full max-w-3xl flex-col justify-center px-5 pt-32 pb-24 sm:px-8">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-6 text-[clamp(2.4rem,6vw,3.6rem)]">{title}</h1>
        <p className="mt-6 max-w-xl leading-relaxed text-ink-soft">{lede}</p>

        <ul className="mt-9 space-y-3 border-t border-[var(--color-line)] pt-7 text-sm">
          {points.map((point) => (
            <li key={point} className="flex gap-3">
              <span className="mt-[0.55em] block h-1 w-1 shrink-0 rounded-full bg-brand" />
              {point}
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <SpecularButton href={`tel:${CONTACT.phoneDial}`} size="md">
            {CONTACT.phoneDisplay}
          </SpecularButton>
          <SpecularButton href="/" size="md" tone="line">
            Retour à l’accueil
          </SpecularButton>
        </div>

        <p className="mt-8 text-xs text-ink-soft">
          Ou écrire à{" "}
          <Link href={`mailto:${CONTACT.email}`} className="navlink">
            {CONTACT.email}
          </Link>
          .
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
