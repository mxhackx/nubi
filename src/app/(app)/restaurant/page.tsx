"use client";

import Link from "next/link";
import { Fragment, useEffect, useState } from "react";
import { NUBI_IMAGES, TABLE_GALLERY } from "@/lib/nubi/images";
import { itemHref, menuSections, type MenuSection } from "@/lib/nubi/menu";
import {
  fetchGallery,
  fetchMenu,
  type ApiGalleryAlbum,
} from "@/lib/nubi/api";

const dishes = [
  {
    number: "01",
    title: "Le produit",
    text: "Des produits choisis avec précision, travaillés sans jamais masquer leur identité.",
    image:
      NUBI_IMAGES.plats.poissonBraise,
  },
  {
    number: "02",
    title: "Le feu",
    text: "La cuisson comme langage. La braise, la flamme et la chaleur comme révélateurs.",
    image:
      NUBI_IMAGES.plats.pouletGrille,
  },
  {
    number: "03",
    title: "Le temps",
    text: "Des assiettes pensées dans le détail, où chaque élément trouve naturellement sa place.",
    image:
      NUBI_IMAGES.plats.brochettes,
  },
];

/* Repli local : les mêmes données que le seed, le temps de la réponse
   de l'API (et si elle ne répond pas). Aucune ligne inventée ici. */
const FALLBACK_SECTIONS: MenuSection[] = menuSections.filter(
  (section) => section.slug === "la-table"
);

const FALLBACK_GALLERY: string[] = [...TABLE_GALLERY];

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

/* La galerie est une suite de trios : une grande cellule + deux hautes. */
const GALLERY_CHUNK = 3;

function chunk(rows: string[], size: number) {
  const groups: string[][] = [];

  for (let start = 0; start < rows.length; start += size) {
    const group = rows.slice(start, start + size);

    groups.push(group.length === size ? group : []);
  }

  return groups.filter((group) => group.length > 0);
}

export default function GastronomicPage() {
  const [sections, setSections] = useState<MenuSection[] | null>(null);
  const [gallery, setGallery] = useState<string[] | null>(null);
  const [isCarteLoading, setIsCarteLoading] = useState(true);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetchMenu("RESTAURANT")
      .then((payload) => {
        if (!cancelled && payload.length > 0) {
          setSections(payload);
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

    fetchGallery("RESTAURANT")
      .then((albums) => {
        const urls = albumUrls(albums, 6);

        if (!cancelled && urls.length >= GALLERY_CHUNK) {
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

  const carteSections = sections ?? FALLBACK_SECTIONS;
  const carteItems = carteSections.flatMap((section) => section.items);
  const galleryRows = chunk(gallery ?? FALLBACK_GALLERY, GALLERY_CHUNK);

  return (
    <main className="nubi-jour nubi-table min-h-screen overflow-hidden bg-blanc text-encre">
      {/* =========================================================
          NAVIGATION
      ========================================================= */}

      
      {/* =========================================================
          HERO
      ========================================================= */}

      <section className="relative min-h-screen overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={NUBI_IMAGES.evenementGrandeTable}
            alt="La grande table du NUBI dressée pour le service du soir"
            className="h-full w-full object-cover"
          />

          {/* Nappe de gauche : la loi du 2026-10-17 retire le voile plat
              `bg-black/55` qui éteignait la salle entière. */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/55 to-black/20" />

          <div className="absolute inset-0 bg-gradient-to-t from-noir via-black/15 to-black/25" />

          {/* Red atmospheric glow */}
          <div className="absolute -left-40 top-1/3 h-[500px] w-[500px] rounded-full bg-rouge-profond/20 blur-[140px]" />
        </div>

        <div className="nubi-nuit relative z-10 mx-auto flex min-h-screen max-w-[1500px] flex-col justify-end px-5 pb-16 pt-32 md:px-10 md:pb-20">
          <div className="max-w-6xl">
            <div className="mb-8 flex items-center gap-4">
              <span className="h-px w-14 bg-[#9D3C45]" />

              <span className="text-[9px] uppercase tracking-[0.3em] text-white/75">
                <span className="font-revolve">NUBI</span> · Restaurant gastronomique
              </span>
            </div>

            {/* LOI DU 2026-10-22 : l'échelle des pages secondaires rogne d'un
                cran (`clamp` des héros : 158 → 104 px à 1440). Le restaurant a
                son propre hero, calé sur la même marche : 190 → 104 à `lg`,
                76 → 52 sous 640, et le propos monte de 14/28 à 16/32. */}
            <h1 className="font-revolve text-[52px] leading-[0.86] tracking-[-0.035em] text-white sm:text-[64px] md:text-[86px] lg:text-[104px]">
              L'art
              <br />
              <span className="text-rouge">de la table.</span>
            </h1>

            <div className="mt-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <p className="max-w-lg text-[16px] leading-8 text-white/75">
                Une cuisine contemporaine où le produit, le feu et le temps
                composent une expérience pensée jusque dans les moindres
                détails.
              </p>

              {/* Le restaurant ouvre sa carte, pas sa réservation : la
                  réservation est déjà dans le header et dans le pied. */}
              <Link
                href="/carte"
                className="nubi-bouton nubi-bouton-table flex h-14 w-fit items-center justify-center px-8 text-[9px] uppercase tracking-[0.22em]"
              >
                Voir la carte
              </Link>
            </div>
          </div>

          <div className="mt-16 flex items-end justify-between border-t border-white/10 pt-5">
            <span className="text-[8px] uppercase tracking-[0.25em] text-white/65">
              Togbin · Route des Pêches · Bénin
            </span>

            <span className="hidden text-[8px] uppercase tracking-[0.25em] text-white/65 md:block">
              Défiler pour découvrir
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================
          MANIFESTO
      ========================================================= */}

      <section className="relative px-5 py-32 md:px-10 md:py-44">
        <div className="nubi-halo-jour pointer-events-none absolute right-0 top-0 h-[500px] w-[500px] rounded-full blur-[150px]" />

        <div className="relative mx-auto max-w-[1200px]">
          <div className="grid grid-cols-1 gap-20 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="mb-7 text-[9px] uppercase tracking-[0.3em] text-rouge-vin">
                Notre cuisine
              </p>

              <h2 className="font-revolve text-[55px] leading-[0.9] tracking-[-0.025em] md:text-[88px]">
                La nature
                <br />
                <span className="text-rouge">comme origine.</span>
              </h2>
            </div>

            <div className="flex items-end lg:col-span-5">
              <div>
                <p className="text-[15px] leading-8 text-encre/70">
                  <span className="font-revolve">NUBI</span> imagine une cuisine qui ne cherche pas à en faire trop.
                  Elle observe le produit, respecte son caractère et construit
                  autour de lui.
                </p>

                <p className="mt-6 text-[15px] leading-8 text-encre/70">
                  Une cuisine vivante, précise et profondément attachée à son
                  environnement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          THREE PRINCIPLES
      ========================================================= */}

      {/* Trois principes : la photographie se montre, elle ne sert plus de
         fond d'encre. Elle reste voilée là où l'écriture se pose — en bas, où
         le titre et la phrase trempent dans le noir plein, et en haut, où le
         numéro cherche une assiette assez sombre pour lui — mais le ventre de
         l'image, entre les deux, respire. Le dégradé descend donc du noir à
         un voile léger puis remonte : trois paliers, jamais un voile uniforme
         qui éteindrait la photo.

         L'écriture, elle, se dit explicitement claire : la page est de jour
         et son `text-encre` descendait jusqu'ici dans le bandeau, donc le
         titre s'écrivait en noir sur du noir. Ici `text-ivoire` reprend sa
         valeur de nuit (le bandeau porte `bg-noir-profond`), et le numéro
         prend la braise claire, seule rougeur qui tienne sur un fond voilé. */}
      <section className="border-y border-white/10 bg-noir-profond">
        <div className="grid grid-cols-1 md:grid-cols-3">
          {dishes.map((item, index) => (
            <div
              key={item.number}
              className={`group relative min-h-[620px] overflow-hidden border-white/10 ${
                index !== dishes.length - 1 ? "md:border-r" : ""
              }`}
            >
              {/* La photo ne se paie plus l'extinction : à `opacity-60` +
                  `grayscale-[0.6]` sous un voile plein cadre, elle ne rendait
                  plus que 9 à 11 % de sa lumière et 10 à 12 % de sa couleur
                  (mesuré source vs rendu, canvas). Elle reprend sa pleine
                  valeur et c'est la BANDE DU BAS, opaque sous le titre, qui
                  tient l'écriture ; le haut ne garde qu'un liseré court pour
                  le numéro.

                  BANDE = BLOC DE TEXTE (mesuré le 2026-10-17) : à `h-[46%]`
                  le pied de bande tombait sous les trois titres, 1,53 à
                  2,83:1 au min. À 58 % et `via` 85, le titre le plus haut
                  (48 px) tient 4,48 contre 2,82, le corps atténué 9,34, et
                  0 % des pixels passent sous le seuil. Le numéro du haut, à
                  9 px, se lit déjà à 5,6 sur le voile de 16 % : les photos de
                  grill sont sombres en tête de cadre, le liseré n'a pas eu à
                  monter. */}
              <img
                src={item.image}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-[1.045]"
              />

              <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-noir via-noir/85 to-transparent" />

              <div className="absolute inset-x-0 top-0 h-[16%] bg-gradient-to-b from-noir/70 to-transparent" />

              <div className="relative flex min-h-[620px] flex-col justify-between p-7 md:p-9">
                <span className="text-[9px] tracking-[0.25em] text-rouge-clair">
                  [{item.number}]
                </span>

                <div>
                  <h3 className="font-revolve text-[48px] leading-none text-ivoire">
                    {item.title}
                  </h3>

                  <p className="mt-5 max-w-sm text-sm leading-7 text-ivoire/80">
                    {item.text}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================
          FEATURE DISH
      ========================================================= */}

      <section className="px-5 py-32 md:px-10 md:py-44">
        <div className="mx-auto max-w-[1300px]">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20">
            <div className="relative order-2 aspect-[4/5] overflow-hidden lg:order-1 lg:col-span-6">
              <img
                src={NUBI_IMAGES.plats.calamars}
                alt=""
                className="h-full w-full object-cover"
              />

              {/* L'étiquette de 8 px se suffit du quart du bas : le voile
                  plein cadre à 50 % d'encre grisait l'assiette. */}
              <div className="absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-noir/75 to-transparent" />

              <span className="absolute bottom-6 left-6 text-[8px] uppercase tracking-[0.25em] text-white/75">
                Une création <span className="font-revolve">NUBI</span>
              </span>
            </div>

            <div className="flex flex-col justify-center lg:order-2 lg:col-span-6">
              <p className="mb-6 text-[9px] uppercase tracking-[0.3em] text-rouge-vin">
                L'assiette
              </p>

              <h2 className="font-revolve text-[58px] leading-[0.9] md:text-[90px]">
                Chaque
                <br />
                détail
                <br />
                <span className="text-rouge">compte.</span>
              </h2>

              <p className="mt-9 max-w-md text-[15px] leading-8 text-encre/70">
                Une assiette <span className="font-revolve">NUBI</span> se construit comme une composition. Texture,
                température, acidité, profondeur et contraste trouvent leur
                équilibre autour du produit.
              </p>

              <Link
                href="/carte"
                className="mt-9 flex w-fit items-center gap-5 border-b border-encre/20 pb-3 text-[9px] uppercase tracking-[0.22em] text-encre transition hover:border-rouge-vin hover:text-rouge-vin"
              >
                Découvrir la carte
                <span>↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          MENU
      ========================================================= */}

      {/* La bande de la carte était posée sur la perle (#d2d9dc), une des
          nuances d'argent retirées du site : elle reprend le blanc de la page
          et se sépare de la bande sombre par le trait que celle-ci porte déjà
          à son pied. */}
      <section className="relative overflow-hidden px-5 py-32 text-noir md:px-10 md:py-40">
        <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-rouge/10 blur-[120px]" />

        <div className="relative mx-auto max-w-[1100px]">
          <div className="text-center">
            <p className="text-[9px] uppercase tracking-[0.3em] text-[#7F3038]">
              L'expérience
            </p>

            <h2 className="mt-6 font-revolve text-[58px] leading-none md:text-[90px]">
              La carte
            </h2>

            {carteSections[0]?.intro ? (
              <p className="mx-auto mt-7 max-w-lg text-sm leading-7 text-black/65">
                {carteSections[0].intro}
              </p>
            ) : null}
          </div>

          <div className="mt-20 divide-y divide-black/15 border-y border-black/15">
            {isCarteLoading
              ? [0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className="grid grid-cols-1 gap-8 py-10 md:grid-cols-[80px_1fr_auto] md:items-center"
                  >
                    <span className="h-3 w-6 animate-pulse bg-black/10" />

                    <div>
                      <span className="block h-9 w-2/3 max-w-[280px] animate-pulse bg-black/10" />

                      <span className="mt-3 block h-4 w-3/4 max-w-[420px] animate-pulse bg-black/10" />
                    </div>

                    <span className="hidden h-4 w-4 animate-pulse bg-black/10 md:block" />
                  </div>
                ))
              : carteItems.map((item, index) => (
                  <Link
                    href={itemHref(item)}
                    key={`${item.sectionSlug}-${item.slug}`}
                    className="group grid grid-cols-1 gap-8 py-10 transition md:grid-cols-[80px_1fr_auto] md:items-center"
                  >
                    <span className="text-[9px] tracking-[0.2em] text-[#7F3038]">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div>
                      <h3 className="font-revolve text-[34px] md:text-[42px]">
                        {item.name}
                      </h3>

                      <p className="mt-3 max-w-lg text-sm leading-6 text-black/65">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-10 md:block md:text-right">
                      <span className="ml-5 text-xl transition group-hover:translate-x-2">
                        →
                      </span>
                    </div>
                  </Link>
                ))}
          </div>

          <div className="mt-14 flex justify-center">
            <Link
              href="/carte"
              className="nubi-bouton nubi-bouton-fruste nubi-bouton-table inline-flex h-14 items-center justify-center px-10 text-[9px] uppercase tracking-[0.22em]"
            >
              Découvrir toute la carte
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================
          THE PLACE
      ========================================================= */}

      <section className="relative min-h-[800px] overflow-hidden">
        <img
          src={NUBI_IMAGES.salleLumiereBleue}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Le texte est en bas à gauche : c'est là que la nappe tient, plus
            sur les 60 % du cadre que le voile plat assombrissait (loi du
            2026-10-17). */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-black/80 to-transparent" />

        <div className="nubi-nuit relative z-10 mx-auto flex min-h-[800px] max-w-[1500px] items-end px-5 pb-16 md:px-10 md:pb-20">
          <div className="max-w-3xl">
            <p className="mb-6 text-[9px] uppercase tracking-[0.3em] text-rouge-clair">
              Le lieu
            </p>

            <h2 className="font-revolve text-[58px] leading-[0.88] md:text-[100px] text-ivoire">
              Une salle
              <br />
              <span className="text-rouge">hors du temps.</span>
            </h2>

            <p className="mt-8 max-w-xl text-[15px] leading-8 text-ivoire/80">
              Matières brutes, lumière tamisée et architecture ouverte sur la
              nature. Le restaurant a été pensé comme un écrin pour laisser la
              cuisine occuper le premier rôle.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          GALLERY
      ========================================================= */}

      <section className="px-5 py-32 md:px-10 md:py-40">
        <div className="mx-auto max-w-[1300px]">
          <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div>
              <p className="mb-5 text-[9px] uppercase tracking-[0.3em] text-rouge-vin">
                L'univers <span className="font-revolve">NUBI</span>
              </p>

              <h2 className="font-revolve text-[55px] leading-none md:text-[82px]">
                Matière.
                <br />
                <span className="text-rouge">Lumière.</span>
              </h2>
            </div>

            <p className="max-w-sm text-sm leading-7 text-encre/70">
              Une expérience où l'espace, la cuisine et la lumière racontent
              la même histoire.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {isGalleryLoading
              ? [0].map((row) => (
                  <Fragment key={row}>
                    <div className="h-[560px] animate-pulse bg-encre/10 md:col-span-7" />

                    <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
                      <div className="h-[270px] animate-pulse bg-encre/10" />

                      <div className="h-[270px] animate-pulse bg-encre/10" />
                    </div>
                  </Fragment>
                ))
              : galleryRows.map((row, rowIndex) => (
                  <Fragment key={rowIndex}>
                    <div className="h-[560px] overflow-hidden md:col-span-7">
                      <img
                        src={row[0]}
                        alt={`Le restaurant du NUBI à table, image ${rowIndex * GALLERY_CHUNK + 1}`}
                        className="h-full w-full object-cover transition duration-1000 hover:scale-105"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1">
                      {row.slice(1).map((image, offset) => (
                        <div key={image} className="h-[270px] overflow-hidden">
                          <img
                            src={image}
                            alt={`Le restaurant du NUBI à table, image ${rowIndex * GALLERY_CHUNK + offset + 2}`}
                            className="h-full w-full object-cover transition duration-1000 hover:scale-105"
                          />
                        </div>
                      ))}
                    </div>
                  </Fragment>
                ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          SORTIE DE PAGE — LA NUIT, PAS LA RÉSERVATION
      ========================================================= */}

      <section className="relative overflow-hidden border-t border-white/10 bg-noir-profond px-5 py-32 md:px-10 md:py-44">
        <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#681923]/20 blur-[150px]" />

        <div className="relative mx-auto max-w-[1000px] text-center">
          <p className="text-[9px] uppercase tracking-[0.3em] text-rouge-clair">
            <span className="font-revolve">NUBI</span> Gastronomique
          </p>

          <h2 className="mt-7 font-revolve text-[62px] leading-[0.88] md:text-[105px] text-ivoire">
            Le dîner
            <br />
            <span className="text-rouge">continue.</span>
          </h2>

          <p className="mx-auto mt-9 max-w-md text-sm leading-7 text-ivoire/80">
            Passé le dernier plat, la boîte s&apos;ouvre à l&apos;étage.
            Prolongez la soirée jusqu&apos;au bout de la nuit.
          </p>

          {/* La réservation est déjà dans le header et dans le pied : la
              sortie du restaurant ouvre la porte d'au-dessus. */}
          <Link
            href="/club"
            className="nubi-bouton nubi-bouton-table mt-10 inline-flex h-14 items-center justify-center px-10 text-[9px] uppercase tracking-[0.22em]"
          >
            La boîte, après dîner
          </Link>
        </div>
      </section>

      {/* =========================================================
          FOOTER MINIMAL
      ========================================================= */}

    </main>
  );
}