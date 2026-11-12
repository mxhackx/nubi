"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { NUBI_IMAGES, TERRACE_GALLERY } from "@/lib/nubi/images";
import {
  fetchGallery,
  fetchMenu,
  type ApiGalleryAlbum,
} from "@/lib/nubi/api";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import {
  menuSections,
  type MenuItem,
  type MenuSection,
} from "@/lib/nubi/menu";
import { HeroClair } from "@/app/(app)/components/hero-clair";
import {
  Bande,
  Etiquette,
  Fiche,
  LienDeFiche,
  Vedette,
} from "@/app/(app)/components/page-blocs";
import { SelectionProgressive } from "@/app/(app)/components/selection-progressive";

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
  { heure: "18:00", title: "Le couchant", label: "L'apéritif face à l'eau" },
  { heure: "19:00", title: "Le dîner", label: "La table dressée sous les cabanes" },
  { heure: "22:00", title: "La nuit", label: "Un dernier verre, la musique monte" },
];

/* L'écriture des moments reprend trois métaux du dehors — l'or clair, le
   bleu de mer et l'or profond — descendus à leur valeur lisible sur le
   blanc. La pastille des cartes, elle, vit dans `PALETTE_DES_CARTES`, juste
   en dessous. */

/* La palette des cartes de la terrasse : les trois mêmes métaux, écrits
   dans la forme attendue par `CarteCards`. La grille, elle, est celle de
   `/carte` — seul le lieu change de couleurs. */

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
    Infinity,
  );

  const cocktailItems = choisir(
    carte.find((section) => section.slug === "cocktails")?.items ?? [],
    COCKTAILS,
    Infinity,
  );

  return (
    <main className="nubi-jour min-h-screen bg-blanc text-encre">
      <HeroClair
        reperes={["Terrasse", `${CONTACT.address.district} · ${CONTACT.address.city}`]}
        title="Dehors,"
        accent="au couchant."
        lead="Des tables face à l'eau, à Togbin. On s'installe au coucher du soleil, on reste jusqu'à la nuit."
        image={NUBI_IMAGES.terrasseVueJour}
        alt="Les terrasses du NUBI, tables dressées face au ciel"
        diaporama={[
          NUBI_IMAGES.terrasseVueJour,
          NUBI_IMAGES.terrasseCabanesAlignees,
          NUBI_IMAGES.terrasseChaisesColoriees,
          NUBI_IMAGES.terrasseVueMer,
        ]}
        principale={{ label: "Réserver une table", href: "/book" }}
        secondaire={{ label: "Voir la carte", href: "#carte" }}
        note="Du mardi au dimanche, dès 18:00"
        fiche={{ label: "Le couchant", value: "18:00" }}
      />

      <Bande id="heures" eyebrow="01 / La soirée" title="Le même lieu, trois lumières" meta="Dès 18:00">
        <ol className="grid gap-7 md:grid-cols-3">
          {moments.map((moment, index) => (
            <li key={moment.heure} className="flex">
              <Fiche className="w-full p-6">
                <div className="flex items-center justify-between">
                  <Etiquette>{`Moment 0${index + 1}`}</Etiquette>
                  <span className="text-sm font-medium tabular-nums text-encre">{moment.heure}</span>
                </div>

                <h3 className="mt-6 font-revolve text-2xl leading-tight tracking-[-0.01em] text-encre">
                  {moment.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-encre/70">{moment.label}</p>
              </Fiche>
            </li>
          ))}
        </ol>
      </Bande>

      <Bande
        id="carte"
        eyebrow="02 / La table"
        title="À partager"
        meta={`${tableItems.length} plats`}
      >
        <SelectionProgressive items={tableItems} nom="plats" />
      </Bande>

      <Bande
        id="bar"
        eyebrow="03 / Le bar"
        title="Cocktails"
        accent="signatures"
        meta={`${cocktailItems.length} cocktails`}
      >
        <SelectionProgressive items={cocktailItems} nom="cocktails" />
      </Bande>

      <Bande
        id="galerie"
        eyebrow="04 / Galerie"
        title="La terrasse en images"
        meta={`${GALERIE_CELLULES} photos`}
        porte={{ href: "/galerie", label: "Toute la galerie" }}
      >
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {Array.from({ length: GALERIE_CELLULES }).map((_, index) =>
            isGalleryLoading ? (
              <div
                key={`skeleton-${index}`}
                className="aspect-[3/4] animate-pulse border border-black/10 bg-noir-profond"
              />
            ) : (
              <div
                key={`${index}-${photo(index)}`}
                className="group relative aspect-[3/4] overflow-hidden border border-black/10"
              >
                <Image
                  src={photo(index)}
                  alt={`La terrasse, image ${index + 1} sur ${GALERIE_CELLULES}`}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
                />
              </div>
            )
          )}
        </div>
      </Bande>

      <Bande id="lieu" eyebrow="05 / Accès" title="Le lieu" meta="20 min du centre">
        <Vedette
          image={NUBI_IMAGES.terrasseVueMer}
          alt="La terrasse du NUBI face à l'eau"
          eyebrow="Togbin"
          coin={CONTACT.address.city}
          title="Vingt minutes hors de la ville."
          pied={
            <>
              <div>
                <Etiquette>Adresse</Etiquette>
                <p className="mt-2 text-sm font-medium text-encre">{CONTACT.address.street}</p>
              </div>
              <LienDeFiche
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`}
                newTab
              >
                Voir l&apos;itinéraire
              </LienDeFiche>
            </>
          }
        >
          <p className="mt-4 max-w-md text-sm leading-7 text-encre/70">
            Des tables face à l&apos;eau, à Togbin, sur la Route des Pêches :
            pour un apéritif au coucher du soleil, un dîner ou un dernier verre.
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-5">
            {HOURS.map((hour) => (
              <div key={hour.days}>
                <dt>
                  <Etiquette>{hour.days}</Etiquette>
                </dt>
                <dd className="mt-2 text-sm font-medium tabular-nums text-encre">{hour.time}</dd>
              </div>
            ))}
          </dl>
        </Vedette>
      </Bande>
    </main>
  );
}
