
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "@/components/photo";
import type { GroupeDuMenu, PlatDuMenu } from "@/lib/nubi/menu-archive";
import { LigneMenuTexte } from "./menu-ligne";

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

export const titreAffiche = (titre: string) => titre.replace(/\s·\s(Terre|Mer)$/, "");

/* Onglets collés en haut */

export function CarteNav({
  onglets,
  lien,
}: {
  onglets: { id: string; titre: string }[];
  lien?: { href: string; label: string };
}) {
  return (
    <nav
      aria-label="Sections de la carte"
      className="sticky top-0 z-30 border-b border-encre/10 bg-white/90 backdrop-blur-md"
    >
      <div className="mx-auto flex w-full max-w-[1400px] items-center gap-2 overflow-x-auto px-6 py-3 md:px-12">
        {onglets.map((onglet) => (
          <a
            key={onglet.id}
            href={`#${onglet.id}`}
            className="shrink-0 rounded-full border border-brun-clair/45 px-5 py-2 text-[12px] font-medium uppercase tracking-[0.14em] text-brun transition-colors duration-300 hover:border-brun hover:bg-brun hover:text-white"
          >
            {onglet.titre}
          </a>
        ))}
        {lien ? (
          <Link
            href={lien.href}
            className="ml-auto hidden shrink-0 items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-brun hover:text-brun-clair sm:inline-flex"
          >
            {lien.label}
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : null}
      </div>
    </nav>
  );
}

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
      <span className="text-[11px] tabular-nums tracking-[0.25em] text-encre/40">
        {String(rang + 1).padStart(2, "0")} · {rubrique.famille === "food" ? "FOOD" : "DRINKS"}
      </span>
      <h2
        className="mt-3 font-revolve text-[clamp(2.2rem,4.5vw,3.6rem)] uppercase leading-[0.95] text-brun-clair"
      >
        {titre}
      </h2>
      {rubrique.sous ? <p className="mt-3 text-[13px] italic text-encre/55">{rubrique.sous}</p> : null}
      {rubrique.note ? (
        <p className="mt-4 max-w-xs text-[12.5px] italic leading-relaxed text-encre/55">{rubrique.note}</p>
      ) : null}
    </>
  );

  const liste = (
    <>
      <ol className="divide-y divide-encre/10 border-y border-encre/15">
        {plats.map((plat, i) => (
          <li key={`${plat.nom}-${i}`} className="grid grid-cols-[2rem_1fr] gap-x-3 py-5">
            <span className="pt-1 text-[11px] tabular-nums tracking-[0.2em] text-encre/40">
              {String(i + 1).padStart(2, "0")}
            </span>
            <ul>
              <LigneMenuTexte plat={plat} />
            </ul>
          </li>
        ))}
      </ol>

      {limite && rubrique.items.length > limite ? (
        <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-encre/45">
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
        className="group inline-flex items-center justify-center gap-3 bg-brun px-8 py-4 text-[12px] font-medium uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-brun-clair"
      >
        {label}
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      </Link>
    </div>
  );
}

/* La carte : une sélection par section, avec photo */

export function CarteSections({ sections }: { sections: SectionDeCarte[] }) {
  const rubriques: Rubrique[] = sections.map((section) => ({ ...section }));

  return (
    <>
      <CarteNav
        onglets={rubriques.map((r) => ({ id: r.id, titre: titreAffiche(r.titre) }))}
        lien={{ href: "/menu", label: "Tout le menu" }}
      />

      <div className="mx-auto w-full max-w-[1400px] px-6 pb-20 md:px-12 md:pb-28">
        {rubriques.map((rubrique, rang) => (
          <BandeCarte key={rubrique.id} rubrique={rubrique} rang={rang} limite={PAR_SECTION} />
        ))}

        <PorteDeCarte href="/menu" label="Voir tout le menu" />
      </div>
    </>
  );
}
