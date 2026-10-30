"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import {
  NIGHT_GALLERY,
  NUBI_IMAGES,
  TABLE_GALLERY,
  TERRACE_GALLERY,
} from "@/lib/nubi/images";
import { fetchGallery, type ApiGalleryAlbum } from "@/lib/nubi/api";
import { PageHero } from "@/app/(app)/components/nubi-ui";

/* =========================================================
   GALERIE — UNE SEULE PLANCHE

   ORDRE DU 2026-10-30 — « retire les textes les terrasses le restaurant
   gastronomique et la boite de nuit. concentre toi sur mettre les photos et
   les arranges sur la page. donc une seule section ».

   Les trois bandeaux titrés (le dehors, la table, la nuit) sont donc retirés :
   plus de surtitre, plus de propos, plus de porte vers l'univers. Il reste UNE
   section, blanche de bout en bout depuis l'ordre du 2026-10-30 (« met le fond
   de la galerie en blanc »), qui ne porte qu'une planche de photos.

   Ce qui n'a pas changé et qu'il faut lire ici :

   · les albums de la base sont toujours lus (`fetchGallery`), mais ils ne
     composent plus trois files : leurs images sont DÉVIDÉES en alternance
     (une de la terrasse, une de la table, une de la nuit, puis on recommence).
     La planche respire ainsi sans jamais annoncer ses chapitres ;

   · la mosaïque est une trame de rangées de douze colonnes qui se referment
     toujours. Trois gabarits tournent — `[6, 3, 3]`, `[3, 3, 3, 3]`,
     `[3, 3, 6]` — et la dernière rangée se partage sur ce qu'il reste, si bien
     qu'aucun trou ne s'ouvre, quel que soit le nombre d'images servies par la
     base. Toutes les cellules d'une rangée ont la MÊME hauteur : les aspects
     sous chaque largeur sont calculés pour cela (6 → 4/3, 3 → 2/3, 12 → 8/3).

   · aucun texte ne se pose sur une photo (loi du 2026-10-06). La légende et le
     compteur vivent dans les bandeaux de la fenêtre, pas dans le cadre.
======================================================== */

type Photo = {
  src: string;
  alt: string | null;
  caption: string | null;
};

/* --- Le repli local, dévidé comme la base ---
   Sans réponse de l'API, les trois répartitions de `images.ts` tiennent la
   planche : mêmes fichiers que le seed, même alternance, aucune case vide. */
const REPLI = (() => {
  const listes = [TERRACE_GALLERY, TABLE_GALLERY, NIGHT_GALLERY] as const;
  const plusLongue = Math.max(...listes.map((liste) => liste.length));
  const planche: string[] = [];

  for (let rang = 0; rang < plusLongue; rang += 1) {
    for (const liste of listes) {
      const src = liste[rang];

      if (src) {
        planche.push(src);
      }
    }
  }

  return planche;
})();

const PHOTOS_DE_REPLI: Photo[] = REPLI.map((src) => ({
  src,
  alt: null,
  caption: null,
}));

/* --- La trame ---
   Trois gabarits de rangée, chacun sommant douze colonnes. La dernière rangée
   partage ce qui reste : [12] pour une image, [6, 6] pour deux, [4, 4, 4]
   pour trois. */

const RANGEES = [
  [6, 3, 3],
  [3, 3, 3, 3],
  [3, 3, 6],
] as const;

/* La largeur ET l'aspect de chaque colonne. L'aspect est choisi pour que
   toutes les cellules d'une rangée rendent la même hauteur (3/8 de la
   largeur de la planche) : la mosaïque ne se crénèle pas. Au portable, la
   même largeur passe sur deux colonnes quand elle est large, sur une quand
   elle est étroite. */
const CADRES: Record<number, { mobile: string; desktop: string }> = {
  12: {
    mobile: "col-span-2 aspect-[4/3]",
    desktop: "md:col-span-12 md:aspect-[8/3]",
  },
  8: {
    mobile: "col-span-2 aspect-[16/10]",
    desktop: "md:col-span-8 md:aspect-[16/9]",
  },
  6: {
    mobile: "col-span-2 aspect-[16/10]",
    desktop: "md:col-span-6 md:aspect-[4/3]",
  },
  4: {
    mobile: "col-span-2 aspect-[16/10]",
    desktop: "md:col-span-4 md:aspect-[8/9]",
  },
  3: {
    mobile: "col-span-1 aspect-[4/5]",
    desktop: "md:col-span-3 md:aspect-[2/3]",
  },
};

function partage(reste: number): number[] {
  if (reste <= 0) {
    return [];
  }

  if (reste === 1) {
    return [12];
  }

  if (reste === 2) {
    return [6, 6];
  }

  return Array.from({ length: reste }, () => 12 / reste);
}

function cadres(total: number): string[] {
  const colonnes: number[] = [];
  let rang = 0;

  while (colonnes.length < total) {
    const gabarit = RANGEES[rang % RANGEES.length];
    const reste = total - colonnes.length;

    if (gabarit.length <= reste) {
      colonnes.push(...gabarit);
    } else {
      colonnes.push(...partage(reste));
    }

    rang += 1;
  }

  return colonnes.map((span) => {
    const cadre = CADRES[span];

    return `${cadre.mobile} ${cadre.desktop}`;
  });
}

/* --- Les photos de la base, dévidées ---
   Les albums se lisent dans leur ordre de publication, leurs images dans leur
   position, puis les files s'alternent rang par rang. */
function photosDeLaGalerie(albums: ApiGalleryAlbum[]): Photo[] {
  const files = [...albums]
    .sort((gauche, droite) => gauche.position - droite.position)
    .map((album) =>
      (album.images ?? [])
        .slice()
        .sort((gauche, droite) => gauche.position - droite.position)
        .map((image) => ({
          src: image.media?.url ?? "",
          alt: image.alt,
          caption: image.caption,
        }))
        .filter((photo) => photo.src !== "")
    )
    .filter((file) => file.length > 0);

  if (files.length === 0) {
    return PHOTOS_DE_REPLI;
  }

  const planche: Photo[] = [];
  const plusLongue = Math.max(...files.map((file) => file.length));

  for (let rang = 0; rang < plusLongue; rang += 1) {
    for (const file of files) {
      const photo = file[rang];

      if (photo) {
        planche.push(photo);
      }
    }
  }

  return planche;
}

export default function GaleriePage() {
  const [photos, setPhotos] = useState<Photo[]>(PHOTOS_DE_REPLI);

  /* L'ouverture n'est plus un couple (bande, image) : il n'y a plus de bandes.
     C'est le rang dans la planche, et la glissière fait le tour de la planche. */
  const [ouverture, setOuverture] = useState<number | null>(null);

  const dialogueRef = useRef<HTMLDivElement | null>(null);
  const boutonFermerRef = useRef<HTMLButtonElement | null>(null);
  const declencheurRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let annule = false;

    fetchGallery()
      .then((albums) => {
        if (!annule) {
          setPhotos(photosDeLaGalerie(albums));
        }
      })
      .catch(() => {
        /* Le repli local est déjà en place. */
      });

    return () => {
      annule = true;
    };
  }, []);

  const ouvrir = (index: number, source: HTMLButtonElement) => {
    declencheurRef.current = source;
    setOuverture(index);
  };

  const fermer = useCallback(() => {
    setOuverture(null);
    declencheurRef.current?.focus();
  }, []);

  const avancer = useCallback(
    (pas: number) => {
      const total = photos.length;

      if (total === 0) {
        return;
      }

      setOuverture((courante) =>
        courante === null ? courante : (courante + pas + total) % total
      );
    },
    [photos]
  );

  /* Clavier et défilement : Échap ferme, les flèches glissent dans la planche,
     la Tab reste dans la fenêtre, et la page derrière ne bouge plus. */
  useEffect(() => {
    if (ouverture === null) {
      return;
    }

    const total = photos.length || 1;

    const auClavier = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        fermer();
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        setOuverture((courante) =>
          courante === null ? courante : (courante + 1) % total
        );
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setOuverture((courante) =>
          courante === null ? courante : (courante - 1 + total) % total
        );
        return;
      }

      if (event.key === "Tab") {
        const fenetre = dialogueRef.current;

        if (!fenetre) {
          return;
        }

        const cibles = Array.from(
          fenetre.querySelectorAll<HTMLButtonElement>("button")
        );

        if (cibles.length === 0) {
          return;
        }

        const premier = cibles[0];
        const dernier = cibles[cibles.length - 1];
        const actif = document.activeElement;

        if (event.shiftKey && (actif === premier || !fenetre.contains(actif))) {
          event.preventDefault();
          dernier.focus();
        } else if (
          !event.shiftKey &&
          (actif === dernier || !fenetre.contains(actif))
        ) {
          event.preventDefault();
          premier.focus();
        }
      }
    };

    document.addEventListener("keydown", auClavier);

    const derriere = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    boutonFermerRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", auClavier);
      document.body.style.overflow = derriere;
    };
  }, [ouverture, photos, fermer]);

  const photoOuverte = ouverture === null ? null : photos[ouverture] ?? null;
  const trame = cadres(photos.length);

  return (
    <main className="nubi-jour bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.exterieurSoiree}
        alt="Devant le NUBI en soirée, le public arrivé sous les lumières de la terrasse"
        eyebrow="Cotonou · Galerie"
        title="Le lieu,"
        accent="en images."
        lead="Toutes les photos du lieu, prises ici, dans une seule planche."
        cta="Voir les images"
        ctaHref="#galerie"
        tone="lumiere"
        texte="haut"
      />

      {/* =========================================================
          LA PLANCHE — une seule section, que des photos

          Le compteur seul oriente : « 33 images du lieu ». Aucun titre de
          chapitre, aucun propos, aucune porte de sortie. Les images de la
          terrasse, de la table et de la nuit se suivent en alternance.
      ========================================================= */}

      <section
        id="galerie"
        className="scroll-mt-24 px-6 pb-28 pt-16 md:px-10 md:pb-40 md:pt-24"
      >
        <div className="nubi-shell">
          <p className="mb-10 text-center text-[10px] uppercase tracking-[0.28em] text-metal md:mb-14">
            {photos.length} images du lieu
          </p>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-4">
            {photos.map((photo, index) => (
              <button
                key={`${photo.src}-${index}`}
                type="button"
                onClick={(event) => ouvrir(index, event.currentTarget)}
                aria-label={`Agrandir : ${photo.alt ?? `image ${index + 1} sur ${photos.length}`}`}
                className={`group relative overflow-hidden border border-encre/10 bg-perle transition-colors duration-500 hover:border-or/60 ${trame[index]}`}
              >
                <Image
                  src={photo.src}
                  alt={
                    photo.alt ??
                    `Galerie du NUBI — image ${index + 1} sur ${photos.length}`
                  }
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="nubi-photo nubi-crop-centre transition duration-1000 hover:scale-[1.04]"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          LA FENÊTRE — une image, sa bande de texte, rien dessus
      ========================================================= */}

      {ouverture !== null && photoOuverte && (
        <div
          ref={dialogueRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Galerie — image ${ouverture + 1} sur ${photos.length}`}
          className="
            fixed inset-0 z-[90] flex flex-col
            nubi-nuit bg-noir/97 text-ivoire
            backdrop-blur-xl
          "
        >
          {/* Bandeau du haut : la galerie, le compteur, la sortie. */}
          <div className="flex shrink-0 items-center justify-between gap-6 border-b border-ivoire/10 px-6 py-5 md:px-10">
            <span className="flex items-baseline gap-4 text-[9px] uppercase tracking-[0.28em] text-metal">
              Galerie
              <span className="text-ivoire/70">NUBI</span>
            </span>

            <div className="flex items-center gap-6">
              <span className="text-[9px] uppercase tracking-[0.28em] text-ivoire/60">
                {ouverture + 1} / {photos.length}
              </span>

              <button
                ref={boutonFermerRef}
                type="button"
                onClick={fermer}
                aria-label="Fermer l'image"
                className="border border-ivoire/20 p-2.5 transition-colors duration-300 hover:border-metal hover:text-lumiere"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* L'image occupe tout le reste ; aucune écriture ne s'y pose. Elle
              se dit `object-contain`, jamais `nubi-photo` : dans la fenêtre,
              on regarde la photo entière, on ne la recadre pas. */}
          <div className="relative min-h-0 flex-1">
            <Image
              src={photoOuverte.src}
              alt={
                photoOuverte.alt ??
                `Galerie du NUBI — image ${ouverture + 1} sur ${photos.length}`
              }
              fill
              sizes="100vw"
              className="h-full w-full object-contain"
            />
          </div>

          {/* Bandeau du bas : la légende et la glissière. */}
          <div className="flex shrink-0 flex-col gap-5 border-t border-ivoire/10 px-6 py-5 md:flex-row md:items-center md:justify-between md:px-10">
            <p className="max-w-xl text-sm leading-7 text-ivoire/70">
              {photoOuverte.caption ?? photoOuverte.alt ?? "NUBI · Cotonou"}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => avancer(-1)}
                aria-label="Image précédente"
                className="border border-ivoire/20 p-2.5 transition-colors duration-300 hover:border-metal hover:text-lumiere"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => avancer(1)}
                aria-label="Image suivante"
                className="border border-ivoire/20 p-2.5 transition-colors duration-300 hover:border-metal hover:text-lumiere"
              >
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={fermer}
                className="nubi-bouton nubi-bouton-nue ml-2 inline-flex items-center px-4 py-2.5 text-[9px] font-semibold uppercase tracking-[0.16em]"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
