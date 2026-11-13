"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

/* CE QUI N'ENTRE PAS DANS LA GALERIE — 2026-11-13, « on va éviter de mettre
   les photos utilisées pour les événements, le design du site et les plats
   dans la galerie ». Trois familles de fichiers restent ailleurs :
     · les plats, les plateaux et les cocktails de la carte (`plat-`,
       `plateau-`, `cocktail-`) ;
     · les photos des rendez-vous et des privatisations (`evenement-`,
       `soiree-`, `privatisation-`, `pre-ouverture-`, `hero-`) ;
     · les photos que les pages du site emploient déjà (héros, fonds,
       vignettes) : la liste ci-dessous, relevée dans le code le 2026-11-13.
   La galerie montre donc ce que rien d'autre n'utilise, plus ce que l'équipe
   téléverse depuis l'administration. Une photo qui servirait à une page
   plus tard doit être ajoutée à cette liste. */
const PREFIXES_HORS_GALERIE = /^(plat-|plateau-|cocktail-|evenement-|soiree-|privatisation-|pre-ouverture-|hero-)/;

const UTILISEES_AILLEURS = new Set([
  "bar-ambiance-rosees",
  "bar-cocktails-neon",
  "bar-lecture-menu-neon",
  "bar-neon-comptoir",
  "bar-neon-violet",
  "facade-nuit-2",
  "facade-nuit-large",
  "nubi-entree-soiree",
  "nubi-exterieur-soiree",
  "nuit-couples-face-facade",
  "nuit-duo-sur-piste",
  "nuit-facade-danseurs",
  "nuit-piste-foule",
  "nuit-table-convives",
  "nuit-terrasse-tables",
  "salle-lumiere-bleue",
  "salle-neon-escaliers",
  "table-couple-eclate",
  "table-partage-trois-ages",
  "table-partage-nuit",
  "table-robe-noire-cocktail",
  "table-toasts-pergola",
  "terrasse-cabanes-alignees",
  "terrasse-chaises-coloriees",
  "terrasse-pizza-weekend",
  "terrasse-pizza-weekend-3",
  "terrasse-vue-jour",
  "terrasse-vue-mer",
  "venir-robe-satin-terrasse",
]);

function horsGalerie(slug: string) {
  return PREFIXES_HORS_GALERIE.test(slug) || UTILISEES_AILLEURS.has(slug) || ECARTES.has(slug);
}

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
   pour que le fil alterne la terrasse, la table, la nuit et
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
    if (horsGalerie(slug)) continue;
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

/* LES PLANCHES — 2026-11-10, « trouve un autre moyen de designer la page de
   la galerie ». Plus de rangées qui défilent : le fil se lit comme les
   planches d'un magazine. Quatre mises en page se répètent, chacune sur une
   grille de douze colonnes et à pleine largeur :
     A — une grande photo à gauche, deux petites empilées à droite ;
     B — trois portraits égaux ;
     C — le miroir de A, la grande photo à droite ;
     D — un panoramique et un carré.
   Les cadres se touchent presque (12 px), c'est le blanc entre eux qui
   dessine la planche. Les hauteurs sont fixées par la grille : rien ne bouge
   au chargement des images. */
type Cadre = string;
type ModelePlanche = { grille: string; cadres: Cadre[] };

const MODELES: readonly ModelePlanche[] = [
  {
    grille: "md:auto-rows-[min(24vw,340px)]",
    cadres: [
      "col-span-2 aspect-[4/3] md:col-span-7 md:col-start-1 md:row-span-2 md:row-start-1 md:aspect-auto",
      "aspect-square md:col-span-5 md:col-start-8 md:row-start-1 md:aspect-auto",
      "aspect-square md:col-span-5 md:col-start-8 md:row-start-2 md:aspect-auto",
    ],
  },
  {
    grille: "md:auto-rows-[min(31vw,440px)]",
    cadres: [
      "aspect-[3/4] md:col-span-4 md:aspect-auto",
      "aspect-[3/4] md:col-span-4 md:aspect-auto",
      "col-span-2 aspect-[16/10] md:col-span-4 md:aspect-auto",
    ],
  },
  {
    grille: "md:auto-rows-[min(24vw,340px)]",
    cadres: [
      "col-span-2 aspect-[4/3] md:col-span-7 md:col-start-6 md:row-span-2 md:row-start-1 md:aspect-auto",
      "aspect-square md:col-span-5 md:col-start-1 md:row-start-1 md:aspect-auto",
      "aspect-square md:col-span-5 md:col-start-1 md:row-start-2 md:aspect-auto",
    ],
  },
  {
    grille: "md:auto-rows-[min(28vw,400px)]",
    cadres: [
      "col-span-2 aspect-[16/10] md:col-span-8 md:aspect-auto",
      "col-span-2 aspect-[16/9] md:col-span-4 md:aspect-auto",
    ],
  },
];

function Planche({ modele, children }: { modele: ModelePlanche; children: ReactNode }) {
  const cadre = useRef<HTMLUListElement>(null);
  const [vue, setVue] = useState(false);

  useEffect(() => {
    const el = cadre.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const trame = requestAnimationFrame(() => setVue(true));
      return () => cancelAnimationFrame(trame);
    }
    const obs = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting) {
          setVue(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <ul
      ref={cadre}
      data-vue={vue}
      className={`group/planche grid grid-cols-2 gap-2 md:grid-cols-12 md:gap-3 ${modele.grille}`}
    >
      {children}
    </ul>
  );
}

export default function GaleriePage() {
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
        if (src.startsWith("/images/") && horsGalerie(src.replace(/^\/images\//, "").replace(/\.[a-z]+$/, ""))) continue;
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



  const photos = toutes;
  const montrees = photos.slice(0, visibles);
  const courante = ouverte !== null ? montrees[ouverte] : null;

  /* Les entrées — la vidéo d'abord — découpées en planches selon les
     modèles ci-dessus. `index` est le rang dans `montrees`, celui que la
     visionneuse attend. */
  const planches = useMemo(() => {
    type Entree =
      | { type: "video" }
      | { type: "photo"; photo: Photo; index: number };
    const entrees: Entree[] = [];
    if (NUBI_VIDEO_HERO) entrees.push({ type: "video" });
    montrees.forEach((photo, index) => entrees.push({ type: "photo", photo, index }));
    const lots: { modele: ModelePlanche; entrees: Entree[] }[] = [];
    let i = 0;
    for (let n = 0; i < entrees.length; n += 1) {
      const modele = MODELES[n % MODELES.length];
      lots.push({ modele, entrees: entrees.slice(i, i + modele.cadres.length) });
      i += modele.cadres.length;
    }
    return lots;
  }, [montrees]);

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



  return (
    <main className="nubi-jour bg-white" style={{ color: ENCRE }}>
      {/* LE FRONTON — 2026-11-04 : « crée un vrai hero pour la galerie ». La
          photo de la piste devant la façade, le titre centré en haut comme
          sur `/blog` et `/carte`, et le compte des photos au pied. */}
      <PageHero
        image={NUBI_IMAGES.tablePartageNuit}
        alt="Deux cocktails et deux fourchettes qui se croisent au-dessus de la table ronde du NUBI"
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
            <span>Cotonou · Route des Pêches</span>
          </>
        }
      />

      {/* LE FIL — 2026-11-08. Les rangées défilent seules, en boucle, et
          s'arrêtent sous la souris. Ce n'est pas la capture à l'identique :
          le fil garde le blanc, le marron et les légendes de la maison, des
          bords qui s'effacent plutôt qu'une coupe franche, et des rangées qui
          alternent grande et petite hauteur. */}
      <section aria-label="Les photos du NUBI" className="w-full pb-24 pt-20 md:pb-32 md:pt-28">
        <div className="mx-auto w-full max-w-[1400px] px-6 md:px-12">
          <p className="text-[13px] uppercase tracking-[0.3em]" style={{ color: BRUN }}>
            Le fil
          </p>
          <h2 className="mt-3 font-revolve uppercase leading-[1.05]" style={{ color: ENCRE }}>
            Des soirées, des tables,
            <span className="block" style={{ color: BRUN }}>
              des verres levés.
            </span>
          </h2>
        </div>

        {/* LES PLANCHES */}
        <div className="mt-12 flex flex-col gap-2 px-2 md:mt-16 md:gap-3 md:px-3">
          {planches.map((planche, p) => (
            <Planche key={p} modele={planche.modele}>
              {planche.entrees.map((entree, k) => {
                const classe = planche.modele.cadres[k];
                const apparition =
                  "transition-[opacity,transform] duration-700 ease-out opacity-0 translate-y-6 group-data-[vue=true]/planche:opacity-100 group-data-[vue=true]/planche:translate-y-0 motion-reduce:opacity-100 motion-reduce:translate-y-0";
                if (entree.type === "video") {
                  return (
                    <li key="video" className={`relative overflow-hidden bg-black ${classe} ${apparition}`}>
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
                        <source src={NUBI_VIDEO_HERO ?? undefined} type="video/mp4" />
                      </video>
                      <span className="absolute right-3 top-3 text-white drop-shadow" aria-hidden="true">
                        <Play size={18} fill="currentColor" />
                      </span>
                    </li>
                  );
                }
                return (
                  <li
                    key={entree.photo.src}
                    className={`group relative overflow-hidden bg-black/5 ${classe} ${apparition}`}
                    style={{ transitionDelay: `${k * 90}ms` }}
                  >
                    <button
                      type="button"
                      onClick={() => setOuverte(entree.index)}
                      aria-label={`Ouvrir : ${entree.photo.legende}`}
                      className="absolute inset-0 block h-full w-full"
                    >
                      <img
                        src={entree.photo.src}
                        alt={entree.photo.legende}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </button>
                  </li>
                );
              })}
            </Planche>
          ))}
        </div>

        {photos.length > montrees.length && (
          <div className="mt-14 flex justify-center">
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
      </section>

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
