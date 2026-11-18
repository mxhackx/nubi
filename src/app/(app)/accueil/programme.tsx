"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { Cta } from "../components/nubi-ui";
import { fetchNews } from "@/lib/nubi/api";
import { Photo } from "@/components/photo";
import { PAGE, BANDE, EnTete, choisirLesRendezVous, RendezVous, Apparition } from "./commun";
import { TEMPS } from "./fronton";

export function UneSoiree() {
  return (
    <section aria-labelledby="soiree-titre" className={BANDE}>
      <div className={PAGE}>
        <div id="soiree-titre">
          <EnTete
            etiquette="Une soirée au NUBI"
            titre="Du couchant"
            accent="à la nuit."
            texte="Une seule adresse, trois moments. Venez pour l'un, restez pour les autres."
          />
        </div>

        <div className="grid gap-0 md:grid-cols-2">
          <Apparition className="relative hidden md:block md:min-h-full">
            <Photo
              src={NUBI_IMAGES.soireeMenuDrinksNeon}
              alt="Une invitée feuillette le menu drinks au bar du NUBI, sous le néon"
              className="absolute inset-0 h-full w-full object-cover"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </Apparition>
          <ol className="flex flex-col">
            {TEMPS.map((temps, rang) => (
              <li key={temps.heure} className="grid md:grid-cols-2">
                <Apparition
                  className={`relative aspect-[4/3] md:aspect-auto md:min-h-[380px] ${
                    rang % 2 === 1 ? "md:order-2" : "md:order-1"
                  }`}
                >
                  <Link href={temps.href} className="group absolute inset-0 block overflow-hidden bg-violet-nuit">
                    <Photo
                      src={temps.image}
                      alt={temps.titre}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                    />
                  </Link>
                </Apparition>
                <Apparition
                  delai={200}
                  className={`flex flex-col justify-center px-0 py-8 md:min-h-[380px] md:px-6 md:py-10 lg:px-8 ${
                    rang % 2 === 1 ? "md:order-1" : "md:order-2"
                  }`}
                >
                                    <h3 className="mt-3 font-revolve text-3xl uppercase leading-[1.05] text-ivoire">
                    {temps.titre}
                  </h3>
                  <p className="mt-4 max-w-md text-[17px] leading-relaxed text-ivoire/85">{temps.texte}</p>
                  <Link
                    href={temps.href}
                    className="mt-6 self-start border-b-2 border-or pb-1 text-[15px] uppercase tracking-[0.18em] text-ivoire transition-colors hover:text-or"
                  >
                    {temps.lien}
                  </Link>
                </Apparition>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function AuProgramme() {
  const [rdv, setRdv] = useState<RendezVous[] | null>(null);
  const [actif, setActif] = useState(0);

  useEffect(() => {
    let annule = false;
    fetchNews()
      .then((news) => {
        if (!annule) setRdv(choisirLesRendezVous(news, Date.now()));
      })
      .catch(() => {
        if (!annule) setRdv([]);
      });
    return () => {
      annule = true;
    };
  }, []);

  if (rdv !== null && rdv.length === 0) return null;

  const liste = rdv ?? [];

  return (
    <div id="programme" className="mt-14 w-full scroll-mt-24 text-left md:mt-16">
      <p className="mb-5 flex items-center gap-4 text-[13px] uppercase tracking-[0.3em] text-or">
        À la une
        <span aria-hidden="true" className="h-px flex-1 bg-black/10" />
      </p>

      {rdv === null ? (
        <div className="h-[460px] animate-pulse bg-black/[0.04] md:h-[640px]" style={{ borderRadius: 2 }} />
      ) : (
        <>
        <ul className="flex flex-col gap-4 md:hidden">
          {liste.map((e, rang) => (
            <li key={e.slug}>
              <Apparition delai={rang * 90}>
                <Link
                  href={`/events/${e.slug}`}
                  className="relative block h-[420px] overflow-hidden border-t-2 border-sable bg-violet-nuit text-white"
                >
                  {e.image ? (
                    <Photo
                      src={e.image}
                      alt={e.titre}
                      className="absolute inset-0 h-full w-full object-cover"
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                    />
                  ) : null}
                  <span aria-hidden="true" className="absolute inset-0 bg-violet-nuit opacity-30" />
                  <span className="absolute left-4 top-4 flex flex-col items-center bg-sable px-3 py-2 text-violet-nuit">
                    <span className="font-revolve text-3xl leading-none">{e.jour}</span>
                    <span className="mt-1 text-[13px] uppercase tracking-[0.2em]">{e.mois}</span>
                  </span>
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4">
                    <span className="min-w-0">
                      <span className="block text-[14px] uppercase tracking-[0.18em] [text-shadow:0_1px_10px_var(--color-violet-nuit)]">
                        {e.semaine} · {e.heure}
                        {e.lieu ? ` · ${e.lieu}` : ""}
                      </span>
                      <span className="mt-2 block font-revolve text-3xl uppercase leading-[1.05] [text-shadow:0_2px_16px_var(--color-violet-nuit)]">
                        {e.titre}
                      </span>
                    </span>
                    <span aria-hidden="true" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/70">
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </span>
                </Link>
              </Apparition>
            </li>
          ))}
        </ul>

        <ul className="hidden md:flex md:h-[640px] md:flex-row md:gap-3">
          {liste.map((e, rang) => {
            const ouvert = rang === actif;
            return (
              <li
                key={e.slug}
                onMouseEnter={() => setActif(rang)}
                onFocus={() => setActif(rang)}
                style={{ borderRadius: 2 }}
                className={`group/p relative min-w-0 overflow-hidden border-t-2 border-sable bg-violet-nuit text-white transition-[height,flex-grow] duration-500 ease-out md:h-auto md:basis-0 ${
                  ouvert ? "h-[460px] md:grow-[6]" : "h-20 md:grow-[1]"
                }`}
              >
                {e.image ? (
                  <Photo
                    src={e.image}
                    alt={e.titre}
                    className="absolute inset-0 h-full w-full object-cover"
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                  />
                ) : null}
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 bg-violet-nuit transition-opacity duration-500 ${
                    ouvert ? "opacity-30" : "opacity-45 group-hover/p:opacity-30"
                  }`}
                />

                {ouvert ? (
                  <>
                    <span className="absolute left-5 top-5 flex flex-col items-center bg-sable px-3.5 py-2.5 text-violet-nuit">
                      <span className="font-revolve text-4xl leading-none">{e.jour}</span>
                      <span className="mt-1 text-[14px] uppercase tracking-[0.2em]">{e.mois}</span>
                    </span>
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-5 p-5 md:p-7">
                      <div className="min-w-0">
                        <p className="text-[15px] uppercase tracking-[0.2em] text-white [text-shadow:0_1px_10px_var(--color-violet-nuit)]">
                          {e.semaine} · {e.heure}
                          {e.lieu ? ` · ${e.lieu}` : ""}
                        </p>
                        <h3 className="mt-2 font-revolve text-3xl uppercase leading-[1.05] [text-shadow:0_2px_16px_var(--color-violet-nuit)] md:text-5xl">
                          <Link href={`/events/${e.slug}`} className="after:absolute after:inset-0">
                            {e.titre}
                          </Link>
                        </h3>
                      </div>
                      <span
                        aria-hidden="true"
                        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/70 text-white transition-colors group-hover/p:bg-white group-hover/p:text-violet-nuit"
                      >
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActif(rang)}
                    aria-label={`Voir ${e.titre}`}
                    className="absolute inset-0 flex items-center gap-4 px-5 text-left md:flex-col md:items-center md:justify-between md:px-0 md:py-6"
                  >
                    <span className="flex items-baseline gap-2 text-sable md:flex-col md:items-center md:gap-1">
                      <span className="font-revolve text-4xl leading-none [text-shadow:0_1px_10px_var(--color-violet-nuit)]">{e.jour}</span>
                      <span className="text-[15px] uppercase tracking-[0.2em] [text-shadow:0_1px_10px_var(--color-violet-nuit)]">{e.mois}</span>
                    </span>
                    <span className="min-w-0 flex-1 truncate font-revolve uppercase md:flex-none md:rotate-180 md:truncate-none md:whitespace-nowrap md:text-2xl md:[writing-mode:vertical-rl] md:[text-shadow:0_1px_12px_#2a0b3f,0_0_4px_var(--color-violet-nuit)]">
                      {e.titre}
                    </span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        </>
      )}

      <div className="mx-auto mt-8 w-full max-w-sm">
        <Cta href="/events" variant="pleine" size="lg">
          Tous les événements
        </Cta>
      </div>
    </div>
  );
}
