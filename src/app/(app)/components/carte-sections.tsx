
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "@/components/photo";
import { formatPrixDuMenu, type GroupeDuMenu, type PlatDuMenu } from "@/lib/nubi/menu-archive";
import { LigneMenuTexte } from "./menu-ligne";
import { Cta } from "./nubi-ui";

/* Types */

export type Rubrique = {
  id: string;
  famille: "food" | "drinks";
  titre: string;
  sous?: string;
  note?: string;
  items: PlatDuMenu[];
  photo?: string;
  alt?: string;
};

export type SectionDeCarte = GroupeDuMenu & {
  id: string;
  famille: "food" | "drinks";
  photo: string;
  alt: string;
};

const PAR_SECTION = 4;

const titreAffiche = (titre: string) => titre.replace(/\s·\s(Terre|Mer)$/, "");

/* Bande : titre + liste numérotée, avec ou sans photo */

export function BandeCarte({
  rubrique,
  rang,
  limite,
}: {
  rubrique: Rubrique;
  rang: number;
  limite?: number;
}) {
  const titre = titreAffiche(rubrique.titre);
  const plats = limite ? rubrique.items.slice(0, limite) : rubrique.items;
  const inverse = rang % 2 === 1;
  const avecPhoto = Boolean(rubrique.photo);

  const entete = (
    <>
      <span className="text-[12px] tabular-nums tracking-[0.14em] text-encre/70">
        {String(rang + 1).padStart(2, "0")} · {rubrique.famille === "food" ? "FOOD" : "DRINKS"}
      </span>
      <h2
        className="mt-3 font-revolve text-[clamp(2.2rem,4.5vw,3.6rem)] uppercase leading-[0.95] text-brun-clair"
      >
        {titre}
      </h2>
      {rubrique.sous ? <p className="mt-3 text-[13px] italic text-encre/70">{rubrique.sous}</p> : null}
      {rubrique.note ? (
        <p className="mt-4 max-w-xs text-[12.5px] italic leading-relaxed text-encre/70">{rubrique.note}</p>
      ) : null}
    </>
  );

  const liste = (
    <>
      <ol className="divide-y divide-encre/10 border-y border-encre/15">
        {plats.map((plat, i) => (
          <li key={`${plat.nom}-${i}`} className="grid grid-cols-[2rem_1fr] gap-x-3 py-5">
            <span className="pt-1 text-[12px] tabular-nums tracking-[0.14em] text-encre/70">
              {String(i + 1).padStart(2, "0")}
            </span>
            <ul>
              <LigneMenuTexte plat={plat} />
            </ul>
          </li>
        ))}
      </ol>

      {limite && rubrique.items.length > limite ? (
        <p className="mt-4 text-[12px] uppercase tracking-[0.14em] text-encre/70">
          {limite} sur {rubrique.items.length} {titre.toLowerCase()}
        </p>
      ) : null}
    </>
  );

  return (
    <section
      id={rubrique.id}
      aria-label={titre}
      className="grid scroll-mt-20 items-start gap-10 border-b border-encre/10 py-16 last:border-b-0 md:py-24 lg:grid-cols-12 lg:gap-16"
    >
      {avecPhoto ? (
        <>
          <div className={`lg:col-span-6 lg:sticky lg:top-28 ${inverse ? "lg:order-last" : ""}`}>
            <div className="relative aspect-[4/3] overflow-hidden bg-noir-profond lg:aspect-[4/5]">
              <Photo
                src={rubrique.photo as string}
                alt={rubrique.alt ?? titre}
                className="absolute inset-0 h-full w-full object-cover"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            {entete}
            <div className="mt-8">{liste}</div>
          </div>
        </>
      ) : (
        <>
          <header className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">{entete}</div>
          </header>

          <div className="lg:col-span-8">{liste}</div>
        </>
      )}
    </section>
  );
}

/* Bouton de bas de page */

export function PorteDeCarte({ href, label }: { href: string; label: string }) {
  return (
    <div className="flex justify-center pt-4">
      <Link
        href={href}
        className="group inline-flex items-center justify-center gap-3 bg-brun px-8 py-4 text-[12px] font-medium uppercase tracking-[0.14em] text-white transition-colors duration-300 hover:bg-brun-clair"
      >
        {label}
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

/* La carte : une bannière photo par section, les plats en deux colonnes */

export function CarteSections({ sections }: { sections: SectionDeCarte[] }) {
  return (
    <div className="bg-white text-encre">
      <div className="mx-auto w-full max-w-[1400px] px-5 py-20 md:px-12 md:py-28">
        {sections.map((section, rang) => {
          const titre = titreAffiche(section.titre);
          const plats = section.items.slice(0, PAR_SECTION);

          return (
            <section
              key={section.id}
              id={section.id}
              aria-label={titre}
              className="border-t border-encre/15 py-14 first:border-t-0 first:pt-0 md:py-20"
            >
              <div className="flex items-end justify-between gap-6">
                <div>
                  <p className="text-[12px] uppercase tracking-[0.14em] text-brun-clair">
                    {section.famille === "food" ? "Food" : "Drinks"}
                  </p>
                  <h2 className="mt-3 font-revolve uppercase leading-[1] text-encre">{titre}</h2>
                  {section.sous ? <p className="mt-3 text-[14px] italic text-encre/70">{section.sous}</p> : null}
                </div>
                <span
                  aria-hidden="true"
                  className="font-revolve text-7xl leading-none text-transparent [-webkit-text-stroke:1px_var(--color-brun-clair)] md:text-9xl"
                >
                  {String(rang + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="relative mt-8 aspect-[16/9] overflow-hidden md:mt-10 md:aspect-[21/9]">
                <Photo
                  src={section.photo}
                  alt={section.alt}
                  className="h-full w-full object-cover"
                  fill
                  sizes="(min-width: 1400px) 1300px, 100vw"
                />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-noir/25 to-transparent" />
              </div>

              <ul className="mt-8 grid gap-x-16 md:mt-10 md:grid-cols-2">
                {plats.map((plat, i) => {
                  const prix = formatPrixDuMenu(plat);

                  return (
                    <li key={`${plat.nom}-${i}`} className="border-b border-encre/15 py-5">
                      <div className="flex items-baseline gap-3">
                        <span className="font-revolve text-xl uppercase leading-tight text-encre">{plat.nom}</span>
                        {prix ? (
                          <>
                            <span aria-hidden="true" className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-encre/30" />
                            <span className="shrink-0 text-[15px] tabular-nums text-brun-clair">{prix} FCFA</span>
                          </>
                        ) : null}
                      </div>
                      {plat.desc ? <p className="mt-1 max-w-[46ch] text-[14px] italic text-encre/70">{plat.desc}</p> : null}
                      {plat.note ? (
                        <p className="mt-1.5 text-[12px] uppercase tracking-[0.14em] text-brun-clair">{plat.note}</p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>

              {section.items.length > PAR_SECTION ? (
                <p className="mt-5 text-[12px] uppercase tracking-[0.14em] text-encre/70">
                  {PAR_SECTION} sur {section.items.length} {titre.toLowerCase()}
                </p>
              ) : null}
            </section>
          );
        })}

        <div className="flex flex-col items-center justify-center gap-4 pt-6 sm:flex-row">
          <Cta href="/menu" variant="pleine" size="lg" className="whitespace-nowrap">
            Voir tout le menu
          </Cta>
          <Cta href="/book" variant="outline" size="lg" className="whitespace-nowrap">
            Réserver une table
          </Cta>
        </div>
      </div>
    </div>
  );
}
