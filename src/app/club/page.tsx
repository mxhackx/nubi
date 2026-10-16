import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Play,
} from "lucide-react";
import Reveal from "@/components/Reveal";
import ReserveBand from "@/components/ReserveBand";
import Bouton from "@/components/ui/Bouton";
import Subpage from "@/components/Subpage";
import { CONTACT } from "@/lib/content";
import { CARTE, findItem, type CarteItem } from "@/lib/carte";
import { UNIVERS } from "@/lib/univers";

/* =========================================================
   LA NUIT — la page « boîte de nuit » de nubi, dans les tokens du site

   L'ordre des sections est celui du site en ligne, temps pour temps :
   le hero plein cadre et ses trois mots superposés, « NOT JUST A NIGHT. »
   et ses trois pastilles, la carte (01), la bande « FEEL THE NIGHT. » et
   son disque, la mosaïque de six photos (02), la bande de réservation (03),
   « SEE YOU THERE. », puis le bandeau de fin. Le bandeau qui court de
   nubi n'a pas été repris : sur cette page il coupait le hero du reste.

   Deux choses changent seulement :
     · les couleurs sont celles de la maison — l'encre de `--color-encre`
       pour le fond, `--color-lueur` pour le violet de nuit, l'argent et
       le crème pour les filets. Les hex de nubi ne sont pas repris.
     · les données sont locales : `carte.ts` et `galerie.ts`, aucune
       requête d'API, aucun état d'attente. La carte est écrite par
       identité (`cocktails/dragon-kiss`), jamais par position.

   Le mot de nubi « EVERY NIGHT » devient « Chaque nuit » : la page se
   lit en français comme le reste du site, les grands titres restent en
   anglais parce que c'est l'écriture de la marque sur cette page.
========================================================= */

export const metadata: Metadata = {
  title: UNIVERS["bar-et-nuit"].meta.title,
  description: UNIVERS["bar-et-nuit"].meta.description,
};

const NUIT = UNIVERS["bar-et-nuit"];

/* La lede du comptoir, sans chiffre : la section montre six verres sur
   un écran, quatre sur téléphone — le compte dépendrait de la largeur. */
const LEDE_CARTE =
  "Des verres préparés à la commande au comptoir, de la première glace jusqu’à la dernière.";

/* Le surtitre de la section « nous trouver », court comme sur nubi. */
const SURTITRE_LIEU = "Trouver NUBI";

/* Les six verres du comptoir, dans l'ordre du service. Les clés sont celles
   de `carte.ts` : si une fiche est renommée, elle saute ici plutôt que de
   déplacer une autre. */
const SIGNATURES = [
  "cocktails/dragon-kiss",
  "cocktails/nubi-vibes",
  "cocktails/tentation",
  "cocktails/passion-royale",
  "cocktails/strawberry-sunset",
  "cocktails/pornstar-martini",
] as const;

const VERRES = SIGNATURES.map((cle) => findItem(cle)).filter(
  (item): item is CarteItem => Boolean(item)
);

/* La famille de service ne vit que dans la section : on la retrouve par la
   même clé, sous la carte, comme le libellé de catégorie de nubi. */
const FAMILLE = new Map<string, string>();
for (const section of CARTE) {
  for (const famille of section.families) {
    for (const item of famille.items) {
      FAMILLE.set(`${section.slug}/${item.slug}`, famille.label);
    }
  }
}

/* Les trois pastilles, dans l'ordre : le violet de nuit, l'argent, le crème.
   Ce sont les trois couleurs du site, pas les trois de nubi. */
const PASTILLES = [
  "var(--color-lueur)",
  "var(--color-argent)",
  "color-mix(in srgb, var(--color-canvas) 88%, var(--color-nacre))",
];

const PILLS = [
  { number: "01", label: "FOOD" },
  { number: "02", label: "MUSIC" },
  { number: "03", label: "PEOPLE" },
];

/* Six photos de la nuit, écrites par identité. La source est la série
   « le comptoir » et « les soirées » de `galerie.ts`. */
const MORCEAUX: { src: string; alt: string }[] = [
  { src: "/images/soiree-bar-neon-2.webp", alt: "Soirée au bar, premier set" },
  { src: "/images/salle-neon-escaliers.webp", alt: "Escaliers et néons de la salle de nuit" },
  { src: "/images/soiree-robe-noire-bar.webp", alt: "Le bar en tenue de soirée" },
  { src: "/images/bar-neon-comptoir.webp", alt: "Le comptoir sous les néons" },
  { src: "/images/soiree-bar-neon-3.webp", alt: "La piste en fin de soirée" },
  { src: "/images/salle-lumiere-bleue.webp", alt: "La salle sous lumière bleue" },
];

/* La mosaïque de nubi : six photos, douze colonnes, huit rangées, chaque
   cellule dit où elle va et combien de rangées elle tient. Les colonnes ne
   se coupent pas au même rang (4ᵉ à gauche, 3ᵉ au milieu, 5ᵉ à droite) —
   c'est ce décalage qui garde la cascade sans jamais ouvrir de vide.
   Les classes de base ne servent qu'au mobile, où la mosaïque se dépile
   en deux colonnes. */
const CASES = [
  "col-span-2 aspect-[0.8] md:col-span-5 md:col-start-1 md:row-span-4 md:row-start-1 md:aspect-auto",
  "col-span-1 mt-10 aspect-square md:col-span-3 md:col-start-6 md:row-span-3 md:row-start-1 md:mt-0 md:aspect-auto",
  "col-span-1 aspect-[0.8] md:col-span-4 md:col-start-9 md:row-span-5 md:row-start-1 md:aspect-auto",
  "col-span-2 mt-4 aspect-[1.5] md:col-span-3 md:col-start-6 md:row-span-5 md:row-start-4 md:mt-0 md:aspect-auto",
  "col-span-1 aspect-[0.8] md:col-span-5 md:col-start-1 md:row-span-4 md:row-start-5 md:aspect-auto",
  "col-span-1 aspect-[0.8] md:col-span-4 md:col-start-9 md:row-span-3 md:row-start-6 md:aspect-auto",
];

/* La hauteur du bandeau, donc la hauteur d'une rangée : les six cellules se
   recouvrent exactement, colonne par colonne. */
const CADRE =
  "grid grid-cols-2 gap-3 md:h-[clamp(600px,72vw,1020px)] md:grid-cols-12 md:grid-rows-[repeat(8,minmax(0,1fr))] md:gap-5";

/* Le mot superposé de nubi : deux fantômes contourés derrière la lettre
   pleine, l'un dans la couleur de la nuit, l'autre en crème éteint. Sur
   l'encre, la lettre pleine reste crème ; seul le contour porte la couleur.

   Le visage est celui du nom — `--font-logo`, Revolve — et non celui des
   titres : « NUBI AFTER DARK » est la signature de la page, pas une phrase.
   Le crantage reste porté par chaque appel, comme avant.

   Les retraits et les contours des fantômes sont en `em`, calés sur la
   mesure du poste fixe (259,2 px de corps) : à 7 px fixes, le décalage
   d'un fantôme valait 2,7 % du corps sur PC et 8,8 % à 390 px, où le mot
   ne dépasse pas 80 px. En `em`, la composition de 1440 px est inchangée
   au pixel près et celle du téléphone se dégage. */
function Mot({
  children,
  lueur = "var(--color-lueur)",
  contour = false,
  className = "",
}: {
  children: React.ReactNode;
  lueur?: string;
  contour?: boolean;
  className?: string;
}) {
  return (
    <span className={`font-[family-name:var(--font-logo)] relative block w-fit select-none ${className}`}>
      <span
        aria-hidden="true"
        className="absolute left-[0.027em] top-[0.0193em] text-transparent opacity-70"
        style={{
          WebkitTextStroke: `0.0077em ${lueur}`,
          filter: `drop-shadow(0 0 0.07em ${lueur})`,
        }}
      >
        {children}
      </span>

      <span
        aria-hidden="true"
        className="absolute left-[-0.0232em] top-[-0.0116em] opacity-60"
        style={{
          WebkitTextStroke: "0.0039em color-mix(in srgb, var(--color-canvas) 35%, transparent)",
        }}
      >
        {children}
      </span>

      <span
        className={`relative block ${contour ? "text-transparent" : "text-canvas"}`}
        style={{ WebkitTextStroke: contour ? "0.0077em var(--color-canvas)" : "0px transparent" }}
      >
        {children}
      </span>
    </span>
  );
}

/* Un halo de la nuit : la même nappe que sur les pages de jour, couleur
   explicite dans le markup. */
function Lueur({ className }: { className: string }) {
  return <span aria-hidden="true" className={`nappe ${className}`} />;
}

export default function NuitPage() {
  return (
    <Subpage fond="nuit">
      <div className="nuit relative overflow-hidden">
        {/* Le fond de la nuit, trois voiles comme sur nubi : le grillage à 3 %
            et les bords qui se referment. Il est `absolute`, pas `fixed` :
            posé sur la portée « nuit » seulement, il ne salit pas le bandeau
            blanc ni le pied de page qui suivent. La nappe de violet du haut,
            elle, n'a d'intérêt que sous le hero — c'est le hero qui la porte. */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(var(--color-nuit-grille) 1px, transparent 1px), linear-gradient(90deg, var(--color-nuit-grille) 1px, transparent 1px)",
              backgroundSize: "70px 70px",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, var(--veil-4) 0%, transparent 18%, transparent 82%, var(--veil-4) 100%)",
            }}
          />
        </div>

        {/* ---------- le hero : trois mots superposés sur la file de nuit ---------- */}
        <section className="relative flex min-h-[100svh] items-center overflow-hidden">
          <div className="argent absolute inset-0">
            <Image
              src="/images/entree-file-de-nuit.webp"
              alt=""
              fill
              priority
              sizes="100vw"
              style={{ objectPosition: "50% 55%" }}
              className="object-cover"
            />

            {/* La photo se voit : c'est une nuit, pas un mur d'encre. Le plat
                de voile descend de 64 % à 28 %, et la nappe de gauche — celle
                que lit le titre — de l'encre pleine à 76 %. Le blanc du titre
                tient 16:1 sur une façade déjà sombre (0,03 de luminance),
                l'allègement ne coûte donc rien à la lecture. */}
            <div className="absolute inset-0 bg-[var(--veil-2)]" />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, var(--veil-6) 0%, var(--veil-2) 45%, transparent 100%)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, var(--veil-2) 0%, transparent 45%, var(--color-encre) 96%)",
              }}
            />
          </div>

          <Lueur className="left-[-15%] top-[15%] h-[400px] w-[400px] bg-brand/45" />
          <Lueur className="right-[-10%] top-[25%] h-[350px] w-[350px] bg-lueur/25" />
          <Lueur className="bottom-[-15%] left-[40%] h-[400px] w-[400px] bg-argent/12" />

          <div className="shell relative z-10 w-full pt-32 pb-24">
            {/* En portrait, les trois mots tiennent la largeur et se centrent :
                posés à gauche avec leurs retraits d'atelier, ils tombaient en
                escalier sous le bord droit. Les décalages reviennent avec la
                place, à partir de 768 px. */}
            <div className="max-w-[1200px] text-center md:text-left">
              <h1 className="sr-only">
                NUBI — la boîte de nuit à Cotonou, bar, cocktails et soirées
              </h1>

              {/* La ligne « Cotonou · Bénin · Chaque nuit » a été retirée : le
                  titre dit déjà la nuit, et la ville se lit dans le bandeau et
                  au pied de page. Les trois mots montent donc d'un cran. */}
              <div className="relative">
                <Reveal>
                  <div className="relative z-30">
                    <Mot className="mx-auto rotate-[-2deg] text-[clamp(5rem,18vw,17rem)] leading-[0.72] tracking-[-0.04em] md:mx-0">
                      NUBI
                    </Mot>
                  </div>
                </Reveal>

                <Reveal delay={120}>
                  <div className="relative z-20 mt-3 md:ml-[10vw] md:mt-1">
                    <Mot
                      contour
                      lueur="var(--color-argent)"
                      className="mx-auto rotate-[2deg] text-[clamp(3.8rem,11vw,10rem)] leading-[0.75] tracking-[-0.03em] md:mx-0"
                    >
                      AFTER
                    </Mot>
                  </div>
                </Reveal>

                <Reveal delay={240}>
                  <div className="relative z-30 mt-2 md:ml-[4vw]">
                    <Mot className="mx-auto rotate-[-1deg] text-[clamp(4.5rem,14vw,13rem)] leading-[0.7] tracking-[-0.035em] md:mx-0">
                      DARK
                    </Mot>
                  </div>
                </Reveal>
              </div>

              <Reveal delay={380}>
                {/* Le rang se centre en portrait : `flex-col` étirait la plaque
                    sur toute la largeur de la bande — 311 px de plein à 390 px,
                    un barreau, pas le bouton de la maison. `items-end` reprend
                    la main avec le rang horizontal. */}
                <div className="mt-12 flex max-w-[750px] flex-col items-center gap-7 md:flex-row md:items-end">
                  <p className="mx-auto max-w-[500px] text-sm leading-7 text-canvas/60 md:mx-0 md:text-base">
                    {NUIT.hero.lede}
                  </p>

                  <Bouton href="/book" taille="lg" fond="sombre">
                    Entrer dans la nuit
                  </Bouton>
                </div>
              </Reveal>
            </div>
          </div>

          <ArrowDown
            aria-hidden="true"
            className="animate-bounce absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-canvas/60"
          />
        </section>

        {/* ---------- NOT JUST A NIGHT. ---------- */}
        <section className="relative overflow-hidden py-28 md:py-40">
          <Lueur className="right-[-20%] top-[10%] h-[450px] w-[450px] bg-brand/35" />
          <Lueur className="bottom-[-20%] left-[-15%] h-[400px] w-[400px] bg-argent/12" />

          <div className="shell relative z-10">
            <div className="grid gap-16 md:grid-cols-[0.7fr_1.3fr] md:items-center">
              {/* En portrait, le titre et son point se centrent ; les retraits
                  d'atelier reviennent avec la colonne, à md. */}
              <div className="text-center md:text-left">
                <Reveal>
                  <div className="mb-6 flex items-center justify-center gap-4 md:justify-start">
                    <span
                      className="size-2 rounded-full bg-lueur shadow-[0_0_25px_#b495d6]"
                      aria-hidden="true"
                    />
                    <span className="eyebrow-nuit">About NUBI</span>
                  </div>
                </Reveal>

                <Reveal delay={80}>
                  <h2 className="face-display text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.9]">
                    NOT
                    <br />
                    JUST
                    <br />
                    <span className="text-lueur">A NIGHT.</span>
                  </h2>
                </Reveal>
              </div>

              <div>
                <Reveal delay={120}>
                  <p className="face-display max-w-[850px] text-[clamp(1.5rem,3.6vw,2.75rem)] leading-[1.12] text-canvas">
                    <span className="marque">NUBI</span> est un espace où l&apos;on vient
                    manger, boire, danser, rencontrer et surtout{" "}
                    <span className="text-lueur">vivre la nuit.</span>
                  </p>
                </Reveal>

                <div className="mt-12 grid gap-4 md:grid-cols-3">
                  {PILLS.map((pill, index) => (
                    <Reveal key={pill.number} delay={180 + index * 90}>
                      <div className="relative h-full overflow-hidden rounded-[var(--radius-card)] border border-canvas/10 bg-canvas/[0.035] p-6 transition-colors duration-500 hover:border-lueur">
                        <span
                          aria-hidden="true"
                          className="absolute -right-3 -top-6 text-8xl opacity-10"
                          style={{ color: PASTILLES[index % PASTILLES.length] }}
                        >
                          {pill.number}
                        </span>

                        <span
                          className="relative z-10 text-xl font-medium"
                          style={{ color: PASTILLES[index % PASTILLES.length] }}
                        >
                          {pill.label}
                        </span>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- 01 / Eat : la carte du comptoir ---------- */}
        <section id="carte" className="relative overflow-hidden border-t border-canvas/10 py-28 md:py-40">
          <Lueur className="left-[-15%] top-[20%] h-[450px] w-[450px] bg-brand/25" />

          <div className="shell relative z-10">
            <div className="mb-20 flex flex-col items-center justify-between gap-8 text-center md:flex-row md:items-end md:text-left">
              <div>
                <Reveal>
                  <p className="eyebrow-nuit">01 / Eat</p>
                </Reveal>
                <Reveal delay={80}>
                  <h2 className="face-display mt-5 text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.9]">
                    THE
                    <br />
                    <span className="text-lueur">MENU.</span>
                  </h2>
                </Reveal>
              </div>

              <div className="max-w-[350px]">
                <Reveal delay={140}>
                  <p className="text-sm leading-7 text-canvas/50">{LEDE_CARTE}</p>

                  <Link
                    href="/carte"
                    className="group mt-7 inline-flex items-center gap-3 text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-lueur"
                  >
                    <span className="border-b border-transparent pb-0.5 transition-colors duration-300 group-hover:border-lueur">
                      Voir la carte
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </Link>
                </Reveal>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {VERRES.map((item, index) => (
                /* Trois verres sur téléphone — la page est déjà longue et le
                   rang ne tient pas — , les six dès qu'un rang de trois tient
                   la largeur, c'est-à-dire sur tablette et à l'atelier. */
                <Reveal
                  key={item.slug}
                  delay={(index % 3) * 90}
                  className={index >= 6 ? "hidden" : index >= 3 ? "max-md:hidden" : undefined}
                >
                  <article
                    className={`group relative h-full overflow-hidden rounded-[var(--radius-card)] border border-canvas/10 transition-all duration-500 hover:border-lueur ${
                      index % 3 === 1 ? "md:-translate-y-10" : ""
                    }`}
                  >
                    <Link href={`/carte/cocktails/${item.slug}`} className="block">
                      <div className="argent relative aspect-[0.9] overflow-hidden">
                        <Image
                          src={item.image}
                          alt={item.alt}
                          fill
                          sizes="(max-width: 767px) 87vw, (max-width: 1023px) 43vw, 28vw"
                          className="object-cover transition duration-700 group-hover:scale-110"
                        />

                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(0deg, var(--color-ink) 0%, transparent 55%)",
                          }}
                        />

                        <span
                          className="absolute left-5 top-5 rounded-[var(--radius-control)] px-4 py-2 text-[0.625rem] font-medium uppercase tracking-[0.2em] text-ink"
                          style={{
                            backgroundColor: PASTILLES[index % PASTILLES.length],
                          }}
                        >
                          0{index + 1}
                        </span>

                        <h3 className="face-display absolute inset-x-5 bottom-5 text-[clamp(2rem,3.6vw,3rem)] leading-none tracking-[-0.02em] text-canvas">
                          {item.name}
                        </h3>
                      </div>

                      <div className="p-6">
                        <p className="min-h-[75px] text-sm leading-7 text-canvas/50">
                          {item.description}
                        </p>

                        <div className="mt-6 flex items-center justify-between border-t border-canvas/10 pt-5">
                          <span className="text-sm text-canvas">
                            {FAMILLE.get(`cocktails/${item.slug}`) ?? "Cocktails"}
                          </span>

                          <ArrowUpRight
                            aria-hidden="true"
                            className="h-5 w-5 text-canvas/60 transition duration-500 group-hover:rotate-45 group-hover:text-lueur"
                          />
                        </div>
                      </div>
                    </Link>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- FEEL THE NIGHT. : la bande et son disque ---------- */}
        <section className="relative min-h-[80vh] overflow-hidden">
          <div className="argent absolute inset-0">
            <Image
              src="/images/soiree-bar-neon-3.webp"
              alt=""
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-ink/45" />
            <div
              className="absolute inset-0 mix-blend-screen"
              style={{
                background:
                  "linear-gradient(90deg, color-mix(in srgb, var(--color-brand) 60%, transparent) 0%, transparent 50%, color-mix(in srgb, var(--color-lueur) 40%, transparent) 100%)",
              }}
            />
          </div>

          <div className="absolute inset-0 flex items-center justify-center">
            {/* Le disque ne mène plus à la galerie du site : la nuit se regarde
                en vidéo, et la vidéo est sur le compte. Un onglet neuf, pour
                ne pas quitter la maison. */}
            <Link
              href={CONTACT.reels}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Voir les vidéos du NUBI sur Instagram"
              className="group flex size-36 items-center justify-center rounded-full bg-lueur shadow-[0_0_80px_rgba(180,149,214,0.45)] transition duration-500 hover:scale-[1.08] hover:rotate-6 md:size-48"
            >
              <Play
                fill="currentColor"
                aria-hidden="true"
                className="ml-2 h-11 w-11 text-ink"
              />
            </Link>
          </div>

          <div className="absolute inset-x-0 bottom-8 md:bottom-10">
            <div className="shell flex flex-col items-center justify-between gap-6 text-center md:flex-row md:items-end md:text-left">
              <Reveal>
                <h2 className="face-display text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.9]">
                  FEEL
                  <br />
                  THE<span className="text-lueur"> NIGHT.</span>
                </h2>
              </Reveal>

              <span className="text-[0.625rem] uppercase tracking-[0.25em] text-canvas/60">
                <span className="marque">NUBI</span> / Cotonou
              </span>
            </div>
          </div>
        </section>

        {/* ---------- 02 / Experience : la mosaïque ---------- */}
        <section id="nuits" className="relative overflow-hidden border-t border-canvas/10 py-28 md:py-40">
          <Lueur className="right-[-10%] top-[10%] h-[400px] w-[400px] bg-brand/30" />

          <div className="shell relative z-10">
            {/* Le titre et le lien se pilent et se centrent en portrait : à
                390 px, le titre de 42 px et « Instagram » se partageaient la
                bande et le lien tombait tout à droite du titre. */}
            <div className="mb-20 flex flex-col items-center justify-between gap-8 text-center md:flex-row md:items-end md:text-left">
              <div>
                <Reveal>
                  <p className="eyebrow-nuit">02 / Experience</p>
                </Reveal>
                <Reveal delay={80}>
                  <h2 className="face-display mt-5 text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.9]">
                    NUBI
                    <br />
                    <span className="text-lueur">NIGHTS.</span>
                  </h2>
                </Reveal>
              </div>

              {/* Le lien Instagram reste une lettre, comme dans le pied de page :
                  la marque n'a pas d'icône dans le jeu d'icônes du site. */}
              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-3 text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-canvas/60 transition-colors duration-500 hover:text-lueur"
              >
                Instagram
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45"
                />
              </a>
            </div>

            <div className={CADRE}>
              {MORCEAUX.map((photo, index) => (
                <div
                  key={photo.src}
                  className={`relative overflow-hidden rounded-[var(--radius-photo)] border border-canvas/10 transition-colors duration-500 hover:border-lueur ${CASES[index]}`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 767px) 43vw, (max-width: 1023px) 29vw, 22vw"
                    className="object-cover transition duration-700 hover:scale-105"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- 03 / Book your night : la bande violette ---------- */}
        <section id="book" className="relative overflow-hidden border-t border-canvas/10 bg-brand py-28 md:py-40">
          {/* Pas de nappe ici ni dans « SEE YOU THERE. » : les deux sections
              touchent la fin de la nuit, et un halo y bavait sur le blanc
              du bandeau de réservation. */}

          <span
            className="tourne absolute right-[-100px] top-[-100px] hidden size-[350px] rounded-full border-[50px] border-argent/25 md:block"
            aria-hidden="true"
          />

          <div className="shell relative z-10">
            <div className="grid gap-14 md:grid-cols-[1fr_0.7fr] md:items-end">
              <div className="text-center md:text-left">
                <Reveal>
                  <p className="eyebrow-nuit mb-6 text-canvas/80">03 / Book your night</p>
                </Reveal>
                <Reveal delay={80}>
                  <h2 className="face-display text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.9] text-canvas">
                    LET&apos;S
                    <br />
                    GO<span className="text-argent">.</span>
                  </h2>
                </Reveal>
              </div>

              <Reveal delay={160}>
                <div className="text-center md:text-left">
                  <p className="mx-auto mb-8 max-w-[450px] text-sm leading-7 text-canvas/80 md:mx-0">
                    Une table, un groupe, une soirée. Réservez votre espace et venez vivre{" "}
                    <span className="marque">NUBI</span>.
                  </p>

                  <Bouton
                    href="/book"
                    taille="md"
                    variante="nue"
                    fond="sombre">
                    <span className="inline-flex items-center gap-3">
                      <CalendarDays aria-hidden="true" className="h-5 w-5" />
                      Réserver une table
                    </span>
                  </Bouton>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------- SEE YOU THERE. : trouver la maison ---------- */}
        <section id="location" className="relative overflow-hidden border-t border-canvas/10 py-28 md:py-40">
          <div className="shell relative z-10">
            <div className="grid gap-12 md:grid-cols-2 md:items-center">
              <div className="text-center md:text-left">
                <Reveal>
                  <p className="eyebrow-nuit mb-6">{SURTITRE_LIEU}</p>
                </Reveal>
                <Reveal delay={80}>
                  <h2 className="face-display text-[clamp(2.6rem,6.5vw,5.5rem)] leading-[0.9]">
                    SEE
                    <br />
                    YOU
                    <br />
                    <span className="text-lueur">THERE.</span>
                  </h2>
                </Reveal>
              </div>

              <Reveal delay={140}>
                <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-canvas/10 bg-canvas/[0.035] p-8 transition-colors duration-500 hover:border-lueur md:p-12">
                  <span className="mb-10 flex size-20 items-center justify-center rounded-full bg-argent text-ink">
                    <MapPin aria-hidden="true" className="h-7 w-7" />
                  </span>

                  <h3 className="face-display text-3xl leading-none tracking-[-0.02em] text-canvas">
                    {CONTACT.city}
                  </h3>

                  <p className="mt-3 max-w-[400px] text-sm leading-7 text-canvas/50">
                    Retrouvez <span className="marque">NUBI</span> au {CONTACT.district},{" "}
                    {CONTACT.street}, pour vos soirées, dîners et événements.
                  </p>

                  <a
                    href={CONTACT.maps}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-10 inline-flex items-center gap-3 text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-lueur transition-colors duration-500 hover:text-argent"
                  >
                    Voir l&apos;itinéraire
                    <ArrowUpRight aria-hidden="true" className="h-4 w-4" size={18} />
                  </a>

                  <span
                    className="absolute -bottom-20 -right-20 hidden size-60 rounded-full border-[35px] border-argent/10 md:block"
                    aria-hidden="true"
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Le grain photographique, sur toute la nuit et elle seule. */}
        <div
          className="grain pointer-events-none absolute inset-0 z-30 opacity-[0.04] mix-blend-overlay"
          aria-hidden="true"
        />
      </div>

      {/* La page ne rend plus le blanc avant de se terminer : la bande de fin
          reste plate, sans photo derrière, mais elle se pose sur l'encre.
          Depuis que l'en-tête et le pied de page portent le sol de la page,
          une bande blanche entre les deux n'aurait été qu'une couture —
          c'est le pied de page, désormais, qui rend le blanc à la maison. */}
      <ReserveBand
        title={NUIT.bandeau.title}
        lede={NUIT.bandeau.lede}
        primary={NUIT.bandeau.primary}
        secondary={NUIT.bandeau.secondary}
        image={null}
        fond="nuit"
      />
    </Subpage>
  );
}
