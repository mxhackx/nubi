import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import { COUNTS, cheminFiche, familleFiche, findItem, type CarteItem } from "@/lib/carte";

/* =========================================================
   LA TABLE

   Il manquait ce que l'on mange. La page d'accueil disait les rendez-vous
   (Events), le lieu (Place), les images (Gallery) ; la carte n'était
   appelée que par le bouton du hero, et rien ne la montrait.

   Quatre plats, un par famille de service, choisis par leur slug dans
   `src/lib/carte.ts` — le poisson braisé est la signature de la maison, le
   poulet grillé sa grillade, les neems son à-partager, les calamars ses
   fruits de mer. Ils ne sont donc pas « les quatre premiers » : s'ils
   changent un jour, ce sera une ligne de slugs, pas un tri.

   Le carreau se distingue de celui du lieu par l'endroit où il écrit : ici
   le texte est sous la photo, sur le blanc, comme sur /carte — un plat se
   lit après l'avoir vu, et une légende posée sur une assiette assourdirait
   la photo. Chaque carreau mène à sa fiche, et la ligne du bas mène à la
   carte entière. Le filet reste porté par la cellule, la grille par la
   section : aucune rangée incomplète ne laisse de trou gris.
========================================================= */

const AU_MILIEU_DE_LA_TABLE = [
  "la-table/poisson-braise",
  "la-table/neems-poulets",
  "la-table/poulet-grille-sauces",
  "la-table/calamars-ail-persil",
] as const;

const PLATS = AU_MILIEU_DE_LA_TABLE.map(findItem).filter(
  (fiche): fiche is CarteItem => fiche !== undefined,
);

export default function LaTable() {
  return (
    <section id="table" className="border-t border-[var(--color-line)]">
      <div className="shell py-20 sm:py-24">
        {/* Le rang de tête se pile et se centre en portrait ; le titre à
            gauche et sa note à droite reviennent avec la place, à md. */}
        <div className="flex flex-col items-center gap-y-6 text-center md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4 md:text-left">
          <div>
            <Reveal>
              <p className="eyebrow">La table</p>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="face-display mt-5 text-[clamp(2.1rem,4.8vw,3.2rem)]">
                Ça se commande au milieu.
              </h2>
            </Reveal>
          </div>
          <Reveal delay={140}>
            <p className="max-w-xs text-sm leading-relaxed text-ink-soft">
              Braisé au feu de bois, grillades, fruits de mer et pizzas : {COUNTS.table} plats à
              partager, {COUNTS.cocktails} cocktails pour les accompagner.
            </p>
          </Reveal>
        </div>

        <ul className="mt-12 grid border-l border-t border-[var(--color-line)] sm:grid-cols-2 lg:grid-cols-4">
          {PLATS.map((plat, index) => (
            <Reveal
              as="li"
              key={plat.slug}
              delay={index * 90}
              className="border-b border-r border-[var(--color-line)] bg-canvas"
            >
              <Link href={cheminFiche(plat.slug)} className="group block h-full">
                <span className="argent relative block aspect-[4/3] overflow-hidden">
                  <Image
                    src={plat.image}
                    alt={plat.alt}
                    fill
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                    className="object-cover saturate-[0.82] transition-all duration-1000 ease-[var(--ease-nubi)] group-hover:scale-[1.05] group-hover:saturate-100"
                  />
                </span>

                {/* Deux lignes réservées sous chaque nom : sans ça, la
                    description la plus courte ferait monter ou descendre le
                    texte d'un carreau à l'autre. */}
                <span className="block p-5">
                  <span className="eyebrow block text-[0.625rem]">{familleFiche(plat.slug)}</span>
                  <span className="mt-2.5 block text-[1.0625rem] font-medium leading-snug text-ink transition-colors duration-500 ease-[var(--ease-nubi)] group-hover:text-brand">
                    {plat.name}
                  </span>
                  <span className="mt-1.5 block min-h-[2.6rem] text-sm leading-relaxed text-ink-soft">
                    {plat.description}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>

        <Reveal delay={120}>
          <p className="mt-10 text-sm text-ink-soft">
            <Link href="/carte" className="navlink font-medium text-ink">
              Voir la carte complète
            </Link>{" "}
            — les {COUNTS.table} plats et les {COUNTS.cocktails} cocktails, fiche par fiche.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
