"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Play,
  X,
} from "lucide-react";
import { NIGHT_GALLERY, NUBI_IMAGES } from "@/lib/nubi/images";
import { NUBI_VIDEO_CLUB } from "@/lib/nubi/media";
import { COLORS, CONTACT } from "@/lib/nubi/brand";
import {
  menuSections,
  type MenuItem,
  type MenuSection,
} from "@/lib/nubi/menu";
import {
  fetchGallery,
  fetchMenu,
  type ApiGalleryAlbum,
} from "@/lib/nubi/api";
import { RendezVousDuLieu } from "@/app/(app)/components/lieu-extraits";
import { Cta, Glow, UnderlineLink } from "@/app/(app)/components/nubi-ui";
import { Display, Eyebrow, SectionHeading } from "@/app/(app)/components/club-ui";
import { Instagram } from "@/app/(app)/components/marques";

const MENU_LIMIT = 6;

/* Repli local : les mêmes données que le seed, le temps de la réponse de
   l'API (et si elle ne répond pas). Le prix n'est pas en base : aucune
   ligne de prix n'est affichée. */
const FALLBACK_SECTIONS: MenuSection[] = menuSections.filter(
  (section) => section.slug === "cocktails"
);

const FALLBACK_GALLERY: string[] = [...NIGHT_GALLERY];

/* Une ligne de carte sans image en base n'est pas une carte vide : on reprend
   une image de la nuit, la même que celle de la galerie. */
function menuImage(src: string, index: number) {
  return src || NIGHT_GALLERY[index % NIGHT_GALLERY.length];
}

/* Rotation des couleurs des pastilles, comme sur la version statique. */
const cardColors = [COLORS.or, COLORS.lumiere, "#de7bea"];

function albumUrls(albums: ApiGalleryAlbum[], limit: number) {
  return [...albums]
    .sort((left, right) => left.position - right.position)
    .flatMap((album) =>
      [...album.images]
        .sort((left, right) => left.position - right.position)
        .map((image) => image.media?.url ?? "")
    )
    .filter(Boolean)
    .slice(0, limit);
}

/* « On voit trop la même personne » (2026-11-05) : ces photos montrent la
   même invitée sous plusieurs angles. La mosaïque n'en garde qu'une par
   groupe et complète avec les autres scènes de la nuit. */
const MEMES_PERSONNES = [
  ["soiree-robe-noire-bar", "soiree-bar-neon-2", "soiree-bar-neon-3", "soiree-bar-neon-4", "soiree-bar-neon-5", "soiree-bar-neon-6"],
  ["bar-cocktails-neon", "bar-ambiance-rosees", "bar-lecture-menu-neon", "bar-neon-comptoir"],
];

function sansRepetition(urls: string[], total: number) {
  const groupeDe = (url: string) =>
    MEMES_PERSONNES.findIndex((groupe) => groupe.some((nom) => url.includes(nom)));
  const vus = new Set<number>();
  const gardees: string[] = [];
  for (const url of [...urls, ...NIGHT_GALLERY]) {
    if (gardees.includes(url)) continue;
    const groupe = groupeDe(url);
    if (groupe >= 0) {
      if (vus.has(groupe)) continue;
      vus.add(groupe);
    }
    gardees.push(url);
    if (gardees.length === total) break;
  }
  return gardees;
}

const pills = [
  { number: "01", label: "CUISINE", color: COLORS.or },
  { number: "02", label: "MUSIQUE", color: COLORS.lumiere },
  { number: "03", label: "PUBLIC", color: COLORS.ivoireEteint },
];

/* Six photos, douze colonnes et huit rangées : la mosaïque se pose par
   place, pas par flux.

   Un flux `grid-cols-12` avec des `aspect-*` et des décalages ne peut pas
   tomber juste : la rangée prend la hauteur de sa cellule la plus haute —
   ici la grande verticale de gauche — et les deux cellules du milieu, plus
   courtes, laissent un trou plein d'air sous elles. Ce trou était l'image
   manquante.

   Donc chaque cellule DIT où elle va (`col-start` / `row-start`) et combien
   de rangées elle tient (`row-span`), et le bandeau a une hauteur : les
   rangées font un huitième chacune et les six cellules se recouvrent
   exactement, colonne par colonne. Les trois colonnes ne se coupent pas au
   même rang (4ᵉ à gauche, 3ᵉ au milieu, 5ᵉ à droite) — c'est ce décalage qui
   garde la cascade, sans jamais ouvrir de vide. Les largeurs restent
   inégales (5 · 3 · 4) : la grande verticale commande.

   Les hauteurs de case sont calculées sur les six sources, toutes verticales
   (0,67 et 0,75) : aucune ne dépasse 1,2 ni ne descend sous 0,54, donc
   `object-cover` ne rogne qu'un bord et ne coupe personne en deux.

   Les classes de base (`col-span-2`, `aspect-*`, `mt-*`) ne servent plus
   qu'au mobile, où la mosaïque se dépile en deux colonnes et où c'est le
   ratio de chaque photo qui donne sa hauteur à la case. */
const galleryCells = [
  "col-span-2 aspect-[0.8] md:col-span-5 md:col-start-1 md:row-span-4 md:row-start-1 md:aspect-auto",
  "col-span-1 mt-10 aspect-square md:col-span-3 md:col-start-6 md:row-span-3 md:row-start-1 md:mt-0 md:aspect-auto",
  "col-span-1 aspect-[0.8] md:col-span-4 md:col-start-9 md:row-span-5 md:row-start-1 md:aspect-auto",
  "col-span-2 mt-4 aspect-[1.5] md:col-span-3 md:col-start-6 md:row-span-5 md:row-start-4 md:mt-0 md:aspect-auto",
  "col-span-1 aspect-[0.8] md:col-span-5 md:col-start-1 md:row-span-4 md:row-start-5 md:aspect-auto",
  "col-span-1 aspect-[0.8] md:col-span-4 md:col-start-9 md:row-span-3 md:row-start-6 md:aspect-auto",
];

/* La hauteur du bandeau, donc la hauteur d'une rangée. `72vw` tient le
   rapport d'ensemble à peu près au carré quelle que soit la largeur ; les
   bornes l'empêchent de s'écraser sur une tablette ni de s'étirer sur un
   grand écran. */
const galleryCadre =
  "grid grid-cols-2 gap-3 md:h-[clamp(600px,72vw,1020px)] md:grid-cols-12 md:grid-rows-[repeat(8,minmax(0,1fr))] md:gap-5";

function StrangeWord({
  children,
  className = "",
  color = COLORS.or,
  outline = false,
  rotate = 0,
}: {
  children: React.ReactNode;
  className?: string;
  color?: string;
  outline?: boolean;
  rotate?: number;
}) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 30 }}
      animate={{
        opacity: 1,
        y: 0,
        rotate,
      }}
      transition={{
        duration: 0.8,
        ease: "easeOut",
      }}
      className={`relative block w-fit select-none ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute left-[7px] top-[5px] text-transparent opacity-70"
        style={{
          WebkitTextStroke: `2px ${color}`,
          filter: `drop-shadow(0 0 18px ${color})`,
        }}
      >
        {children}
      </span>

      <span
        aria-hidden="true"
        className="absolute left-[-6px] top-[-3px] opacity-70"
        style={{
          color: "transparent",
          WebkitTextStroke: `1px ${COLORS.ivoire}59`,
        }}
      >
        {children}
      </span>

      <span
        className={`relative block ${outline ? "text-transparent" : "text-ivoire"}`}
        style={{
          WebkitTextStroke: outline ? `2px ${COLORS.ivoire}` : "0px transparent",
        }}
      >
        {children}
      </span>
    </motion.span>
  );
}

export default function NubiNightPage() {
  const [carteSections, setCarteSections] = useState<MenuSection[] | null>(
    null
  );
  const [gallery, setGallery] = useState<string[] | null>(null);
  const [isCarteLoading, setIsCarteLoading] = useState(true);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);

  /* La piste lit-elle dans la section ? Le bouton central commande cette
     bascule ; voir la loi du 2026-10-21 au-dessus de la bande. */
  const [pisteEnLecture, setPisteEnLecture] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchMenu("BOITE")
      .then((sections) => {
        if (!cancelled && sections.length > 0) {
          setCarteSections(sections);
        }
      })
      .catch(() => {
        /* FALLBACK_SECTIONS prend le relais. */
      })
      .finally(() => {
        if (!cancelled) {
          setIsCarteLoading(false);
        }
      });

    fetchGallery("BOITE")
      .then((albums) => {
        const urls = sansRepetition(albumUrls(albums, 60), galleryCells.length);

        if (!cancelled && urls.length > 0) {
          setGallery(urls);
        }
      })
      .catch(() => {
        /* FALLBACK_GALLERY prend le relais. */
      })
      .finally(() => {
        if (!cancelled) {
          setIsGalleryLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const sections = carteSections ?? FALLBACK_SECTIONS;
  const items: MenuItem[] = sections
    .flatMap((section) => section.items)
    .slice(0, MENU_LIMIT);
  const images = gallery ?? FALLBACK_GALLERY;

  const photo = (index: number) =>
    images[index] || FALLBACK_GALLERY[index % FALLBACK_GALLERY.length];

  return (
    <main className="nubi-club bg-noir text-ivoire">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(24,56,45,0.28),transparent_35%)]" />

        <div className="absolute inset-0 opacity-[0.03] [background-image:linear-gradient(rgba(245,243,238,0.8)_1px,transparent_1px),linear-gradient(90deg,rgba(245,243,238,0.8)_1px,transparent_1px)] [background-size:70px_70px]" />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(20,19,18,0.7)_100%)]" />
      </div>

      {/* ORDRE DU 2026-10-29 — « retire les textes bizarres qui sont sur la
          photo du fond du hero ». Ces textes sont IMPRIMÉS DANS L'IMAGE : le
          tee-shirt noir d'un danseur porte six lignes d'anglais brouillé
          (« NOT D… », « NT INFLUENCER », « I MAKE MY MONEY »), un reste de
          génération qu'aucune règle de la feuille ne peut retirer. On ne
          retouche pas une photographie : la file de nuit cède donc le cadre à
          `nuit-piste-foule`, la piste pleine, qui ne porte aucune écriture
          sur un vêtement. L'ancienne reste sur le disque — elle habite déjà
          le cadre 9 de l'album de nuit, sous le nom `nuit-duo-sur-piste`.

          Le fronton garde sa règle du 2026-10-27 : la photographie monte
          jusqu'à y = 0 et le bandeau la traverse. La réserve de 88 px reste
          donc DESCENDUE ici — le `pt` du cadre la reprend, et la ligne de
          pieds ne bouge pas. `object-top` est un cadrage, pas un voile : il
          ne coupe que 91 px de bas de photo et garde le ciel noir sous le
          bandeau, où l'ivoire tient 18:1 — 9,7:1 au pire sixième, celui du
          bâtiment éclairé à droite. */}
      <section
        data-nubi-chrome="fronton"
        className="relative flex min-h-svh items-center md:min-h-[calc(100svh_+_88px)] overflow-hidden pt-[88px]"
      >
        <div className="absolute inset-0">
          <img
            src={NUBI_IMAGES.nuitCouplesFaceFacade}
            alt="Des couples qui dansent devant la façade illuminée du NUBI"
            className="h-full w-full object-cover object-top"
          />

          {/* Même loi que `PageHero` (2026-10-17) : pas de voile plat sur
              tout le cadre. La seconde nappe — verticale, plein cadre —
              tombait le 2026-10-21 : posée APRÈS la première, elle ne
              laissait passer que 75 % de ses 80 %, donc la photo était grise
              jusque dans son ciel, où l'écriture ne descend jamais. Il n'en
              reste qu'une, directionnelle, du côté où le titre se lit. */}
          <div className="absolute inset-0 bg-gradient-to-r from-noir via-noir/55 to-noir/20" />
        </div>

        {/* LES CERCLES DU FRONTON SONT RETIRÉS — ordre du 2026-10-28 (« les
            cercles et carrés bizarres sur le hero »). Les trois bouquets de
            lumière (`Glow`) sont des disques de couleur flous de 350 à 400 px,
            posés APRÈS la photographie : un vert à gauche, un or à droite, un
            bleu-blanc en bas. Ils ne décorent pas le cadre, ils le tachent, et
            la loi « ne pas assombrir ni laver les images » les condamnait déjà.
            Le fronton n'a plus que sa nappe directionnelle, du côté du titre. */}

        {/* LES ANIMATIONS DU FRONTON SONT RETIRÉES — ordre du 2026-10-28
            (« retire les animations bizarres sur le hero de la page boite de
            nuit »). Cinq objets ne servaient qu'à cela et tournaient ou
            respiraient à l'infini, par-dessus la photographie : un anneau de
            280 px en rotation complète (25 s) et à l'échelle qui pulse (5 s),
            porté de deux pastilles en orbite ; un cercle de trait de 112 px
            tournant sur lui-même (12 s) ; un carré cyan qui montait de 15 px
            et basculait de 20° (4 s) ; une pastille d'argent grossissant de 40
            % et s'éteignant (1,5 s) ; et la flèche de bas de cadre qui
            sautillait de 8 px (1,5 s). Les quatre premiers sont supprimés avec
            leurs pastilles : ils n'existaient que pour bouger. La flèche reste,
            immobile, et le point d'appel de la ligne « Cotonou · Bénin » reste
            aussi, sans son `animate-pulse`.

            Ce qui demeure du fronton : la photographie de la piste pleine, sa
            nappe directionnelle, le point d'or de la ligne d'appel, la
            signature verticale en bas à droite, la flèche immobile, et les
            apparitions simples (`initial`/`animate` sur l'opacité et la
            montée) qui ne jouent qu'une fois à l'entrée. */}
        <div className="nubi-shell relative z-10 w-full pt-4 pb-16 md:pt-28 md:pb-0">
          <div className="max-w-[1200px]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 flex md:mb-10 items-center gap-4"
            >
              <span className="h-2 w-2 rounded-full bg-or shadow-[0_0_20px_#8b17d4]" />

              <span className="text-[10px] font-medium uppercase tracking-[0.32em] text-ivoire/70">
                Cotonou · Bénin · Du mardi au dimanche
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="nubi-titre-club relative"
            >
              <div className="relative z-30">
                <StrangeWord
                  color={COLORS.or}
                  rotate={-2}
                  className="font-revolve text-[clamp(5.5rem,18vw,17rem)] leading-[0.72] tracking-[-0.04em]"
                >
                  NUBI
                </StrangeWord>
              </div>

              <div className="relative z-20 ml-[8vw] mt-3 md:ml-[10vw] md:mt-1">
                <StrangeWord
                  color={COLORS.lumiere}
                  outline
                  rotate={2}
                  className="font-revolve text-[clamp(4rem,11vw,10rem)] leading-[0.75] tracking-[-0.03em]"
                >
                  {/* RANGÉE RENDUE LE 2026-10-28 (« met NUBI AFTER DARK au lieu
                      de NUBI TOMBÉE DE NUIT »). Le mot de la marque reste chef,
                      l'expression de l'heure cède la place du nom de la soirée ;
                      la casse haute et les trois rangées gardent leur allure. */}
                  AFTER
                </StrangeWord>
              </div>

              <div className="relative z-30 mt-2 md:ml-[4vw]">
                <StrangeWord
                  color={COLORS.ivoireEteint}
                  rotate={-1}
                  className="font-revolve text-[clamp(5rem,14vw,13rem)] leading-[0.7] tracking-[-0.035em]"
                >
                  DARK
                </StrangeWord>
              </div>

              {/* Le point d'or isolé à 48 % / 14 % — un cercle de 16 px posé
                  sur la photographie, sans attache avec le texte — est retiré
                  le même jour : « les cercles et carrés bizarres sur le hero ».
                  Il ne restait que lui de ces formes flottantes. */}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6 flex max-w-[750px] md:mt-12 flex-col gap-7 md:flex-row md:items-end"
            >
              <p className="max-w-[500px] text-sm leading-7 text-ivoire/60 md:text-base">
                Un lieu où la cuisine, les cocktails, la musique et les nuits
                de Cotonou se rencontrent.
              </p>

              {/* ORDRE DU 2026-10-30 — même correction que le fronton commun
                  (`PageHero`) : la porte de la nuit était une glace sans fond
                  sur une photographie de néons, elle s'y dissolvait. Elle prend
                  la plaque pleine, comme le bouton principal de l'accueil. */}
              <Cta href="/book" variant="pleine">
                Entrer dans la nuit
              </Cta>
            </motion.div>
          </div>
        </div>

        {/* Immobile depuis le 2026-10-28 — voir le commentaire du fronton. */}
        <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
          <ArrowDown className="text-ivoire/60" />
        </div>
      </section>

      {/* La bande de mots qui défilait ici est retirée sur demande (2026-10-17) :
          un bandeau blanc plein travers la nuit de la page, avec ses mots en
          boucle, cassait le contre-jour du hero et de « BIEN PLUS QU'UNE
          NUIT. ». Rien ne la remplace — la page descend du noir au noir. */}
      <section className="relative overflow-hidden py-28 md:py-40">
        <Glow color={COLORS.vert} opacity="40" size={450} className="right-[-20%] top-[10%]" />
        <Glow color={COLORS.argent} opacity="14" size={400} className="bottom-[-20%] left-[-15%]" />

        <div className="nubi-shell relative z-10">
          <div className="grid gap-16 md:grid-cols-[0.7fr_1.3fr] md:items-center">
            <div>
              <div className="mb-6 flex items-center gap-4">
                <span className="h-2 w-2 rounded-full bg-lumiere shadow-[0_0_25px_#C1307F]" />

                <Eyebrow tone="ivoire">À propos de NUBI</Eyebrow>
              </div>

              <Display className="text-[min(clamp(2.1rem,4.6vw,4.1rem),var(--nubi-plainte))]">
                BIEN
                <br />
                PLUS QU&apos;UNE
                <br />
                <span className="text-metal-violet">NUIT.</span>
              </Display>
            </div>

            <div>
              <p className="max-w-[850px] font-revolve text-3xl leading-[1.05] tracking-[-0.02em] text-ivoire md:text-5xl">
                <span className="font-revolve">NUBI</span> est un espace où
                l&apos;on vient manger, boire, danser, rencontrer et surtout{" "}
                <span className="text-lumiere">vivre la nuit.</span>
              </p>

              <div className="mt-12 grid gap-4 md:grid-cols-3">
                {pills.map((pill) => (
                  <div
                    key={pill.number}
                    className="relative overflow-hidden border border-ivoire/10 bg-noir-profond p-6 transition-all duration-500 hover:border-or"
                  >
                    <span
                      className="absolute -right-3 -top-6 text-8xl opacity-10"
                      style={{ color: pill.color }}
                      aria-hidden="true"
                    >
                      {pill.number}
                    </span>

                    <span
                      className="relative z-10 text-xl font-medium"
                      style={{ color: pill.color }}
                    >
                      {pill.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="carte"
        className="relative overflow-hidden bg-noir-profond py-28 md:py-40"
      >
        <Glow color={COLORS.lumiere} opacity="10" size={450} className="left-[-15%] top-[20%]" />

        <div className="nubi-shell relative z-10">
          <div className="mb-20 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="01 / La carte"
              title="LA"
              accent="CARTE."
              tone="or"
            />

            <div className="max-w-[350px]">
              {sections[0]?.intro ? (
                <p className="text-sm leading-7 text-ivoire/50">
                  {sections[0].intro}
                </p>
              ) : null}

              <UnderlineLink href="/carte" className="mt-7">
                Voir la carte
              </UnderlineLink>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {isCarteLoading
              ? [0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className={`border border-ivoire/10 bg-noir ${
                      row % 3 === 1 ? "md:-translate-y-10" : ""
                    }`}
                  >
                    <div className="aspect-[0.9] animate-pulse bg-noir-profond" />

                    <div className="space-y-3 p-6">
                      <span className="block h-3 w-2/3 animate-pulse bg-ivoire/10" />

                      <span className="block h-3 w-full animate-pulse bg-ivoire/10" />
                    </div>
                  </div>
                ))
              : items.map((item, index) => (
                  <motion.article
                    key={`${item.sectionSlug}-${item.slug}`}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (index % 3) * 0.1 }}
                    whileHover={{
                      y: -12,
                      rotate: index % 3 === 1 ? -1 : 1,
                    }}
                    className={`group relative overflow-hidden border border-ivoire/10 bg-noir transition-all duration-500 hover:border-or ${
                      index % 3 === 1 ? "md:-translate-y-10" : ""
                    }`}
                  >
                    {/* ORDRE DU 2026-10-30 — « retire les liens sur les plats
                        (en gros plus de lien pour chaque plat) mais tu
                        conserve les sections de menus ». La carte de la boîte
                        ne s'ouvre plus : le plat se lit, il ne se clique pas. */}
                    <div className="relative aspect-[0.9] overflow-hidden">
                      <img
                        src={menuImage(item.image, index)}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-noir via-transparent to-transparent" />

                      <div
                        className="absolute left-5 top-5 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-noir"
                        style={{
                          backgroundColor: cardColors[index % cardColors.length],
                        }}
                      >
                        0{index + 1}
                      </div>

                      <div className="absolute bottom-5 left-5 right-5">
                        <h3 className="font-revolve text-4xl leading-none tracking-[-0.02em] text-ivoire md:text-5xl">
                          {item.name}
                        </h3>
                      </div>
                    </div>

                    <div className="p-6">
                      <p className="min-h-[75px] text-sm leading-7 text-ivoire/50">
                        {item.description}
                      </p>

                      <div className="mt-6 border-t border-ivoire/10 pt-5">
                        <span className="text-sm text-ivoire">
                          {item.categoryLabel}
                        </span>
                      </div>
                    </div>
                  </motion.article>
                ))}
          </div>
        </div>
      </section>

      <section className="relative min-h-[80vh] overflow-hidden">
        {/* LA PISTE SE LIT ICI (loi du 2026-10-21 : « entre lire dans la
            section et lire sur insta, je préfère dans la section »).

            Le bouton central n'était qu'un ornement : un `motion.div` sans
            `onClick`, posé sur une photographie — une promesse de lecture qui
            ne lisait rien. Il devient une commande : la photographie rend son
            cadre au clip, les écritures du bas se retirent pour que les
            contrôles natifs aient leur place, et un bouton de fermeture rend
            la main. Rien n'ouvre d'onglet, rien n'appelle Instagram.

            Le clip est monté depuis les photos de nuit du lieu (voir
            `src/lib/nubi/media.ts`) ; le jour où le reel est téléchargé, il
            se pose par-dessus le même chemin et cette page ne bouge plus.
            Ce jour est venu le 2026-10-28 : le fichier de `NUBI_VIDEO_CLUB`
            est le reel « Des moments qui comptent » en entier, et il porte sa
            bande son — la première fois que cette section tient la loi du 21-10
            jusqu'au bout, puisque le clip d'ambiance n'avait qu'une piste
            vidéo. Aucun `muted` n'est ajouté ici : la lecture est déclenchée
            par le clic, donc le geste autorise le son. */}
        <img
          src={NUBI_IMAGES.salleLumiereBleue}
          alt=""
          className={`
            absolute inset-0 h-full w-full object-cover
            transition-opacity duration-700
            ${pisteEnLecture ? "opacity-0" : "opacity-100"}
          `}
        />

        {pisteEnLecture && NUBI_VIDEO_CLUB ? (
          <video
            src={NUBI_VIDEO_CLUB}
            poster={NUBI_IMAGES.salleLumiereBleue}
            className="absolute inset-0 h-full w-full bg-noir object-cover"
            autoPlay
            playsInline
            loop
            controls
          />
        ) : null}

        {/* Le voile plat `bg-noir/45` est retiré : la soirée néon se voit.
            Seule la bande du bas reste pleine, pour les libellés.

            La nappe `from-vert/60 via-transparent to-or/40` posée en
            `mix-blend-screen` sur tout le cadre saute à son tour : mesurée sur
            la photo elle portait la chroma à 1,11 fois celle de l'image — une
            couleur ajoutée, pas reprise — et voilait 90 % du cadre. Un screen
            n'enlève pas de lumière, il en repose une qui n'est pas dans la
            scène. Le vert et l'or restent là où ils sont nommés : le bouton,
            les libellés. */}
        <div
          className={`
            absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t
            from-noir/85 to-transparent
            transition-opacity duration-500
            ${pisteEnLecture ? "opacity-0" : "opacity-100"}
          `}
        />

        {pisteEnLecture ? (
          <button
            type="button"
            onClick={() => setPisteEnLecture(false)}
            aria-label="Fermer la lecture"
            className="
              absolute right-6 top-6 z-20
              flex h-12 w-12 items-center justify-center
              rounded-full border border-ivoire/25 bg-noir/60
              text-ivoire
              transition-colors duration-300 hover:border-or hover:text-or
              md:right-10 md:top-10
            "
          >
            <X size={20} />
          </button>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.button
              type="button"
              onClick={() => setPisteEnLecture(true)}
              aria-label="Lire la vidéo de la piste"
              whileHover={{
                scale: 1.08,
                rotate: 8,
              }}
              className="group flex h-36 w-36 cursor-pointer items-center justify-center rounded-full bg-or shadow-[0_0_80px_rgba(139,23,212,0.5)] md:h-48 md:w-48"
            >
              <Play fill="currentColor" className="ml-2 text-noir" size={45} />
            </motion.button>
          </div>
        )}

        <div
          className={`
            absolute bottom-8 left-0 right-0 md:bottom-10
            transition-opacity duration-500
            ${pisteEnLecture ? "pointer-events-none opacity-0" : "opacity-100"}
          `}
        >
          <div className="nubi-shell">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <Display className="text-[min(clamp(2.1rem,4.6vw,4.1rem),var(--nubi-plainte))]">
                RESSENTEZ
                <br />
                LA<span className="text-lumiere"> NUIT.</span>
              </Display>

              <span className="text-[10px] uppercase tracking-[0.25em] text-ivoire/60">
                <span className="font-revolve">NUBI</span> / Cotonou
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        id="gallery"
        className="relative overflow-hidden py-28 md:py-40"
      >
        <Glow color={COLORS.lumiere} opacity="12" size={400} className="right-[-10%] top-[10%]" />

        <div className="nubi-shell relative z-10">
          <div className="mb-20 flex items-end justify-between">
            <SectionHeading
              eyebrow="02 / L'expérience"
              title="LES NUITS"
              accent="NUBI."
              tone="lumiere"
            />

            <a
              href={CONTACT.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram NUBI"
              className="text-ivoire/60 transition-colors duration-500 hover:text-or"
            >
              <Instagram size={35} />
            </a>
          </div>

          <div className={galleryCadre}>
            {isGalleryLoading
              ? galleryCells.map((cellClasses, index) => (
                  <div
                    key={`skeleton-${index}`}
                    className={`animate-pulse border border-ivoire/10 bg-noir-profond ${cellClasses}`}
                  />
                ))
              : galleryCells.map((cellClasses, index) => (
                  <div
                    key={photo(index)}
                    className={`overflow-hidden border border-ivoire/10 transition-colors duration-500 hover:border-or ${cellClasses}`}
                  >
                    <img
                      src={photo(index)}
                      alt={`La boîte du NUBI en soirée, image ${index + 1} sur ${galleryCells.length}`}
                      className="h-full w-full object-cover transition duration-700 hover:scale-105"
                    />
                  </div>
                ))}
          </div>
        </div>
      </section>

      <section
        id="book"
        className="relative overflow-hidden bg-vert py-28 md:py-40"
      >
        <Glow color={COLORS.or} opacity="18" size={500} className="left-[20%] top-[20%]" />
        <Glow color={COLORS.lumiere} opacity="10" size={400} className="bottom-[-10%] right-[10%]" />

        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{
            duration: 8,
            repeat: Infinity,
          }}
          className="absolute right-[-100px] top-[-100px] h-[350px] w-[350px] rounded-full border-[50px] border-argent/25"
          aria-hidden="true"
        />

        <div className="nubi-shell relative z-10">
          <div className="grid gap-14 md:grid-cols-[1fr_0.7fr] md:items-end">
            <div>
              <Eyebrow tone="lumiere" className="mb-6">
                03 / Réservez votre nuit
              </Eyebrow>

              <Display className="text-[min(clamp(2.1rem,4.6vw,4.1rem),var(--nubi-plainte))]">
                ON
                <br />
                Y VA<span className="text-or">.</span>
              </Display>
            </div>

            <div>
              <p className="mb-8 max-w-[450px] text-sm leading-7 text-ivoire/70">
                Une table, un groupe, une soirée. Les nuits s&apos;annoncent à
                l&apos;agenda : choisissez la vôtre et venez vivre{" "}
                <span className="font-revolve">NUBI</span>.
              </p>

              {/* La page garde sa porte de nuit — l'agenda des soirées.
                  La réservation est déjà dans le header et dans le pied. */}
              <Link
                href="/blog"
                className="nubi-bouton group inline-flex items-center gap-4 px-8 py-5 text-[10px] font-medium uppercase tracking-[0.25em]"
              >
                <CalendarDays size={20} />
                Voir l&apos;agenda des soirées

                <ArrowRight
                  size={20}
                  className="transition-transform duration-500 group-hover:translate-x-2"
                />
              </Link>
            </div>
          </div>

          {/* LE PROCHAIN SOIR — brief du 2026-10-27 : « Mets en avant le
              prochain événement ». ORDRE DU 2026-10-30 : il ne forme plus une
              section à part sous celle-ci, il devient LA CARTE de « 03 /
              Réservez votre nuit » (`enCarte`). La donnée est la même que
              l'agenda — `/api/news?space=BOITE`, triée à la source — et le
              filtre « à venir d'abord » reste dans le composant : les soirées
              passées ne volent pas leur place. */}
          <RendezVousDuLieu space="BOITE" limit={1} enCarte />
        </div>
      </section>

      <section
        id="location"
        className="relative overflow-hidden py-28 md:py-40"
      >
        <Glow color={COLORS.argent} opacity="12" size={400} className="bottom-[-20%] right-[-10%]" />

        <div className="nubi-shell relative z-10">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <Eyebrow tone="ivoire" className="mb-6">
                Trouver NUBI
              </Eyebrow>

              <Display className="text-[min(clamp(2.1rem,4.6vw,4.1rem),var(--nubi-plainte))]">
                ON
                <br />
                SE VOIT
                <br />
                <span className="text-metal">CHEZ NOUS.</span>
              </Display>
            </div>

            <div className="relative overflow-hidden border border-ivoire/10 bg-noir-profond p-8 transition-all duration-500 hover:border-or md:p-12">
              <div className="mb-10 flex h-20 w-20 items-center justify-center rounded-full bg-argent text-noir shadow-[0_0_40px_rgba(205,216,226,0.35)]">
                <MapPin size={30} />
              </div>

              <h3 className="font-revolve text-3xl leading-none tracking-[-0.02em] text-ivoire">
                Cotonou
              </h3>

              <p className="mt-3 max-w-[400px] text-sm leading-7 text-ivoire/50">
                Retrouvez <span className="font-revolve">NUBI</span> à{" "}
                {CONTACT.address.district}, {CONTACT.address.street}, pour vos
                soirées, dîners et événements.
              </p>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-10 inline-flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.25em] text-or transition-colors duration-500 hover:text-lumiere"
              >
                Voir l&apos;itinéraire
                <ArrowUpRight size={18} />
              </a>

              <div
                className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full border-[35px] border-argent/12"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ORDRE DU 2026-10-30 — « retire tous les final CTA sauf celui de la
          page d'accueil ». La bande de sortie « La nuit commence ici » est
          retirée : la piste ferme sur sa porte à elle — la salle entière, déjà
          dans le bandeau du haut (« Privatisation ») et dans le pied. */}
    </main>
  );
}
