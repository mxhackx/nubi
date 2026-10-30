"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { porteePiedSurPhoto, porteeSurFronton } from "@/lib/nubi/chrome";

/* =========================================================
   NUBI — PRIMITIVES DE MISE EN PAGE

   Ces blocs sont partagés par toutes les pages pour que le
   rythme visuel de la home se retrouve partout : grain, halos,
   titres display, CTA dorés, heroes pleine largeur.
========================================================= */

/* --- Grain de l'atmosphère, calé sur la home --- */

export function Grain() {
  return (
    <div
      aria-hidden="true"
      className="nubi-grain pointer-events-none fixed inset-0 z-[60] opacity-[0.025] mix-blend-screen"
    />
  );
}

/* --- Le sceau : la « version icône » de la charte (p. 9-10) ---

   L'anneau et les deux tracés du « N » sont relevés AU VECTORIEL dans le
   PDF (pages 9 et 10), puis rebasés dans un `viewBox 0 0 100 100` : le
   cercle y fait 46 de rayon, exactement les 51,94 pt / 103,89 pt de la
   page. Rien n'est redessiné à main levée, et le signe garde sa proportion
   à toute taille.

   Il n'a pas de couleur : `currentColor`. Le sceau prend donc la teinte de
   ce qui l'entoure — l'ivoire du header, l'encre d'un pied de page, le
   blanc d'une plaque — sans qu'une portée de plus soit écrite dans
   `globals.css`.

   Le filet de l'anneau fait 2 unités pour 92 de diamètre, soit 2,2 %. La
   charte pose un cheveu à 0,96 % (1 pt sur 104) : à 44 px, la taille du
   sceau mobile, ce cheveu tombe à 0,42 px et ne se trace plus. C'est la
   seule liberté prise sur le dessin, et elle ne change que l'épaisseur.
   Sous ~32 px, c'est l'anneau qu'on retire (`anneau={false}`) et le « N »
   se lit seul — la charte le prévoit : « peut être utilisé seul ».

   Les deux classes `nubi-sceau-*` sont là pour la cérémonie d'ouverture,
   qui les anime sous `.nubi-ouverture-sceau` ; ailleurs elles sont inertes. */

export function Monogramme({
  className = "",
  anneau = true,
}: {
  className?: string;
  anneau?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {anneau && (
        <circle
          className="nubi-sceau-anneau"
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
      )}

      <g className="nubi-sceau-n" fill="currentColor">
        <path d="M66.93 78.96C66.93 78.96 63.62 79.3 63.46 79.31C58.64 79.6 54.02 76.94 51.54 72.85C50.24 70.71 49.2 68.4 48.43 65.91C47.09 61.45 46.39 56.89 46.33 52.23C46.25 49.54 46.09 46.63 45.86 43.5C45.63 40.37 45.23 37.51 44.66 34.91C44.09 32.22 43.18 29.85 41.94 27.79C40.69 25.73 38.87 23.95 36.47 22.43C36.41 22.37 36.33 22.32 36.21 22.26C36.21 22.23 36.2 22.22 36.17 22.22L36.17 72.38C36.17 74.3 35.48 75.94 34.11 77.31C32.74 78.69 31.1 79.37 29.18 79.37L29.18 28.61C29.18 26.35 29.97 24.44 31.56 22.9C33.15 21.36 35.1 20.6 37.41 20.63C37.96 20.63 38.31 20.64 38.48 20.67C39.91 20.84 41.27 21.27 42.56 21.96C44.87 23.22 46.66 24.94 47.92 27.12C49.18 29.31 50.16 31.66 50.88 34.18C51.59 36.69 52.04 39.27 52.23 41.92C52.41 44.56 52.5 47.23 52.5 49.91C52.5 52.35 52.58 54.75 52.72 57.12C52.86 59.49 53.21 61.82 53.75 64.11C54.41 66.85 55.53 69.43 57.12 71.85C57.83 72.93 58.63 73.93 59.51 74.84C61.23 76.61 62.61 77.49 63.18 77.83C63.49 78.01 63.69 78.11 63.74 78.13C65.48 78.97 66.93 78.96 66.93 78.96Z" />
        <path d="M68.76 22.69C67.39 21.31 65.75 20.63 63.83 20.63L63.83 72.38C63.83 76.24 66.96 79.37 70.82 79.37L70.82 27.61C70.82 25.7 70.13 24.06 68.76 22.69Z" />
      </g>
    </svg>
  );
}

/* --- Halo de lumière tamisée --- */

/* La nappe floue est du DÉCOR, et le décor du lieu se rend à l'argent (loi
   du 2026-10-06). Elle est donc lue en `var(--nubi-halo)` : posée en
   `style` inline, aucune utilitaire de surface ne l'atteindrait, mais un
   token, lui, descend de la portée du lieu — argent sur le site, bleu de
   mer sur l'agenda et le dehors, braise sur les tables, néon dans la boîte.
   Un lieu peut toujours dire son halo en `color` explicite ; sans lui, c'est
   la portée qui répond. */

export function Glow({
  color = "var(--nubi-halo)",
  className = "",
  opacity = "35",
  size = 500,
}: {
  color?: string;
  className?: string;
  opacity?: string;
  size?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full blur-[150px] ${className}`}
      style={{
        width: size,
        height: size,
        background: color,
        opacity: Number(opacity) / 100,
      }}
    />
  );
}

/* --- Surtitre : filet + capitales espacées --- */

/* --- La marque ---

   Le nom du lieu se lit dans sa police, même posé dans une étiquette ou
   une phrase d'interface : `NUBI` en Revolve, le reste en Poppins. Le
   geste est pris ici, une fois, aux exutoires de texte des primitives --
   les pages n'ont pas à ledger un span, et aucune occurrence ne peut
   être oubliée. Une chaîne qui ne porte pas le nom ressort intacte. */
export function enMarque(texte: ReactNode): ReactNode {
  if (typeof texte !== "string" || !texte.includes("NUBI")) {
    return texte;
  }

  return texte
    .split(/(NUBI)/g)
    .map((partie, index) =>
      partie === "NUBI" ? (
        <span key={index} className="font-revolve">
          NUBI
        </span>
      ) : (
        partie
      )
    );
}

export function Eyebrow({
  children,
  tone = "or",
  className = "",
}: {
  children: ReactNode;
  tone?: "or" | "lumiere" | "rouge" | "ivoire";
  className?: string;
}) {
  /* La clé `or` reste le nom historique de l'appel du lieu, mais un
     surtitre n'est pas un appel : c'est une étiquette. Elle prend donc le
     MÉTAL (loi du 2026-10-06 — « le décor de toutes les pages devient de
     l'argent et des nuances d'argent »). `--nubi-metal` rend l'argent
     profond sur le jour (6,7 sur le blanc de la marque) et l'argent clair
     sur l'encre (14,7), et un lieu peut le reprendre : la boîte le rend à
     son néon, parce que chez elle le métal EST la griffe. Le titre, lui,
     garde sa couleur pleine — c'est `accents`, dans les primitives. */
  const tones = {
    or: "text-metal",
    lumiere: "text-lumiere",
    rouge: "text-rouge",
    ivoire: "text-ivoire/60",
  };

  /* LE TIRET EST RETIRÉ — ORDRE DU 2026-10-28 (« retire les tirets quadratins »,
     et déjà « retirer les tirets devant les surtitres » du 2026-10-20). Une
     barre de 56 px avant une étiquette n'est pas une ponctuation du lieu : la
     ligne de pied du fronton, le filet du bandeau et le grain du marbre portent
     déjà les séparations. La prop `rule` et sa barre disparaissent de la
     primitive, et les treize appels la perdaient avec elle : un surtitre se lit
     seul. */
  return (
    <div className={`flex items-center ${className}`}>
      <span
        className={`text-[10px] font-medium uppercase tracking-[0.32em] ${tones[tone]}`}
      >
        {enMarque(children)}
      </span>
    </div>
  );
}

/* --- Titre display (police signature) --- */

export function Display({
  children,
  className = "",
  as: Tag = "h2",
}: {
  children: ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <Tag
      className={`font-revolve leading-[0.86] tracking-[-0.02em] text-ivoire ${className}`}
    >
      {children}
    </Tag>
  );
}

/* --- Bouton de réservation / CTA --- */

export function Cta({
  children,
  href,
  variant = "solid",
  size = "md",
  tone = "or",
  newTab = false,
  className = "",
}: {
  children: ReactNode;
  href: string;
  variant?: "solid" | "outline" | "ghost" | "pleine";
  size?: "md" | "lg";
  /* La teinte de la plaque. Par défaut `or` : le bouton prend l'accent de la
     page où il est posé — le violet de la boîte, le bleu de la terrasse,
     l'or du sunset — sans que la page ait à le nommer. `table` et `dehors`
     forcent l'accent d'un univers (la gastronomie, les terrasses) là où le
     bouton parle d'un lieu précis ; `neutre` donne la glace d'ivoire, sans
     teinte, pour les back-offices et les rangées. */
  tone?: "or" | "table" | "dehors" | "neutre";
  /* Une sortie (carte externe, itinéraire) garde la page en place. */
  newTab?: boolean;
  className?: string;
}) {
  /* Trois densités de la même glace, écrites dans `globals.css` : la pleine
     plaque pour le geste principal, la glace frugale pour le secondaire, le
     bouton nu pour les listes. Plus aucun `bg-*` ni `text-*` ici — la couleur
     est dans la plaque, l'écriture reste l'encre de la page. */
  const densites = {
    solid: "",
    outline: "nubi-bouton-fruste",
    ghost: "nubi-bouton-nue",
    /* La pleine couleur posée au repos : c'est exactement l'état que le
       survol accorde aux trois autres, tenu d'emblée. Un fronton qui pose
       deux portes peut donc les distinguer sans inventer une quatrième
       matière — la principale est pleine, la seconde reste en glace. */
    pleine: "nubi-bouton-pleine",
  };

  const teintes = {
    or: "",
    table: "nubi-bouton-table",
    dehors: "nubi-bouton-dehors",
    neutre: "nubi-bouton-neutre",
  };

  /* Deux pas seulement. `md` est le bouton de partout ; `lg` est réservé aux
     fronts où le bouton doit tenir contre un titre monumentale — et il prend
     pour cela toute la place qu'on lui donne : `w-full` sur la colonne du
     hero, 64 px de haut pour que la porte se voie de loin. */
  const sizes = {
    md: "gap-4 px-7 py-4 text-[10px]",
    lg: "h-16 w-full gap-5 px-10 text-[13px]",
  };

  return (
    <Link
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`nubi-bouton ${densites[variant]} ${teintes[tone]} group inline-flex items-center justify-center font-medium uppercase tracking-[0.25em] ${sizes[size]} ${className}`}
    >
      {children}

      <ArrowUpRight
        size={size === "lg" ? 18 : 15}
        className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
      />
    </Link>
  );
}

/* --- Lien d'accent, rendu comme un bouton ---

   ORDRE DU 2026-10-30 — « les liens soulignés comme "Toute la carte" et
   autres, fais-en des boutons ». Le trait sous le mot disparaît : la porte
   prend la glace frugale des boutons secondaires (`nubi-bouton-fruste`),
   la même matière que les `Cta variant="outline"`, et la flèche du lieu.
   Le composant garde son nom historique pour ne pas réécrire dix appels,
   mais il ne rend plus un lien souligné : il rend un bouton. */
export function UnderlineLink({
  children,
  href,
  newTab = false,
  className = "",
}: {
  children: ReactNode;
  href: string;
  /* Un lien qui garde l'onglet actuel permet de revenir en arrière avec le
     bouton du navigateur ; c'est le comportement par défaut, et celui de la
     carte complète. `newTab` n'est là que pour les sorties qui doivent
     laisser la page en place (réservation externe, document). */
  newTab?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`nubi-bouton nubi-bouton-fruste group inline-flex w-fit items-center justify-center gap-4 px-7 py-4 text-[10px] font-medium uppercase tracking-[0.25em] ${className}`}
    >
      {children}

      <ArrowUpRight
        size={15}
        className="transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
      />
    </Link>
  );
}

/* --- Hero pleine largeur commun à toutes les pages --- */

export function PageHero({
  image,
  alt,
  eyebrow,
  title,
  accent,
  lead,
  cta,
  ctaHref,
  tone = "or",
  footer,
  texte = "bas",
  align = "left",
  remonte = false,
}: {
  image: string;
  /* LOI DU 2026-10-18 : le hero d'une page NUBI n'est pas du décor. C'est la
     seule image qui dit de quel lieu on parle — la façade, les terrasses, la
     salle, un plat. Il était écrit `alt="" aria-hidden="true"`, donc un
     lecteur d'écran traversait dix pages sans jamais rencontrer leur photo.
     La prop est OBLIGATOIRE : `tsc` refuse désormais un hero sans phrase. */
  alt: string;
  eyebrow: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  cta?: string;
  ctaHref?: string;
  tone?: "or" | "rouge" | "lumiere";
  footer?: ReactNode;
  /* LOI DU 2026-10-28 — « mets [la tablée] en fond du hero de La carte et
     trouve un moyen de faire en sorte que le contenu textuel soit centré et en
     haut mais pas trop haut ». Le bloc se cale donc en HAUT du cadre, sur sa
     propre réserve de 144 px (`pt-36`, 17 % du cadre mesuré à 1 440), et non
     plus au pied ; il se centre, et la bande qui le protège suit son bord —
     elle tombe du haut, là où la photographie est déjà noire, au lieu de
     peser sur la table. Par défaut `"bas"` : les dix autres heroes ne bougent
     pas d'un pixel. */
  texte?: "bas" | "haut";
  /* ORDRE DU 2026-10-30 — « centre les textes du hero de la page about ».
     `align` ne touche QUE l'axe horizontal : le bloc garde sa position
     verticale (`texte`), sa réserve et sa bande de protection. Sans cette
     prop, `PageHero` ne savait centrer qu'en montant le bloc (`texte="haut"`),
     ce qui remontait aussi le titre et laissait le bas du cadre vide. */
  align?: "left" | "center";
  /* ORDRE DU 2026-10-30 — « remonte légèrement les textes du hero de la page
     privatisation ». Le bloc garde son alignement au bord bas, mais sa réserve
     de pied passe de 64/80 px à 96/112 px : l'écriture monte d'un rang sans
     quitter le bas du cadre. La bande de protection, elle, ne bouge pas — elle
     couvre toujours les 58 % du bas. */
  remonte?: boolean;
}) {
  /* LOI DU 2026-10-22 — UN TITRE NE SE PEINT PAS DE DEUX COULEURS. La clé
     `or` reste l'appel historique, mais sur une surface de nuit son accent de
     SECONDE LIGNE est repris par `--nubi-lumiere` (voir la règle hors couche
     dans `globals.css`) : le violet de la marque est la couleur de ce qu'on
     pousse, pas de ce qu'on lit à côté d'un mot blanc. Le jour garde son bleu,
     la boîte son néon, le dehors son or — chacun le dit par sa portée. */
  const accents = {
    or: "text-or nubi-accent-titre",
    rouge: "text-rouge",
    lumiere: "text-lumiere",
  };

  /* L'axe du bloc : `align="center"` centre l'écriture sans la remonter, et
     `texte="haut"` continue de centrer parce que c'est sa loi depuis le
     2026-10-28. Les deux se composent sans se contredire. */
  const centre = align === "center" || texte !== "bas";

  /* ORDRE DU 2026-10-27 — « mets le header en fond de l'image d'acceuil »,
     puis « fais le sur toutes les pages ». Sur les routes que la table de
     `chrome.ts` dit mesurées, le bandeau du haut n'a plus de réserve dans le
     flux : le hero monte donc jusqu'à y = 0 et la traverse. La réserve n'est
     pas volée, elle est DESCENDUE ici — `min-h` prend +88 px et le `pt` aussi,
     au pixel près — et comme le bloc d'écriture est calé en bas
     (`justify-end` + `pb-16`), son bord, sa ligne de pied et la jointure
     d'après ne bougent pas d'un rang.

     Le marqueur `data-nubi-chrome="fronton"` est ce que le chrome observe :
     c'est la PAGE qui dit qu'elle prête sa bande, jamais le bandeau qui le
     devine. Sur une route absente de la table — `/carte` et ses fiches, mesurées
     MÉTISES (la marque tombe sur du tissu blanc, la file des liens sur
     l'ardoise) — rien n'est posé, la réserve reste, et le hero rend exactement
     les classes qu'il rendait avant.

     Le `+` d'un `calc` CSS est encadré d'espaces, et Tailwind lit l'underscore
     comme cet espace : `min-h-[calc(92vh+88px)]` serait une valeur jetée par le
     navigateur, et le hero rendrait sa seule hauteur de contenu. */
  const porteLeFronton = porteeSurFronton(usePathname()) !== null;

  /* ORDRE DU 2026-10-30 — « met le footer en fond de la photo du hero », pour
     la page du restaurant gastronomique seul. Le pied sort du flux au-dessus de
     1 024 et se cale au bord du bas de la page ; pour qu'il trouve de la
     photographie à traverser — et non le titre du fronton — le cadre gagne en
     bas la hauteur que le pied occupe : 360 px mesurés (le pied rend 383 px à
     1 024 et 363 px de 1 280 à 1 920, `tmp-check/pied-hero.mjs`).

     Ce n'est pas de l'air ajouté : la page ne grandit pas. À 1 440 × 900 elle
     mesurait 1 279 px (916 de photo + 363 de pierre), elle en mesure 1 276 —
     3 px de moins, et la bande de pierre est rentrée dans l'image. Sous
     1 024, rien de cette réserve n'existe et le pied garde son papier. */
  const porteLePied = porteePiedSurPhoto(usePathname()) !== null;

  return (
    <section
      {...(porteLeFronton ? { "data-nubi-chrome": "fronton" } : {})}
      className={`
        relative overflow-hidden bg-noir
        ${porteLeFronton ? "min-h-[calc(92vh_+_88px)]" : "min-h-[92vh]"}
        ${porteLePied ? "lg:pb-[360px]" : ""}
      `}
    >
      <img
        src={image}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* LOI DU 2026-10-17 : le voile PLAT `bg-noir/60` était déjà retiré.

      LOI DU 2026-10-21 (« eviter l'assombrissement de l'image principal »,
      redit pour la carte et pour le blog) : les DEUX nappes qui restaient
      tombent à leur tour. Elles couvraient tout le cadre, chacune, et se
      multipliaient : à droite `from-noir/… to-noir/20` rendait 80 % de la
      lumière, mais posée dessus `from-noir via-noir/15 to-noir/25` n'en
      laissait passer que 75 % — soit 60 % au total, et jusqu'à 15 % dans le
      tiers du haut où l'écriture ne descend jamais. La photo était donc grise
      PARTOUT, y compris là où rien ne se lit. Une nappe qui protège un texte
      ne doit tenir QUE ce texte.

      Il reste DONC UNE bande, calée en bas, à la hauteur du bloc d'écriture
      (58 % du cadre mesuré sur le `max-w-5xl` + son pied de page). Depuis
      le retrait de l'ombre locale (2026-10-29), c'est elle, et elle seule,
      qui porte l'écriture : elle tient ce texte et laisse les 42 % du haut
      à la photographie. Le cadre du lieu se voit donc à sa valeur vraie sur
      plus de la moitié de sa surface. */}
      {texte === "bas" ? (
        <div className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-noir/85 via-noir/35 to-transparent" />
      ) : (
        /* La même bande, au bord d'en haut : elle ne tient plus que le bloc
           d'écriture, et ce bord de la photographie est déjà noir — le marbre
           et les assiettes, eux, restent à leur valeur vraie.

           Sa hauteur se lit sur le bloc le plus long que cette portée reçoive :
           `/galerie`, dont la phrase d'accueil et la porte descendent à 75 % du
           cadre et la console à 85 %. À 74 % et un plateau de 55 %, la bande
           n'était plus qu'à 10-15 % de noir à ce niveau : la phrase y tombait à
           1,32 dans ses pixels les plus clairs et la plaque à 2,07. Elle court
           donc jusqu'à 80 %, avec un plateau à 60 % — et s'arrête là : le bas du
           cadre reste à la valeur vraie de la photo. `/carte` (bloc à 63 %) et
           `/blog` (fond noir jusqu'au bord) y gagnent sans y perdre. */
        <div className="absolute inset-x-0 top-0 h-[80%] bg-gradient-to-b from-noir/85 via-noir/60 to-transparent" />
      )}

      {/* Le halo du hero est retiré, et c'est à lire comme une loi : posé
          APRÈS l'image, ce cercle de 500 px en `var(--nubi-halo)` à 22 %
          (argent-profond-clair rgb(223,231,238) sur le site, ciel
          rgb(70,188,228) sur la terrasse) se peignait PAR-DESSUS la photo.
          Vérifié dans l'ordre de rendu réel (`elementsFromPoint`, calques
          `pointer-events:none` rendus atteignables le temps de la mesure) :
          il couvrait le cadre entier des dix heroes de la maison. Un flou de
          150 px à 22 % d'un argent quasi blanc relève les noirs de la scène
          vers L 0,23 là où ils étaient à 0,05 — soit exactement l'« effet de
          blur blanc » signalé le 2026-10-17. Le halo reste du décor là où le
          décor est un fond : `ReserveBanner`, les sections pleines. Sur une
          photo, il n'a plus d'emploi — la photo EST le décor. */}

      {/* La colonne d'écriture porte la même réserve que le cadre : `pt` à
          232 px au lieu de 144 (`pt-36`), et la hauteur de 92 `vh` grossie de
          88 px. Le bloc est calé en bas, donc seul le plancher du haut
          descend — l'écriture ne peut pas monter sous le bandeau, et rien ne
          bouge au pied. */}
      <div
        className={`
          nubi-shell relative z-10 flex flex-col
          ${texte === "bas" ? "justify-end" : "justify-start"}
          ${remonte ? "pb-24 md:pb-28" : "pb-16 md:pb-20"}
          ${porteLeFronton ? "min-h-[calc(92vh_+_88px)] pt-[232px]" : "min-h-[92vh] pt-36"}
        `}
      >
        <div
          className={`max-w-5xl ${centre ? "mx-auto text-center" : ""}`}
        >
          <Eyebrow tone={tone} className={centre ? "mb-8 justify-center" : "mb-8"}>
            {eyebrow}
          </Eyebrow>

          {/* LOI DU 2026-10-22 : « les titres sur les pages secondaires, réduis
              la taille ». Le titre de hero était à 11 `vw` sans plafond utile :
              158,4 px mesurés à 1440 sur les six pages secondaires, soit deux
              lignes de 130 px qui mangeaient 29 % du cadre de 92 `vh` — la
              photo du lieu n'avait plus que le tiers du haut pour elle.
              Il descend à 7,2 `vw` plafonné à 7 `rem` : 103,7 px à 1440
              (−35 %), 112 px au plafond dès 1556 px, 51,2 px à 390 (l'ancien
              plancher de 57,6 tenait le mobile, lui ne bouge que de 11 %).
              L'échelle des secondaires devient 104 › 74 › 66 (hero › bandeau
              de fin › titre de section) ; elle était 158 › 109 › 88. */}
          <h1 className="font-revolve text-[clamp(3.2rem,7.2vw,7rem)] leading-[0.86] tracking-[-0.03em] text-ivoire">
            {title}
            {accent && (
              <>
                <br />
                <span className={accents[tone]}>{accent}</span>
              </>
            )}
          </h1>

          {(lead || cta) && (
            /* ORDRE DU 2026-10-28 (« centre le bouton et met le un peu plus
               bas », puis « fais le sur galerie aussi ») : sur la portée
               `"haut"`, la rangée devient une COLONNE centrée sur l'axe du bloc.
               C'est mesuré : tant qu'elle restait en ligne, le bloc shrink-to-fit
               se dimensionnait exactement sur `lead + gap + porte` (778 px à
               1 440 sur `/galerie`), `md:justify-center` n'avait plus un pixel
               libre, et la porte retombait à droite (centre 993 pour un axe à
               713). Pile et centrée, la porte est sur l'axe (713) sous sa phrase
               — et `/carte`, qui n'a plus de phrase, garde sa porte seule au
               centre. Les dix autres heroes gardent leurs deux colonnes en ligne
               et leurs 48 px. */
            <div
              className={
                centre
                  ? "mt-20 flex flex-col items-center gap-8"
                  : "mt-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between"
              }
            >
              {/* Et le sous-titre monte : même loi, sens inverse. À 14/28 il
                  faisait la moitié du corps d'un titre de 158 px et se lisait
                  comme une note de bas de page ; à 16/32 sur une colonne de
                  512 px, il tient son rôle de phrase d'accueil. */}
              {lead && (
                <p
                  className={`max-w-lg text-base leading-8 text-ivoire/60 ${
                    centre ? "mx-auto" : ""
                  }`}
                >
                  {enMarque(lead)}
                </p>
              )}

              {/* ORDRE DU 2026-10-30 — « certains boutons sur les hero ne sont
                  pas assez visibles corrige ca ». La porte du fronton était
                  une glace au repos : fond transparent, un lavis d'accent à
                  22 % et un filet à 38 %. Sur une photographie claire elle
                  n'avait plus de contour, et l'on ne voyait qu'un mot blanc
                  flottant. Elle prend donc la plaque PLEINE — le même état que
                  la porte principale de l'accueil (`nubi-bouton-pleine`), où
                  la couleur du lieu est posée d'emblée et l'écriture suit la
                  loi des aplats (`--nubi-ecriture-accent` : encre sur le
                  violet-clair de la nuit, blanc sur le violet du jour). Le
                  survol garde son reflet et ses deux pixels de levée. */}
              {cta && ctaHref && (
                <Cta href={ctaHref} variant="pleine">
                  {cta}
                </Cta>
              )}
            </div>
          )}
        </div>

        {footer && (
          /* La réserve de `pr-12` est rendue : elle tenait la ligne hors de
             la plaque WhatsApp (x 1337-1393 à 1 440), retirée le 2026-10-29
             (« retire le whatsapp »). La ligne reprend toute la largeur du
             bloc.

             Une ligne de pied se montre partout, et se lit partout : c'est sa
             photographie qui la porte, plus son niveau dans le cadre. `/carte`
             ne la rend plus du tout depuis l'ordre du 28-10 (« retire la barre
             avec togbin et tout ») — l'adresse et le service sont déjà au pied
             de la maison. Elle ne porte plus d'ombre locale : ce qui la
             détache de la photo est la bande du fronton. */
          <div className="mt-16 flex items-end justify-between border-t border-ivoire/10 pt-5 text-[9px] uppercase tracking-[0.25em] text-ivoire/60">
            {enMarque(footer)}
          </div>
        )}
      </div>
    </section>
  );
}

/* --- Le nom quand il est mis en lumière --- */

/* LOI DU 2026-10-21 : « quand le NUBI est mis en lumière, je préfère que tu
   utilises le logo ». Le nom de la maison ne s'écrit plus quand il tient l'
   accent lumineux d'un titre : il se montre, dessiné, la même image que le
   fronton de l'accueil.

   Deux mesures rather que du goût :
   — `h-[0.62em]` : l'échelle suit la FONTE du titre qu'elle couronne, et non
     un `vw` — à 11 `vw` de titre le mot faisait 158 px de corps, l'encre du
     logo à 0,62 `em` en fait 98, entre la capitale et l'ascendante ;
   — `brightness-0 invert` : la marque est dessinée à l'encre, et la maison a
     banni l'or. Le filtre est celui de la charte (`--nubi-marque`), en sens
     inverse : sur la photo du hero, la marque se lit blanche comme le reste
     de l'écriture.

   SOURCE VECTORIELLE LE 2026-10-27 — brief « corriger le logo qui apparaît
   pixelisé ». `/logo.png` faisait 146 px de haut : à l'échelle d'un titre de
   11 `vw` le mot était agrandi, et ses angles montaient en escalier.
   `/logo.svg` est le tracé de ce même fichier (recouvrement doux 0,96, masse
   d'encre 0,999) ; l'échelle en `em` et le filtre ne bougent pas. */
export function LogoDeMarque({ className = "" }: { className?: string }) {
  return (
    <img
      src="/logo.svg"
      alt="NUBI"
      className={`
        inline-block h-[0.62em] w-auto shrink-0
        align-middle
        brightness-0 invert
        ${className}
      `}
    />
  );
}

/* --- En-tête de section --- */

export function SectionHeading({
  eyebrow,
  title,
  accent,
  lead,
  tone = "or",
  align = "left",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  tone?: "or" | "rouge" | "lumiere";
  align?: "left" | "center";
  className?: string;
}) {
  const accents = { or: "text-or", rouge: "text-rouge", lumiere: "text-lumiere" };

  return (
    <div
      className={
        align === "center"
          ? `text-center ${className}`
          : `${className}`
      }
    >
      {eyebrow && (
        <Eyebrow
          tone={tone}
          className={align === "center" ? "justify-center" : ""}
        >
          {eyebrow}
        </Eyebrow>
      )}

      <Display
        className={`mt-6 text-[clamp(2.1rem,4.6vw,4.1rem)] ${
          accent ? accents[tone] : ""
        }`}
      >
        {title}
        {accent && (
          <>
            <br />
            <span className={accents[tone]}>{accent}</span>
          </>
        )}
      </Display>

      {lead && (
        <p
          /* `/60` et non `/50` : sur le jour l'ivoire est l'encre, et à 50 %
             elle ne tenait que 3,63:1 sur le blanc de la marque — sous le
             plancher de la maison. À 60 % elle y monte à 5,18:1, et sur la
             nuit elle reste dans sa marge (6,4:1 au lieu de 4,9).

             LOI DU 2026-10-22 : le titre rogne (88 → 66 px à 1440), le propos
             monte (14/28 → 16/32). Même pas que dans `PageHero`. */
          className={`mt-7 text-base leading-8 text-ivoire/60 ${
            align === "center" ? "mx-auto max-w-xl" : "max-w-lg"
          }`}
        >
          {enMarque(lead)}
        </p>
      )}
    </div>
  );
}

/* --- Bandeau final : la sortie de page ---

   Il s'appelait « bandeau de réservation » et disait `Réserver` sur les
   treize pages — le mot revenait six fois par page (deux dans le chrome du
   haut, deux dans le pied, un dans le hero, ici). La réservation EST déjà
   dans le header et dans le pied, sur toute l'application : la sortie d'une
   page n'a donc plus à la répéter, elle ouvre la porte qui tient au sujet de
   la page. D'où `cta` et `ctaHref`, laissés à leur valeur d'origine par
   défaut pour que les pages non encore remaniées ne bougent pas. */

export function ReserveBanner({
  eyebrow = "NUBI · Cotonou",
  title = "Prenez",
  accent = "place.",
  lead,
  tone = "or",
  cta = "Réserver",
  ctaHref = "/book",
  surface = "jour",
}: {
  eyebrow?: string;
  title?: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  tone?: "or" | "rouge";
  cta?: ReactNode;
  ctaHref?: string;
  surface?: "jour" | "nuit";
}) {
  /* Même loi que dans `PageHero` : la seconde ligne du titre prend la valeur
     de la surface. Le marqueur ne se pose que sur la bande de NUIT — la liste
     d'ancêtres sombres est impossible ici, la racine de l'application est
     `bg-noir` et elle colorerait les onze bandeaux de jour, dont l'accent est
     le violet d'écriture validé. La boîte, seule page à passer `surface="nuit"`,
     reprend son néon par la portée `.nubi-club`. */
  const nuit = surface === "nuit";
  const accents = {
    or: nuit ? "text-or nubi-accent-titre" : "text-or",
    rouge: "text-rouge",
  };

  /* LOI DU 2026-10-21 — LE BANDEAU DU BAS EST EN JOUR. « Les sections du bas
     sur presque toutes les pages sont noires, je les veux en blanches » : les
     onze pages portent ce bandeau, il est donc corrigé une fois ici plutôt que
     onze fois là-bas. La portée `nubi-jour` est posée sur la bande elle-même,
     et non sur chaque écriture : l'ivoire y retombe à l'encre, le filet
     `ivoire/10` à un filet d'encre, et l'accent `or` au violet d'écriture — la
     maison ne choisit pas la couleur du texte, elle choisit la surface.
     Le `Glow` part avec le fond sombre : un bouquet flouté de 560 px n'a
 jamais été qu'une teinte peinte sur une surface, et sur le blanc il ne dit
     plus rien. Les mesures verticales sont réduites d'un cran (112 / 160 px
     au lieu de 160 / 224) avec le pied de page compacte.

     LE « PRESQUE » DE LA LOI, DIT PAR `surface` (second ordre, le même jour) :
     « sur la page Boite je veux que le final cta soit comme avant ». La
     boîte de nuit est une page de nuit jusqu'au bout (`<main class="nubi-club
     bg-noir">`), et sa sortie blanche y faisait une couture blanche en bas
     d'une descente sombre. Le bandeau reprend donc sa surface d'avant —
     `bg-noir-profond`, son halo de 560 px et ses 112 / 160 px — sur place,
     par une valeur de prop, sans que les dix autres pages bougent. Une
     surface ne se redit pas page par page : elle se demande.

     ORDRE DU 2026-10-30 — « retire les lignes séparatrices de sections sur
     toutes les pages » : le bandeau ne porte plus de filet en tête. Le blanc
     (`nubi-jour bg-blanc`) ou le noir (`bg-noir-profond`) suffit à le
     détacher de la section qui précède ; sur la boîte, c'est la fin du noir
     qui fait la couture. */

  return (
    <section
      className={`
        relative overflow-hidden
        ${
          nuit
            ? "bg-noir-profond px-6 py-28 md:px-10 md:py-40"
            : "nubi-jour bg-blanc px-6 py-16 text-noir md:px-10 md:py-24"
        }
      `}
    >
      {nuit && (
        <Glow
          opacity="20"
          className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          size={560}
        />
      )}

      <div className="relative mx-auto max-w-[1000px] text-center">
        <Eyebrow tone={tone} className="justify-center">
          {eyebrow}
        </Eyebrow>

        {/* 74 px à 1440 : la bande de fin reste AU-DESSOUS du titre de hero
            (104) et AU-DESSUS du titre de section (66). À 108,8 elle criait
            plus fort que la page qu'elle fermait. */}
        <Display className="mt-7 text-[clamp(2.3rem,5.1vw,4.6rem)]">
          {title}
          <br />
          <span className={accents[tone]}>{accent}</span>
        </Display>

        {lead && (
          <p className="mx-auto mt-8 max-w-xl text-base leading-8 text-ivoire/60">
            {enMarque(lead)}
          </p>
        )}

        <Cta href={ctaHref} className="mt-10">
          {cta}
        </Cta>
      </div>
    </section>
  );
}
