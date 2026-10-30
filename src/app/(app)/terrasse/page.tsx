"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ArrowDown, MapPin } from "lucide-react";
import { NUBI_IMAGES, TERRACE_GALLERY } from "@/lib/nubi/images";
import {
  fetchGallery,
  fetchMenu,
  type ApiGalleryAlbum,
} from "@/lib/nubi/api";
import { CONTACT } from "@/lib/nubi/brand";
import {
  menuSections,
  type MenuItem,
  type MenuSection,
} from "@/lib/nubi/menu";
import {
  Cta,
  Display,
  Eyebrow,
  PageHero,
  SectionHeading,
} from "@/app/(app)/components/nubi-ui";
import {
  CarteCards,
  type PastilleDeCarte,
} from "@/app/(app)/components/carte-cards";

/* =========================================================
   LES TERRASSES

   Le fronton reste propre à la page : la lumière du dehors, son or,
   sa mer. ORDRE DU 2026-10-30 — « harmonise un peu le design de la page
   "Les terrasses" ». La page reprend donc le rythme et les cartes de
   `/carte`, sur le blanc de la marque :

     · la bande juste sous le fronton garde « LE MÊME LIEU, TROIS
       LUMIÈRES. » : le titre monumental à gauche, le grand propos et les
       trois temps à droite — le même couple que l'ouverture de `/carte` ;
     · la table et le bar ont chacun leur section, comme « 01 / La
       cuisine » et « 02 / Le bar » sur `/carte`, avec le même en-tête,
       la même porte de section et la même grille de quatre cartes
       (`CarteCards`, écrit une fois pour les deux pages) ;
     · la galerie de cadres bordés et la fiche de lieu gardent leur dessin,
       mais sur les mêmes filets et les mêmes réserves que la carte.

   La palette, elle, reste celle du dehors : l'or du sunset et le bleu de
   mer dans les pastilles, jamais le néon de la boîte. La page s'arrête sur
   « Le lieu » — aucun bandeau de sortie.

   TROIS LOIS TENUES
   · aucune écriture ne se pose sur une image hors du titre de carte,
     qui porte sa propre nappe et son chiffre ;
   · chaque visuel n'apparaît qu'UNE fois sur la page ;
   · les photographies de studio gardent leur fond noir.
========================================================= */

/* Les trois temps du jour. Le titre du troisième temps était « Sunset » ;
   la maison parle français depuis le 2026-10-22, il devient « Soir ». La
   pastille de la première bande ne garde que le mot : les photographies
   des trois moments sont désormais dans la galerie, pas dans des cartes. */
const moments = [
  { number: "01", title: "Matin", label: "Lumière douce" },
  { number: "02", title: "Après-midi", label: "Plein soleil" },
  { number: "03", title: "Soir", label: "Heure dorée" },
];

/* L'écriture des moments reprend trois métaux du dehors — l'or clair, le
   bleu de mer et l'or profond — descendus à leur valeur lisible sur le
   blanc. La pastille des cartes, elle, vit dans `PALETTE_DES_CARTES`, juste
   en dessous. */
const ECRITURE_DES_MOMENTS = ["#8a6a1e", "#17657a", "#8a6a1e"];

/* La palette des cartes de la terrasse : les trois mêmes métaux, écrits
   dans la forme attendue par `CarteCards`. La grille, elle, est celle de
   `/carte` — seul le lieu change de couleurs. */
const PALETTE_DES_CARTES: readonly PastilleDeCarte[] = [
  { bg: "#e2c47b", fg: "#0a0a0b" },
  { bg: "#46bce4", fg: "#0a0a0b" },
  { bg: "#c9a349", fg: "#0a0a0b" },
];

/* Les plats et les verres, choisis PAR IDENTITÉ — le slug de la base — et
   non par rang : un réordonnancement de la carte dans l'admin ne change pas
   la sélection de la page. Quatre par service, comme sur `/carte`. */
const PLATS = ["poisson-braise", "neems-poulets", "calamars-ail-persil"];
const COCKTAILS = ["nubi-vibes", "passion-royale", "aperol-spritz"];

/* La sélection se fait par identité, dans l'ordre de `choix` ; un slug
   absent ne laisse pas de trou — le service se complète avec les autres
   lignes de sa section, dans l'ordre de la carte. */
function choisir(
  items: MenuItem[],
  choix: readonly string[],
  limite: number,
): MenuItem[] {
  const parSlug = new Map(items.map((item) => [item.slug, item]));

  const demandes = choix
    .map((slug) => parSlug.get(slug))
    .filter((item): item is MenuItem => Boolean(item));

  const reste = items.filter((item) => !choix.includes(item.slug));

  return [...demandes, ...reste].slice(0, limite);
}

/* Le seul visuel que la page écarte de sa mosaïque est son fronton. Depuis
   que les trois temps ne portent plus de photographie, leurs images sont
   rendues à la galerie, avec le reste de l'album. Le tri se fait par nom de
   fichier. */
const DEJA_MONTRES: readonly string[] = [NUBI_IMAGES.terrasseVueJour];

const GALERIE_CELLULES = 8;

const FALLBACK_GALLERY: string[] = TERRACE_GALLERY.filter(
  (url) => !DEJA_MONTRES.includes(url)
);

function albumUrls(albums: ApiGalleryAlbum[]): string[] {
  const [album] = [...albums].sort(
    (left, right) => left.position - right.position
  );

  if (!album) {
    return [];
  }

  return [...album.images]
    .sort((left, right) => left.position - right.position)
    .map((image) => image.media?.url ?? "")
    .filter((url) => url.length > 0 && !DEJA_MONTRES.includes(url))
    .slice(0, GALERIE_CELLULES);
}

export default function TerrassePage() {
  const [gallery, setGallery] = useState<string[] | null>(null);
  const [isGalleryLoading, setIsGalleryLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetchGallery("TERRASSE")
      .then((albums) => {
        const urls = albumUrls(albums);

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

  const images = gallery ?? FALLBACK_GALLERY;

  const photo = (index: number) =>
    images[index] || FALLBACK_GALLERY[index % FALLBACK_GALLERY.length];

  /* La carte vient de `/api/menu` : le fichier statique ne sert que de
     premier rendu, le temps que la base réponde. */
  const [carte, setCarte] = useState<MenuSection[]>(menuSections);

  useEffect(() => {
    let cancelled = false;

    fetchMenu()
      .then((data) => {
        if (!cancelled && data.length > 0) {
          setCarte(data);
        }
      })
      .catch(() => {
        /* Le fichier statique reste en place. */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const tableItems = choisir(
    carte.find((section) => section.slug === "la-table")?.items ?? [],
    PLATS,
    4,
  );

  const cocktailItems = choisir(
    carte.find((section) => section.slug === "cocktails")?.items ?? [],
    COCKTAILS,
    4,
  );

  return (
    <main className="nubi-jour nubi-terrasse bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.terrasseVueJour}
        alt="Les terrasses du NUBI vues de jour, tables à l'ombre et ciel ouvert"
        eyebrow="Cotonou · Terrasse"
        title="Dehors."
        accent="Au soleil."
        lead="Des tables sous les arbres, face à l'eau, du premier café au coucher du soleil."
        cta="Voir la carte"
        ctaHref="/carte"
        tone="lumiere"
        align="center"
        footer={
          <>
            <span>
              {CONTACT.address.street} · {CONTACT.address.city}
            </span>

            <span className="hidden items-center gap-3 md:flex">
              Découvrir
              <ArrowDown className="h-3 w-3" />
            </span>
          </>
        }
      />

      {/* Le corps de la page reste sur le blanc de la marque : ORDRE DU
          2026-10-30 — « met le fond de la terrasse en blanc ». La grammaire
          de `/club` est conservée (sections, cartes bordées, galerie), mais
          elle se lit désormais sur la dalle claire. */}
      <div className="nubi-jour relative overflow-hidden bg-blanc text-encre">
        {/* =========================================================
            01 — LA JOURNÉE
        ========================================================= */}

        <section
          id="heures"
          className="relative overflow-hidden border-b border-encre/10 py-28 md:py-40"
        >
          <div className="nubi-shell relative z-10">
            <div className="grid gap-16 md:grid-cols-[0.7fr_1.3fr] md:items-center">
              <div>
                <div className="mb-6 flex items-center gap-4">
                  <span className="h-2 w-2 rounded-full bg-encre" />

                  <Eyebrow tone="or">01 / La journée</Eyebrow>
                </div>

                <Display className="text-[clamp(2.1rem,4.6vw,4.1rem)]">
                  LE MÊME LIEU,
                  <br />
                  <span className="text-or">TROIS LUMIÈRES.</span>
                </Display>
              </div>

              <div>
                <p className="max-w-[850px] font-revolve text-3xl leading-[1.05] tracking-[-0.02em] text-ivoire md:text-5xl">
                  Un café quand l&apos;air est encore frais, un déjeuner à
                  l&apos;ombre des cabanes, un verre quand le{" "}
                  <span className="text-or">soir tombe.</span>
                </p>

                <div className="mt-12 grid gap-4 md:grid-cols-3">
                  {moments.map((moment, index) => (
                    <div
                      key={moment.number}
                      className="relative overflow-hidden border border-encre/10 bg-perle p-6 transition-all duration-500 hover:border-or"
                    >
                      <span
                        className="absolute -right-3 -top-6 text-8xl opacity-10"
                        style={{ color: ECRITURE_DES_MOMENTS[index % ECRITURE_DES_MOMENTS.length] }}
                        aria-hidden="true"
                      >
                        {moment.number}
                      </span>

                      <span
                        className="relative z-10 block text-xl font-medium"
                        style={{ color: ECRITURE_DES_MOMENTS[index % ECRITURE_DES_MOMENTS.length] }}
                      >
                        {moment.title}
                      </span>

                      <span className="relative z-10 mt-2 block text-[10px] uppercase tracking-[0.22em] text-ivoire/60">
                        {moment.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            02 — LA TABLE
            La sélection de la table, dans la grille de `/carte`.
        ========================================================= */}

        <section
          id="carte"
          className="relative overflow-hidden border-b border-encre/10 py-28 md:py-40"
        >
          <div className="nubi-shell relative z-10">
            <div className="mb-20 flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="02 / La table"
                title="LA"
                accent="TABLE."
                tone="or"
              />

              <div className="max-w-[350px]">
                <p className="text-sm leading-7 text-ivoire/65">
                  Braisés, grillades et plats à partager : ce qui sort de la
                  cuisine se pose au centre de la table.
                </p>

                <Cta
                  href="/carte/la-table"
                  variant="outline"
                  className="mt-7 lg:whitespace-nowrap"
                >
                  Toute la table
                </Cta>
              </div>
            </div>

            <CarteCards items={tableItems} palette={PALETTE_DES_CARTES} />
          </div>
        </section>

        {/* =========================================================
            03 — LE BAR
        ========================================================= */}

        <section
          id="bar"
          className="relative overflow-hidden border-b border-encre/10 py-28 md:py-40"
        >
          <div className="nubi-shell relative z-10">
            <div className="mb-20 flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="03 / Le bar"
                title="COCKTAILS"
                accent="SIGNATURES."
                tone="or"
              />

              <div className="max-w-[350px]">
                <p className="text-sm leading-7 text-ivoire/65">
                  Ce que le bar mixe arrive quand le soleil descend sur
                  l&apos;eau : fruité, épicé, toujours servi bien froid.
                </p>

                <Cta
                  href="/carte/cocktails"
                  variant="outline"
                  className="mt-7 lg:whitespace-nowrap"
                >
                  Notre sélection de cocktails
                </Cta>
              </div>
            </div>

            <CarteCards items={cocktailItems} palette={PALETTE_DES_CARTES} />
          </div>
        </section>

        {/* =========================================================
            04 — LA GALERIE
        ========================================================= */}

        <section
          id="galerie"
          className="relative overflow-hidden border-b border-encre/10 py-28 md:py-40"
        >
          <div className="nubi-shell relative z-10">
            <div className="mb-16 flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="04 / La galerie"
                title="LES TABLES,"
                accent="LA LUMIÈRE."
                tone="or"
              />

              <p className="max-w-[320px] text-sm leading-7 text-ivoire/70">
                Les mêmes tables, la même lumière, selon l&apos;heure où
                l&apos;on s&apos;assoit.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {isGalleryLoading
                ? Array.from({ length: GALERIE_CELLULES }).map((_, index) => (
                    <div
                      key={`skeleton-${index}`}
                      className="aspect-[3/4] animate-pulse border border-encre/10 bg-perle"
                    />
                  ))
                : Array.from({ length: GALERIE_CELLULES }).map((_, index) => (
                    <div
                      key={photo(index)}
                      className="group relative aspect-[3/4] overflow-hidden border border-encre/10 transition-colors duration-500 hover:border-encre"
                    >
                      <Image
                        src={photo(index)}
                        alt={`La terrasse, image ${index + 1} sur ${GALERIE_CELLULES}`}
                        fill
                        sizes="(min-width: 768px) 26vw, 52vw"
                        className="object-cover transition duration-700 group-hover:scale-105"
                      />
                    </div>
                  ))}
            </div>

            <div className="mt-14 flex justify-center">
              <Cta href="/galerie" variant="outline">
                Toute la galerie
              </Cta>
            </div>
          </div>
        </section>

        {/* =========================================================
            05 — LE LIEU
        ========================================================= */}

        <section id="lieu" className="relative overflow-hidden py-28 md:py-40">
          <div className="nubi-shell relative z-10">
            <div className="grid gap-12 md:grid-cols-2 md:items-center">
              <div>
                <div className="mb-6 flex items-center gap-4">
                  <span className="h-2 w-2 rounded-full bg-encre" />

                  <Eyebrow tone="or">05 / Le lieu</Eyebrow>
                </div>

                <Display className="text-[clamp(2.1rem,4.6vw,4.1rem)]">
                  VINGT MINUTES
                  <br />
                  <span className="text-metal">HORS DE LA VILLE.</span>
                </Display>

                <p className="mt-7 max-w-md text-sm leading-7 text-ivoire/65">
                  La terrasse est la première chose que l&apos;on voit en
                  arrivant : une ligne de tables face à l&apos;eau, à Togbin,
                  sur la Route des Pêches.
                </p>
              </div>

              <div className="relative overflow-hidden border border-encre/10 bg-perle p-8 transition-all duration-500 hover:border-encre md:p-12">
                <div className="mb-10 flex h-20 w-20 items-center justify-center rounded-full border border-or/40 bg-blanc text-or">
                  <MapPin size={30} />
                </div>

                <h3 className="font-revolve text-3xl leading-none tracking-[-0.02em] text-ivoire">
                  {CONTACT.address.district} · {CONTACT.address.city}
                </h3>

                <p className="mt-3 max-w-[400px] text-sm leading-7 text-ivoire/65">
                  {CONTACT.address.street} — pour un déjeuner, un goûter ou un
                  verre au coucher du soleil.
                </p>

                <Cta
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
                  variant="outline"
                  newTab
                  className="mt-10"
                >
                  Voir l&apos;itinéraire
                </Cta>

                <div
                  className="absolute -bottom-20 -right-20 h-60 w-60 rounded-full border-[35px] border-or/10"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
