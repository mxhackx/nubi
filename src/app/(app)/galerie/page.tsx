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
import {
  fetchGallery,
  type ApiGalleryAlbum,
  type SpaceType,
} from "@/lib/nubi/api";
import { CONTACT } from "@/lib/nubi/brand";
import {
  PageHero,
  ReserveBanner,
  SectionHeading,
  UnderlineLink,
} from "@/app/(app)/components/nubi-ui";

/* =========================================================
   GALERIE — LA TRAVERSÉE

   Le lieu ne se photographie qu'au lieu même : trois albums, pris ici,
   qui suivent l'ordre de la visite (le dehors, la table, la piste).
   Rien d'extérieur, rien de rapporté.

   La page est noire de bout en bout, mais elle ne se peint pas elle-même :
   chaque bande porte la PORTÉE de son lieu (`nubi-terrasse`, `nubi-table`,
   `nubi-club`) et le proxy `text-ivoire` rend alors l'accent de ce lieu —
   l'or du dehors, le vin de la salle, le néon de la boîte. La traversée
   descend donc du jour vers la nuit par les couleurs, sans qu'aucune
   classe de couleur ne soit écrite ici.

   Deuxième loi, celle du 2026-10-06 sur le texte : aucune écriture sur une
   photo. Une image est un cadre, jamais un fond — la légende, le compteur
   et les commandes ont leur propre bandeau.
========================================================= */

type Photo = {
  src: string;
  alt: string | null;
  caption: string | null;
};

type Bandeau = {
  space: SpaceType;
  number: string;
  /* L'ancre du sommaire et l'`id` de la bande. */
  id: string;
  title: string;
  /* Le propos de bande, à droite du titre. */
  line: string;
  /* La légende servie quand l'album de la base n'en porte aucune. */
  caption: string;
  /* Le nom tel qu'il s'écrit dans le lieu, pour le lien de sortie. */
  linkLabel: string;
  href: string;
  /* La portée du lieu : c'est elle qui peint la bande. */
  scope: string;
  surface: string;
  /* Le liseré du grille et le cadre d'une cellule, dans l'encre ou le blanc
     de la bande. Le cadre porte aussi SON SOL (`bg-noir-profond`, la teinte
     haute du lieu sous sa portée) : une photo qui n'est pas encore arrivée —
     chargement paresseux, optimiseur froid, media absent — ne doit jamais
     ouvrir un trou dans la mosaïque, mais une plaque. Une fois l'image posée,
     elle est opaque et couvre la plaque : rien n'est assombri. */
  joint: string;
  cellule: string;
  fallback: readonly string[];
  /* La mosaïque : six cellules, deux par deux rangées sur le petit écran,
     trois largeurs sur le grand. Chaque rangée se largeur à part ; la
     hauteur vient de l'aspect, jamais d'un décalage. */
  cells: readonly string[];
  heading: { title: string; accent: string };
};

/* Les trois cadres dans l'ordre de la visite. Les titres et les propos de la
   base (album.title, album.description) passent devant quand ils existent :
   ce qui suit est le texte du lieu, pas un remplissage. */
const BANDEAUX: Bandeau[] = [
  {
    space: "TERRASSE",
    number: "01",
    id: "dehors",
    title: "Les terrasses",
    line: "Le jour arrive par l'eau : cabanes, salons et tables dehors, face à la Route des Pêches.",
    caption: "La terrasse, à l'heure pleine du jour.",
    linkLabel: "Voir les terrasses",
    href: "/terrasse",
    scope: "nubi-jour nubi-terrasse",
    surface: "bg-blanc text-encre",
    joint: "border-noir/10",
    cellule: "bg-noir-profond border-noir/10 hover:border-metal",
    fallback: TERRACE_GALLERY,
    /* Six cadres, trois rangées de douze colonnes, et le grand cadre change
       de côté d'une rangée à l'autre : la mosaïque s'ouvre à gauche et se
       referme en deux moitiés égales. */
    cells: [
      "col-span-2 aspect-[4/3] md:col-span-8 md:aspect-[16/10]",
      "col-span-1 aspect-[3/4] md:col-span-4 md:aspect-[3/4]",
      "col-span-1 aspect-[3/4] md:col-span-4 md:aspect-[3/4]",
      "col-span-2 aspect-[4/3] md:col-span-8 md:aspect-[16/10]",
      "col-span-1 aspect-[3/4] md:col-span-6 md:aspect-[4/3]",
      "col-span-1 aspect-[3/4] md:col-span-6 md:aspect-[4/3]",
    ],
    heading: { title: "Le dehors", accent: "en plein jour." },
  },
  {
    space: "RESTAURANT",
    number: "02",
    id: "table",
    title: "Le restaurant gastronomique",
    line: "Les assiettes circulent, les tablées se remplissent, les fleurs tiennent la salle.",
    caption: "Une table du restaurant, dressée pour la soirée.",
    linkLabel: "Voir le restaurant",
    href: "/restaurant",
    scope: "nubi-jour nubi-table",
    surface: "bg-blanc text-encre",
    joint: "border-noir/10",
    cellule: "bg-noir-profond border-noir/10 hover:border-metal",
    fallback: TABLE_GALLERY,
    /* La même trame, renversée : le grand cadre ouvre à droite, la rangée
       du milieu le porte à gauche, la dernière se partage en deux. */
    cells: [
      "col-span-1 aspect-[3/4] md:col-span-4 md:aspect-[3/4]",
      "col-span-1 aspect-[3/4] md:col-span-8 md:aspect-[16/10]",
      "col-span-2 aspect-[4/3] md:col-span-8 md:aspect-[16/10]",
      "col-span-1 aspect-[3/4] md:col-span-4 md:aspect-[3/4]",
      "col-span-1 aspect-[3/4] md:col-span-6 md:aspect-[4/3]",
      "col-span-2 aspect-[4/3] md:col-span-6 md:aspect-[4/3]",
    ],
    heading: { title: "La table", accent: "et le partage." },
  },
  {
    space: "BOITE",
    number: "03",
    id: "nuit",
    title: "La boîte de nuit",
    line: "Néons, comptoir et silhouettes : la dernière heure du lieu n'appartient plus au soleil.",
    caption: "La piste et son comptoir, au milieu de la nuit.",
    linkLabel: "Voir la boîte de nuit",
    href: "/club",
    scope: "nubi-club",
    /* La dernière bande descend sur la nuit du lieu : la page tient sa
       promesse de traversée, et le néon de la boîte retrouve son fond. */
    surface: "bg-noir text-ivoire",
    joint: "border-ivoire/10",
    cellule: "bg-noir-profond border-ivoire/15 hover:border-or",
    fallback: NIGHT_GALLERY,
    /* Une seule grande image ouvre la nuit sur toute la largeur, puis une
       rangée de trois, puis deux moitiés : la bande s'ouvre et se ferme. */
    cells: [
      "col-span-2 aspect-[4/3] md:col-span-12 md:aspect-[21/9]",
      "col-span-1 aspect-[3/4] md:col-span-4 md:aspect-[3/4]",
      "col-span-1 aspect-[3/4] md:col-span-4 md:aspect-[3/4]",
      "col-span-2 aspect-[4/3] md:col-span-4 md:aspect-[3/4]",
      "col-span-1 aspect-square md:col-span-6 md:aspect-[4/3]",
      "col-span-1 aspect-square md:col-span-6 md:aspect-[4/3]",
    ],
    heading: { title: "La nuit", accent: "jusqu'au bout." },
  },
];

/* Un album de la base répond à son cadre par le type d'espace ; s'il n'en
   porte pas, l'ordre de position suffit, parce que le seed suit la visite. */
function photosDeAlbum(
  album: ApiGalleryAlbum | undefined,
  bandeau: Bandeau
): Photo[] {
  const db = (album?.images ?? [])
    .slice()
    .sort((left, right) => left.position - right.position)
    .map((image) => ({
      src: image.media?.url ?? "",
      alt: image.alt,
      caption: image.caption,
    }))
    .filter((photo) => photo.src !== "");

  if (db.length > 0) {
    return db;
  }

  /* Sans réponse de l'API, le repli local tient la grille : mêmes fichiers
     que le seed, même ordre, aucune case vide. */
  return bandeau.fallback.map((src) => ({ src, alt: null, caption: null }));
}

function bandeauxFromApi(albums: ApiGalleryAlbum[]): BandeAffichee[] {
  const parPosition = [...albums].sort((left, right) => left.position - right.position);

  return BANDEAUX.map((bandeau, index) => {
    const album =
      parPosition.find((candidate) => candidate.space?.type === bandeau.space) ??
      parPosition[index];

    return {
      ...bandeau,
      title: album?.title ?? bandeau.title,
      line: album?.description ?? bandeau.line,
      photos: photosDeAlbum(album, bandeau),
    };
  });
}

/* Le type de `photos` vient du map ci-dessus, pas du `Bandeau` de littéral. */
type BandeAffichee = Bandeau & { photos: Photo[] };

export default function GaleriePage() {
  const [bandes, setBandes] = useState<BandeAffichee[]>(bandeauxFromApi([]));

  /* L'ouverture est un couple (bande, image) : la glissière reste dans
     l'album clicqué, on ne mélange pas le jour et la piste. */
  const [ouverture, setOuverture] = useState<{
    bande: number;
    index: number;
  } | null>(null);

  const dialogueRef = useRef<HTMLDivElement | null>(null);
  const boutonFermerRef = useRef<HTMLButtonElement | null>(null);
  const declencheurRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    let annule = false;

    fetchGallery()
      .then((albums) => {
        if (!annule) {
          setBandes(bandeauxFromApi(albums));
        }
      })
      .catch(() => {
        /* Le repli local est déjà en place. */
      });

    return () => {
      annule = true;
    };
  }, []);

  const ouvrir = (bande: number, index: number, source: HTMLButtonElement) => {
    declencheurRef.current = source;
    setOuverture({ bande, index });
  };

  const fermer = useCallback(() => {
    setOuverture(null);
    declencheurRef.current?.focus();
  }, []);

  const avancer = useCallback((pas: number) => {
    setOuverture((courante) => {
      if (!courante) {
        return courante;
      }

      const total = bandes[courante.bande]?.photos.length ?? 0;

      if (total === 0) {
        return courante;
      }

      return { ...courante, index: (courante.index + pas + total) % total };
    });
  }, [bandes]);

  /* Clavier et défilement : Échap ferme, les flèches glissent dans l'album,
     la Tab reste dans la fenêtre, et la page derrière ne bouge plus. */
  useEffect(() => {
    if (!ouverture) {
      return;
    }

    const total = bandes[ouverture.bande]?.photos.length ?? 1;

    const auClavier = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        fermer();
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        setOuverture((courante) =>
          courante
            ? { ...courante, index: (courante.index + 1) % total }
            : courante
        );
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setOuverture((courante) =>
          courante
            ? { ...courante, index: (courante.index - 1 + total) % total }
            : courante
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
  }, [ouverture, bandes, fermer]);

  const bandeOuverte = ouverture ? bandes[ouverture.bande] : null;
  const photoOuverte =
    bandeOuverte && ouverture
      ? bandeOuverte.photos[ouverture.index] ?? null
      : null;

  const totalImages = bandes.reduce((somme, bande) => somme + bande.photos.length, 0);

  return (
    <main className="nubi-jour bg-blanc text-encre">
      <PageHero
        image={NUBI_IMAGES.exterieurSoiree}
        alt="Devant le NUBI en soirée, le public arrivé sous les lumières de la terrasse"
        eyebrow="Cotonou · Galerie"
        title="Le lieu,"
        accent="en images."
        lead="Trois albums pris ici, dans l'ordre de la visite : le dehors, la table, puis la piste."
        cta="Les trois albums"
        ctaHref="#dehors"
        tone="lumiere"
        /* ORDRE DU 2026-10-28 — « fais le sur galerie aussi », après `/carte` et
           « À la une », puis « retire la barre … sur a la une et gallerie
           aussi » : la traversée s'ouvre comme les deux autres frontons montés
           haut — bloc centré sur sa réserve de 232 px, bande qui tombe du bord
           d'en haut (le ciel de cette soirée est déjà noir), porte des albums
           centrée sous le titre. SA LIGNE DE PIED EST RETIRÉE : « Cotonou · 31
           images » et « Cliquer pour agrandir » se lisent déjà dans le pied de
           la maison et sur les cadres eux-mêmes. */
        texte="haut"
      />

      {/* =========================================================
          LES TROIS BANDES — la traversée

          ORDRE DU 2026-10-29 — « retire ca sur la page de gallerie : NUBI ·
          Trois albums / Du jour à la piste … 0110 images … 0311 images La
          boîte de nuit. et redesign la page de gallerie. » Le sommaire de
          trois cartes est donc retiré : il annonçait trois descentes qui
          sont juste en dessous, et ses cartes s'écrivaient en ivoire de nuit
          sur le blanc (les numéros seuls étaient visibles, les titres non).

          Ce qui le remplace : chaque bande porte sa propre ouverture —
          surtitre, titre, propos, porte, centrés — puis sa mosaïque
          asymétrique de SIX cadres alternée d'une bande à l'autre (grand
          cadre à gauche, puis à droite, puis bandeau large). Les albums de
          la base comptent dix et onze images : les six premières se
          montrent, la fenêtre les fait toutes défiler.

          ET LA DESCENTE SE VOIT ENFIN : les terrasses et la table restent
          sur le blanc de la marque, la boîte prend sa nuit. Le commentaire
          d'en-tête de la page promettait ce passage « par les couleurs » ;
          il n'avait jamais eu lieu, les trois bandes étaient blanches. Ici
          la dernière bande passe sur `bg-noir`, son néon tient 4,9 et
          l'argent 14 — rien n'est teinté, c'est la portée du lieu.
      ========================================================= */}

      {bandes.map((bande, index) => (
        <section
          key={bande.id}
          id={bande.id}
          className={`relative scroll-mt-24 border-t border-ivoire/10 py-24 md:py-32 ${bande.scope} ${bande.surface}`}
        >
          <div className="nubi-shell">
            <div className="flex flex-col items-center text-center">
              <SectionHeading
                eyebrow={`${bande.number} / ${bande.title} · ${bande.photos.length} images`}
                title={bande.heading.title}
                accent={bande.heading.accent}
                tone="or"
                align="center"
              />

              <p className="mt-7 max-w-md text-sm leading-7 text-ivoire/70">
                {bande.line}
              </p>

              <div className="mt-8 flex justify-center">
                <UnderlineLink href={bande.href}>
                  {bande.linkLabel}
                </UnderlineLink>
              </div>
            </div>

            <div className="mt-14 grid grid-cols-2 gap-3 md:mt-16 md:grid-cols-12 md:gap-4">
              {bande.photos.slice(0, bande.cells.length).map((photo, photoIndex) => (
                <button
                  key={`${bande.id}-${photo.src}-${photoIndex}`}
                  type="button"
                  onClick={(event) => ouvrir(index, photoIndex, event.currentTarget)}
                  aria-label={`Agrandir : ${photo.alt ?? `${bande.title}, image ${photoIndex + 1}`}`}
                  className={`group relative overflow-hidden border transition-colors duration-500 ${bande.cellule} ${
                    bande.cells[photoIndex]
                  }`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt ?? `${bande.title} — image ${photoIndex + 1} sur ${bande.photos.length}`}
                    fill
                    sizes="(min-width: 768px) 55vw, 90vw"
                    className="nubi-photo nubi-crop-centre transition duration-1000 hover:scale-[1.04]"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* =========================================================
          LA FIN DE LA DESCENTE
      ========================================================= */}

      {/* La sortie de la galerie n'est pas une réservation — elle est déjà
          dans le header et dans le pied : c'est le lieu même qu'elle propose,
          puisque toute la page dit « pris ici ». */}
      <ReserveBanner
        eyebrow="NUBI · Cotonou"
        title="Les images"
        accent="attendent sur place."
        lead="Le jour ne tient pas sur un écran, la nuit non plus. Venez voir la terrasse à l'heure pleine, la salle en service et la piste à son heure."
        cta="Nous trouver"
        ctaHref="/contact"
      />

      {/* =========================================================
          LA FENÊTRE — une image, sa bande de texte, rien dessus
      ========================================================= */}

      {ouverture && bandeOuverte && photoOuverte && (
        <div
          ref={dialogueRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${bandeOuverte.title} — image ${ouverture.index + 1} sur ${bandeOuverte.photos.length}`}
          className="
            fixed inset-0 z-[90] flex flex-col
            nubi-nuit bg-noir/97 text-ivoire
            backdrop-blur-xl
          "
        >
          {/* Bandeau du haut : l'album, le compteur, la sortie. */}
          <div className="flex shrink-0 items-center justify-between gap-6 border-b border-ivoire/10 px-6 py-5 md:px-10">
            <span className="flex items-baseline gap-4 text-[9px] uppercase tracking-[0.28em] text-metal">
              {bandeOuverte.number}
              <span className="text-ivoire/70">{bandeOuverte.title}</span>
            </span>

            <div className="flex items-center gap-6">
              <span className="text-[9px] uppercase tracking-[0.28em] text-ivoire/60">
                {ouverture.index + 1} / {bandeOuverte.photos.length}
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
                `${bandeOuverte.title} — image ${ouverture.index + 1} sur ${bandeOuverte.photos.length}`
              }
              fill
              sizes="100vw"
              className="h-full w-full object-contain"
            />
          </div>

          {/* Bandeau du bas : la légende et la glissière. */}
          <div className="flex shrink-0 flex-col gap-5 border-t border-ivoire/10 px-6 py-5 md:flex-row md:items-center md:justify-between md:px-10">
            <p className="max-w-xl text-sm leading-7 text-ivoire/70">
              {photoOuverte.caption ?? bandeOuverte.caption}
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
