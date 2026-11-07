"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { IMAGE_ALTS, NUBI_IMAGES } from "@/lib/nubi/images";
import { PageHero } from "../components/nubi-ui";
import { NUBI_VIDEO_HERO } from "@/lib/nubi/media";
import {
  fetchGallery,
  type ApiGalleryAlbum,
} from "@/lib/nubi/api";

/* =========================================================
   LA GALERIE EN PROFIL — 2026-11-04

   « le style que tu as fait actuellement, on va l'utiliser pour la
   galerie ». Ce qui était l'accueil en profil devient la galerie ; les
   albums de la base s'y ajoutent en tête du fil.

   (Version d'origine : l'accueil en profil.)

   « je veux un truc simple comme la toute première version, avec beaucoup
   d'images. Disons que c'est plus un profil Insta qu'une page. Je veux du
   blanc pur, du violet et du marron. »

   La page se lit comme un profil :
     · l'en-tête — la marque, ses chiffres vrais, sa bio, trois portes ;
     · les « à la une » — six vignettes vers les pages du lieu ;
     · les onglets — Tout, Terrasse, Table, Nuit, Cocktails ;
     · la grille serrée — le film en premier, puis les photographies du dossier
       `public` et les albums de la base, qui s'ouvrent en grand. Les soirées à
       venir n'y sont plus épinglées depuis le même jour (« retirer les
       evenements de la gallerie ») : la galerie ne montre que des images, les
       rendez-vous tiennent `/events`, `/club` et la barre du bandeau.

   Blanc pur pour fond. Le violet tient ce qui agit (portes, onglet actif,
   épingles) ; le brun tient ce qui range (filets, étiquettes, survol).
   Les ronds d'Instagram deviennent des carrés : la loi des arrondis
   (2 px au plus) tient.

   Les versions précédentes restent à côté (`page.tsx.avant-…-04-11`).
========================================================= */

const VIOLET = "#6b3f27";
/* Le framboise de la maison : ce qui se lit et ce qui range. */
const BRUN = "#8f5530";
const ENCRE = "#1c1714";

type Famille = "terrasse" | "table" | "nuit" | "cocktails";

const ONGLETS: { id: Famille | "tout"; label: string }[] = [
  { id: "tout", label: "Tout" },
  { id: "terrasse", label: "Terrasse" },
  { id: "table", label: "Table" },
  { id: "nuit", label: "Nuit" },
  { id: "cocktails", label: "Cocktails" },
];

/* Les fichiers trop sombres ou redits (façades de nuit presque noires,
   doublons de pose) ne passent pas dans la grille. */
const ECARTES = new Set([
  "facade-nuit-1",
  "facade-nuit-2",
  "facade-nuit-3",
  "facade-nuit-4",
  "facade-nuit-5",
  "nubi-facade-plein-pied",
  "nubi-nuit-illumine-2",
  "nubi-nuit-illumine-3",
  "privatisation-hero",
  "nubi-entree-soiree",
  "facade-nuit-large",
  "nubi-nuit-illumine-1",
]);

function familleDe(slug: string): Famille {
  if (slug.startsWith("cocktail-")) return "cocktails";
  if (slug.startsWith("plat-") || slug.startsWith("plateau-") || slug.startsWith("evenement-") || slug.startsWith("table-partage")) return "table";
  if (slug.startsWith("terrasse-") || slug.startsWith("table-")) return "terrasse";
  return "nuit";
}

/* La légende : celle du catalogue quand elle existe ; sinon le nom du plat
   ou du cocktail, lu dans le fichier ; sinon une phrase de la famille. */
const LEGENDES_DE_FAMILLE: Record<Famille, string> = {
  terrasse: "Les terrasses du NUBI",
  table: "À la table du NUBI",
  nuit: "Une nuit au NUBI",
  cocktails: "Un cocktail de la maison",
};

function legendeDe(slug: string, famille: Famille) {
  if (IMAGE_ALTS[slug]) return IMAGE_ALTS[slug];
  const nom = slug.match(/^(cocktail|plat|plateau)-(.+)$/)?.[2];
  if (nom) {
    const propre = nom.replace(/-(photo|\d)$/, "").replace(/-/g, " ");
    return propre.charAt(0).toUpperCase() + propre.slice(1);
  }
  return LEGENDES_DE_FAMILLE[famille];
}

type Photo = { src: string; slug: string; famille: Famille; legende: string };

/* Toutes les photos du catalogue, une fois chacune, mêlées par famille
   pour que l'onglet « Tout » alterne la terrasse, la table, la nuit et
   les cocktails comme un vrai fil. */
/* Le catalogue range les plats et les cocktails dans des sous-objets : on
   le parcourt en profondeur pour n'en oublier aucun. */
function toutesLesSources(valeur: unknown): string[] {
  if (typeof valeur === "string") return [valeur];
  if (valeur && typeof valeur === "object") return Object.values(valeur).flatMap(toutesLesSources);
  return [];
}

const PHOTOS: Photo[] = (() => {
  const vues = new Set<string>();
  const parFamille: Record<Famille, Photo[]> = { terrasse: [], table: [], nuit: [], cocktails: [] };
  for (const src of toutesLesSources(NUBI_IMAGES)) {
    if (!src.startsWith("/images/") || vues.has(src)) continue;
    vues.add(src);
    const slug = src.replace(/^\/images\//, "").replace(/\.[a-z]+$/, "");
    if (ECARTES.has(slug)) continue;
    const famille = familleDe(slug);
    parFamille[famille].push({ src, slug, famille, legende: legendeDe(slug, famille) });
  }
  const ordre: Famille[] = ["nuit", "terrasse", "cocktails", "table"];
  const mele: Photo[] = [];
  for (let rang = 0; ordre.some((f) => parFamille[f][rang]); rang += 1) {
    for (const f of ordre) {
      const photo = parFamille[f][rang];
      if (photo) mele.push(photo);
    }
  }
  return mele;
})();


/* 2026-11-04 — « ajoute 2 rangées », deux fois : douze rangées de trois au
   premier affichage ; puis « rajouter 2 ranges d'images sur la gallerie » le
   même jour : quatorze rangées, donc quarante-deux cadres. Le pas de la suite
   (« Voir plus de photos », +12) ne bouge pas.
   Les soirées épinglées qui tenaient deux cadres en tête du fil sont retirées
   par le même ordre (« retirer les evenements de la gallerie ») : le fil ne
   montre plus que des images, et le compte du fronton reste le leur. */
const PAS = 60;

/* La partition de la planche : sept cadres qui se répètent. Chaque entrée dit,
   sur mobile (deux colonnes) puis sur la grille de douze, la largeur, la
   colonne de départ quand elle est forcée, la proportion et le décalage
   vertical. Une colonne de départ plus petite que le curseur renvoie le cadre
   à la rangée suivante ; une colonne sautée laisse du blanc. Les classes sont
   écrites en entier : Tailwind ne devine pas celles qu'on assemble. */
const PLANCHE: readonly string[] = [
  "aspect-[4/5] md:col-span-4 md:aspect-[4/5]",
  "aspect-square md:col-span-4 md:col-start-6 md:mt-20 md:aspect-[4/5]",
  "aspect-[3/4] md:col-span-3 md:col-start-10 md:mt-6 md:aspect-[3/4]",
  "aspect-[3/4] mt-6 md:col-span-3 md:col-start-2 md:mt-0 md:aspect-[3/4]",
  "aspect-[4/5] md:col-span-4 md:col-start-6 md:mt-10 md:aspect-[4/3]",
  "aspect-square mt-6 md:col-span-3 md:col-start-10 md:mt-0 md:aspect-[4/5]",
  "col-span-2 aspect-[16/10] md:col-span-7 md:col-start-3 md:aspect-[16/9]",
];

export default function GaleriePage() {
  const [onglet, setOnglet] = useState<Famille | "tout">("tout");
  const [visibles, setVisibles] = useState(PAS);
  const [ouverte, setOuverte] = useState<number | null>(null);
  const [albums, setAlbums] = useState<ApiGalleryAlbum[]>([]);

  /* Les albums de la base : ce que l'équipe ajoute depuis l'administration
     passe en tête du fil, rangé dans la famille de son espace. */
  useEffect(() => {
    let cancelled = false;
    fetchGallery()
      .then((result) => {
        if (!cancelled) setAlbums(result);
      })
      .catch(() => {
        /* Le catalogue du dossier `public` suffit. */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toutes = useMemo(() => {
    const dejaLa = new Set(PHOTOS.map((photo) => photo.src));
    const famillesDesEspaces: Record<string, Famille> = {
      TERRASSE: "terrasse",
      RESTAURANT: "table",
      BOITE: "nuit",
    };
    const venues: Photo[] = [];
    for (const album of albums) {
      const famille = famillesDesEspaces[album.space?.type ?? ""] ?? "nuit";
      for (const image of album.images ?? []) {
        const src = image.media?.url ?? "";
        if (!src || dejaLa.has(src)) continue;
        dejaLa.add(src);
        venues.push({
          src,
          slug: src,
          famille,
          legende: image.alt?.trim() || image.caption?.trim() || album.title,
        });
      }
    }
    return [...venues, ...PHOTOS];
  }, [albums]);



  const photos = onglet === "tout" ? toutes : toutes.filter((photo) => photo.famille === onglet);
  const montrees = photos.slice(0, visibles);
  const courante = ouverte !== null ? montrees[ouverte] : null;

  /* La visionneuse : Échap ferme, les flèches passent d'une photo à l'autre. */
  useEffect(() => {
    if (ouverte === null) return;
    function touche(event: KeyboardEvent) {
      if (event.key === "Escape") setOuverte(null);
      if (event.key === "ArrowRight") setOuverte((n) => (n === null ? n : (n + 1) % montrees.length));
      if (event.key === "ArrowLeft") setOuverte((n) => (n === null ? n : (n - 1 + montrees.length) % montrees.length));
    }
    document.addEventListener("keydown", touche);
    const avant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", touche);
      document.body.style.overflow = avant;
    };
  }, [ouverte, montrees.length]);

  function choisit(id: Famille | "tout") {
    setOnglet(id);
    setVisibles(PAS);
  }


  return (
    <main className="nubi-jour bg-white" style={{ color: ENCRE }}>
      {/* LE FRONTON — 2026-11-04 : « crée un vrai hero pour la galerie ». La
          photo de la piste devant la façade, le titre centré en haut comme
          sur `/blog` et `/carte`, et le compte des photos au pied. */}
      <PageHero
        image={NUBI_IMAGES.nuitFacadeDanseurs}
        alt="Des danseurs devant la façade illuminée du NUBI, un soir de fête"
        eyebrow="La galerie"
        title="Le lieu"
        accent="en images."
        lead="Les terrasses, la table, la nuit et les cocktails du NUBI, photographiés au fil des soirées."
        cta="Réserver une table"
        ctaHref="/book"
        cta2="Voir la carte"
        cta2Href="/carte"
        texte="haut"
        footer={
          <>
            <span>{toutes.length} photos</span>
            <span className="hidden md:block">Cotonou · Route des Pêches</span>
          </>
        }
      />

      {/* 2026-11-06 — « prendre 100 % de la largeur tout en restant dans du
          blanc, sans que toutes les images remplissent la largeur » : la
          planche court d'un bord à l'autre de l'écran (aucun plafond de
          largeur), mais chaque cadre n'occupe que quelques colonnes d'une grille
          de douze, à des hauteurs et des décalages qui changent d'un cadre à
          l'autre. Le blanc fait partie de la composition : il reste entre les
          photos, dans les colonnes que personne ne prend. */}
      <div className="w-full px-3 pb-24 pt-4 md:px-6 md:pt-6">
        {/* LES ONGLETS */}
        <div className="flex flex-col gap-4 border-b border-black/10 md:flex-row md:items-end md:justify-between">
          <p className="pt-6 text-[13px] uppercase tracking-[0.3em]" style={{ color: BRUN }}>
            {photos.length} photos
          </p>
          <div role="tablist" aria-label="Filtrer les photos" className="flex gap-6 overflow-x-auto md:gap-12">
            {ONGLETS.map((item) => {
              const actif = onglet === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={actif}
                  onClick={() => choisit(item.id)}
                  className="-mb-px whitespace-nowrap border-b-2 py-4 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors"
                  style={{ borderColor: actif ? VIOLET : "transparent", color: actif ? VIOLET : BRUN }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* LA PLANCHE */}
        <ul className="mt-10 grid grid-cols-2 items-start gap-x-3 gap-y-10 md:mt-16 md:grid-cols-12 md:gap-x-6 md:gap-y-12">
          {onglet === "tout" && NUBI_VIDEO_HERO && (
            <li className={`relative overflow-hidden bg-black ${PLANCHE[0]}`}>
              <video
                className="absolute inset-0 h-full w-full object-cover"
                poster={NUBI_IMAGES.nuitCouplesFaceFacade}
                muted
                autoPlay
                loop
                playsInline
                aria-label="Une soirée au NUBI, en vidéo"
                disablePictureInPicture
              >
                <source src={NUBI_VIDEO_HERO} type="video/mp4" />
              </video>
              <span className="absolute right-3 top-3 text-white drop-shadow" aria-hidden="true">
                <Play size={18} fill="currentColor" />
              </span>
            </li>
          )}

          {montrees.map((photo, index) => (
            <li
              key={photo.src}
              className={`group relative overflow-hidden bg-black/5 ${
                PLANCHE[(index + (onglet === "tout" && NUBI_VIDEO_HERO ? 1 : 0)) % PLANCHE.length]
              }`}
            >
              <button
                type="button"
                onClick={() => setOuverte(index)}
                className="absolute inset-0 block h-full w-full"
                aria-label={`Ouvrir : ${photo.legende}`}
              >
                <img
                  src={photo.src}
                  alt={photo.legende}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <span
                  className="absolute inset-0 flex items-end p-4 text-left text-xs font-medium leading-snug text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:text-sm"
                  style={{ backgroundColor: `${VIOLET}b3` }}
                >
                  {photo.legende}
                </span>
              </button>
            </li>
          ))}
        </ul>

        {photos.length > montrees.length && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibles((n) => n + 15)}
              className="border px-8 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors hover:bg-[#6b3f27] hover:text-white"
              style={{ borderColor: BRUN, color: BRUN, borderRadius: 2 }}
            >
              Voir plus de photos
            </button>
          </div>
        )}
      </div>

      {/* LA VISIONNEUSE */}
      {courante && ouverte !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={courante.legende}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setOuverte(null)}
        >
          <figure className="relative flex max-h-full w-full max-w-3xl flex-col bg-white" style={{ borderRadius: 2 }} onClick={(event) => event.stopPropagation()}>
            <div className="relative min-h-0 flex-1 bg-black">
              <img src={courante.src} alt={courante.legende} className="mx-auto max-h-[78vh] w-auto object-contain" />
            </div>
            <figcaption className="flex items-center justify-between gap-4 px-5 py-4 text-sm">
              <span>
                <span className="font-semibold">nubi.cotonou</span>{" "}
                <span style={{ color: BRUN }}>{courante.legende}</span>
              </span>
              <Link href="/book" className="shrink-0 font-semibold" style={{ color: VIOLET }}>
                Réserver
              </Link>
            </figcaption>
          </figure>

          <button
            type="button"
            aria-label="Fermer"
            onClick={() => setOuverte(null)}
            className="absolute right-4 top-4 text-white"
          >
            <X size={28} />
          </button>
          <button
            type="button"
            aria-label="Photo précédente"
            onClick={(event) => {
              event.stopPropagation();
              setOuverte((n) => (n === null ? n : (n - 1 + montrees.length) % montrees.length));
            }}
            className="absolute left-2 top-1/2 -translate-y-1/2 text-white md:left-6"
          >
            <ChevronLeft size={34} />
          </button>
          <button
            type="button"
            aria-label="Photo suivante"
            onClick={(event) => {
              event.stopPropagation();
              setOuverte((n) => (n === null ? n : (n + 1) % montrees.length));
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-white md:right-6"
          >
            <ChevronRight size={34} />
          </button>
        </div>
      )}
    </main>
  );
}
