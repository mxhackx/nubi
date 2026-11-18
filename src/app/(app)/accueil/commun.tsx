"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { surInscription } from "@/lib/nubi/inscriptions";
import { type ApiNews } from "@/lib/nubi/api";

const TIME_ZONE = "Africa/Porto-Novo";

export const PAGE = "mx-auto w-full max-w-[1400px] px-6 md:px-12";

export const BANDE = "py-20 md:py-28";

export const VERRE = "border border-black/10 bg-white";

/* En-tête commun à toutes les sections */

export function EnTete({
  etiquette,
  titre,
  accent,
  texte,
  lien,
}: {
  etiquette: string;
  titre: string;
  accent: string;
  texte?: string;
  lien?: { href: string; label: string };
}) {
  return (
    <header className="mb-12 grid gap-6 md:mb-16 md:grid-cols-12 md:items-end">
      <div className="md:col-span-7">
        <p className="text-[13px] uppercase tracking-[0.14em] text-or">{etiquette}</p>
        <h2 className="mt-4 text-balance font-revolve uppercase leading-[1] text-ivoire">
          {titre} <span className="block text-or">{accent}</span>
        </h2>
      </div>
      {texte || lien ? (
        <div className="md:col-span-5 md:justify-self-end">
          {texte ? <p className="max-w-md border-l-2 border-or pl-5 text-left text-[17px] leading-relaxed text-ivoire/85 md:text-lg">{texte}</p> : null}
          {lien ? (
            <Link
              href={lien.href}
              className="group mt-5 inline-flex items-center gap-2 text-[13px] uppercase tracking-[0.14em] text-ivoire transition-colors hover:text-or"
            >
              {lien.label}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}

/* ---------- 3. Au programme ---------- */

const jourFmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TIME_ZONE, day: "numeric" });

const moisFmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TIME_ZONE, month: "short" });

const semaineFmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TIME_ZONE, weekday: "long" });

const heureFmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hour12: false });

const debutDe = (n: ApiNews) => (n.eventStartAt ? new Date(n.eventStartAt).getTime() : null);

const finDe = (n: ApiNews) => (n.eventEndAt ? new Date(n.eventEndAt).getTime() : debutDe(n));

export function choisirLesRendezVous(news: ApiNews[], maintenant: number) {
  const dates = news.filter((n) => debutDe(n) !== null);
  const aVenir = dates
    .filter((n) => (finDe(n) ?? 0) >= maintenant)
    .sort((a, b) => (debutDe(a) ?? 0) - (debutDe(b) ?? 0));

  return aVenir.slice(0, 4).map((n) => {
    const date = new Date(n.eventStartAt as string);
    return {
      slug: n.slug,
      titre: n.title,
      texte: n.excerpt ?? "",
      image: n.image?.url ?? "",
      lieu: n.space?.name ?? "",
      jour: jourFmt.format(date),
      mois: moisFmt.format(date).replace(".", ""),
      semaine: semaineFmt.format(date),
      heure: heureFmt.format(date),
      passe: (finDe(n) ?? 0) < maintenant,
      inscription: surInscription(n),
    };
  });
}

export type RendezVous = ReturnType<typeof choisirLesRendezVous>[number];

export function Apparition({ children, delai = 0, className = "" }: { children: ReactNode; delai?: number; className?: string }) {
  const [vu, setVu] = useState(false);
  const [noeud, setNoeud] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!noeud) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calme || typeof IntersectionObserver === "undefined") {
      const trame = requestAnimationFrame(() => setVu(true));
      return () => cancelAnimationFrame(trame);
    }
    const obs = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting) {
          setVu(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    obs.observe(noeud);
    return () => obs.disconnect();
  }, [noeud]);
  return (
    <div
      ref={setNoeud}
      style={{ transitionDelay: vu ? `${delai}ms` : "0ms" }}
      className={`${className} transition-[opacity,transform] duration-700 ease-out ${
        vu ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      }`}
    >
      {children}
    </div>
  );
}
