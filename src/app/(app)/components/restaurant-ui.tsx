"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarPlus,
  Camera,
  HomeIcon,
  Mail,
  Menu,
  Utensils,
  X,
  BookOpen,
  Music2,
  Sun,
  MapPin,
  ChevronDown,
  Wine,
  Sparkles,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { porteeChrome } from "@/lib/nubi/chrome";
import { Instagram } from "./marques";
import { Monogramme } from "./nubi-ui";

interface NavLink {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

/* L'ordre de visite du lieu : dehors, la salle, la piste. Le même que sur
   l'accueil, dans le sommaire, le pied de page et la carte. */
const experienceLinks: NavLink[] = [
  {
    name: "Les Terrasses",
    href: "/terrasse",
    icon: Sun,
  },
  {
    name: "Restaurant Gastronomique",
    href: "/restaurant",
    icon: Utensils,
  },
  {
    name: "Boîte de nuit",
    href: "/club",
    icon: Music2,
  },
];

/* LOI DU 2026-10-20 ter — le bandeau ne montre plus que la visite. Trois
   groupes, une seule liste :

   · `navBarre` : ce que la barre du haut porte elle-même, dans l'ordre du
     passage — l'entrée, la carte, l'agenda, le regard ;
   · `navPrivatisation` : privatiser, c'est réserver un lieu entier. La porte
     se range donc avec celle de la table, dans le groupe d'action, et non
     plus au milieu des pages qu'on lit ;
   · `navFormalites` : écrire et savoir qui nous sommes. Les deux se replient
     sous le déroulant, à leur pied, derrière un filet — elles sont lues une
     fois, pas huit par visite, et le pied les porte déjà deux fois.

   Huit écritures dans la barre, c'était cinq de trop pour une page qui s'lit
   en trois secondes. Le tiroir mobile, lui, continue de tout montrer. */

/* La galerie est la seule entrée que le bandeau porte en barre ET que le
   déroulant « L'expérience » reprend en son second étage (ordre du
   2026-10-22). Elle est donc nommée une fois, et les deux appels la prennent
   par référence : deux objets littéraux séparés seraient deux écritures à
   faire concorder à la main.

   La galerie n'est pas un quatrième univers : c'est le regard que l'on porte
   sur les trois. */
const navGalerie: NavLink = {
  name: "Galerie",
  href: "/galerie",
  icon: Camera,
};

const navBarre: NavLink[] = [
  {
    name: "Accueil",
    href: "/",
    icon: HomeIcon,
  },
  {
    name: "La carte",
    href: "/carte",
    icon: Wine,
  },
  {
    name: "À la une",
    href: "/blog",
    icon: BookOpen,
  },
  navGalerie,
];

const navPrivatisation: NavLink = {
  name: "Privatisation",
  href: "/privatisation",
  icon: Sparkles,
};

const navFormalites: NavLink[] = [
  {
    name: "Contact",
    href: "/contact",
    icon: Mail,
  },
  {
    name: "À propos de nous",
    href: "/about",
    icon: MapPin,
  },
];

/* L'étage « Le lieu » du déroulant, à la place des formalités. Ordre du
   2026-10-22 : « dans L'expérience, à la place de Contact, mets Galerie ».
   Contact n'est pas retiré du chrome — le tiroir mobile le parcourt encore
   (`mainNavLinks`), le pied le porte, et `/contact` reste sa page. C'est le
   panneau qui change d'étage : il montre ce qu'on regarde (la galerie) avant
   ce qu'on écrit. */
const navLieu: NavLink[] = [navGalerie, navFormalites[1]];

/* La liste complète, dans l'ordre de visite : le tiroir mobile et toute
   reprise future la parcourent entière. */
const mainNavLinks: NavLink[] = [
  ...navBarre,
  navPrivatisation,
  ...navFormalites,
];


/* =========================================================
   NUBI — DIRECTION ARTISTIQUE
========================================================= */

const charcoal = "#0A0A0B";
const charcoalDeep = "#050505";
const ivory = "#EEF3F7";
const ivoryMuted = "#D2D9DC";
const botanical = "#130932";
const botanicalDeep = "#0C0620";
const gold = "#B155DD";
const yellow = "#46BCE4";

/* =========================================================
   LE CHROME EMPRUNTE LA NUIT D'UNE BANDE
========================================================= */

/* Instruction du 2026-10-21 : « sur la partie feel the night, le header et le
   footer deviennent noirs temporairement, et quand on quitte ça redevient
   blanc ».

   La table de portée du 2026-10-20 ne suffit pas : elle répond à « quelle
   page encadrons-nous ? », et ici la page entière est de jour — c'est UNE
   bande, à mi-descente, qui est de nuit. Le lien ne peut donc plus être la
   route ; il doit être la position. Plutôt que d'inventer une couleur au
   chrome, on lui prête la portée de la bande elle-même : `nubi-nuit` remet
   l'ivoire, le néon, la glace et le filtre de la marque à leurs valeurs de
   nuit, exactement comme le fait un cadre photo sombre posé dans une page
   blanche.

   Le détecteur est une mesure, pas un goût : la bande commande le chrome
   quand elle EST l'écran, c'est-à-dire quand elle occupe au moins 70 % de la
   hauteur du viewport. Deux surfaces, un seul seuil, vérifiées au rendu :

   · sur un quai (≥ 1 024 px), l'enfant épinglé à `top: 88px` mesure
     `100dvh - 88px`, soit 812/900 = 90 % — la commande court tout le long du
     blocage et se lâche 182 px après la sortie d'épinglage ;
   · hors quai, la section de `90vh` (760 px sous 844) franchit le seuil dès
     qu'elle entre et le tient 422 px de descente.

   Un seuil lu sur la ZONE SOUS LE BANDEAU, lui, ne donnait que 19 px de
   fenêtre en portrait : une bande de `90vh` ne remplit presque jamais
   exactement `100dvh - 88px`, et le chrome n'aurait pas eu le temps de
   porter la nuit. */

/** La portée prêtée à la bande de nuit de l'accueil. */
const PORTEE_EMPRUNTEE = "nubi-nuit bg-noir text-ivoire";

/** La bande qui prête sa surface se dit elle-même dans le DOM de la page. */
const BANDE_EMPRUNTEE = '[data-nubi-chrome="nuit"]';

function useChromeEmpunteLaNuit(chemin: string) {
  const [surLaBande, setSurLaBande] = useState(false);

  useEffect(() => {
    /* La bande n'existe qu'à l'accueil : hors d'elle, rien n'est observé, et
       la valeur rendue est reprise par le `chemin` plus bas — pas par un
       `setState` ici, qui relancerait un rendu pour rien. */
    if (chemin !== "/") return;

    let observeur: IntersectionObserver | null = null;
    let guetteur: MutationObserver | null = null;

    function brancher(bande: Element) {
      observeur = new IntersectionObserver(
        ([entree]) => {
          if (!entree) return;
          setSurLaBande(entree.intersectionRect.height >= innerHeight * 0.7);
        },
        {
          /* Le seuil s'appuie sur les `threshold` ci-dessous : l'observateur
             réveille le callback à 0,78 de la hauteur de la bande, ce qui
             tombe à peu près sur les 0,7 de viewport retenus ici — la bande
             mesure ~90 % de l'écran sur les deux surfaces. */
          threshold: [0, 0.35, 0.5, 0.78, 0.9],
        }
      );
      observeur.observe(bande);
    }

    const parue = document.querySelector(BANDE_EMPRUNTEE);
    if (parue) {
      brancher(parue);
    } else {
      /* Le gabarit monte son chrome avant que la page n'ait rendu ses bandes
         (une route en cours de chargement, un `loading.tsx` devant) : on
         guette la parution, et le guetteur se retire dès qu'il a trouvé. */
      guetteur = new MutationObserver(() => {
        const bande = document.querySelector(BANDE_EMPRUNTEE);
        if (!bande) return;
        guetteur?.disconnect();
        guetteur = null;
        brancher(bande);
      });
      guetteur.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      observeur?.disconnect();
      guetteur?.disconnect();
    };
  }, [chemin]);

  /* Le chemin porte la valeur : revenir d'une autre page ne doit pas rendre
     la nuit d'avant. Et un observateur qui se branche appelle toujours son
     callback une fois, donc la valeur reprend d'elle-même la position du
     visiteur dès l'accueil remonté. */
  return surLaBande && chemin === "/";
}

/* =========================================================
   HEADER
========================================================= */

export function Header() {
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileExpOpen, setMobileExpOpen] = useState(false);

  const pathname = usePathname();
  /* La surface et l'accent du lieu, tels que la page les dit elle-même —
     sauf sur la bande de nuit de l'accueil, qui les dit mieux que la page. */
  const surLaBandeDeNuit = useChromeEmpunteLaNuit(pathname);
  const portee = surLaBandeDeNuit ? PORTEE_EMPRUNTEE : porteeChrome(pathname);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  /* Le déclencheur s'allume pour tout ce que son panneau porte désormais :
     les trois univers et l'étage « Le lieu ». Une porte pliée sous le
     déroulant qui ne l'allume pas laisse la barre muette sur sa propre page. */
  const isExperienceActive = [...experienceLinks, ...navLieu].some(
    (link) => link.href === pathname
  );

  return (
    <>
      {/* =========================================================
          HEADER SPACER
      ========================================================= */}

      <div className="h-[88px]" aria-hidden="true" />

      {/* =========================================================
          HEADER
      ========================================================= */}

      {/* Le bandeau prend la surface de la page qu'il encadre (loi du
          2026-10-20) : `portee` porte mot pour mot les classes de portée du
          `<main>` — la pierre blanche et l'encre sur une page de jour, la
          nuit et l'ivoire sur `/club` ou `/galerie`, et par-dessus cela
          l'accent du lieu (`nubi-terrasse` rend l'or du dehors, `nubi-table`
          la braise de la salle, `nubi-club` le néon de la piste).

          Opaque, sans glace : posé sur un hero sombre comme sur une page
          blanche, il ne doit rien laisser traverser. Le filet du bas se lit
          à 7 % d'ivoire, donc d'encre le jour et de blanc la nuit — un seul
          rôle pour les deux faces.

          Le `transition-colors` n'est pas un ornement : la portée peut changer
          SANS que le visiteur change de page (la bande de nuit de l'accueil la
          prête au chrome, ci-dessus). Un aplat qui passe du blanc à l'encre
          d'un coup de classe se lit comme un clignotement. */}
      <header
        className={`
          ${portee}
          fixed inset-x-0 top-0 z-50
          h-[88px]
          border-b border-ivoire/[0.07]
          transition-colors duration-500
        `}
      >
        <div className="mx-auto flex h-full max-w-[1500px] items-center px-5 md:px-8 lg:px-10">

          {/* =====================================================
              LOGO
          ===================================================== */}

          <Link
            href="/"
            aria-label="NUBI — accueil"
            className="group flex shrink-0 items-center"
          >
            {/* Sous 640 px, la place est au marquage réduit. La charte (p. 9)
                donne la « version icône » pour « les profils sociaux, favicons
                et marquages réduits » : à 56 px de boîte, le mot de quatre
                lettres tombait à 24 px de haut et le trait de Revolve avec.
                Le sceau, lui, est un SVG — il prend `currentColor`, donc
                l'ivoire du bandeau, et reste net à toute densité. */}
            <Monogramme className="h-11 w-11 transition-opacity duration-500 group-hover:opacity-70 sm:hidden" />

            {/* Le mot NUBI est un PNG blanc : c'est la surface du bandeau qui
                dit s'il doit virer à l'encre (`brightness(0)`, le jour) ou
                rester tel quel (la nuit). Le filtre se lit du rôle
                `--nubi-marque`, jamais d'une classe posée ici. */}
            <Image
              src="/logo.png"
              alt="NUBI"
              width={70}
              height={70}
              priority
              className="
                hidden h-14 w-14
                object-contain
                [filter:var(--nubi-marque,none)]
                transition-all duration-500
                group-hover:opacity-70
                sm:block
              "
            />
          </Link>

          {/* =====================================================
              DESKTOP

              `gap-10 → gap-8` ici, `gap-8 → gap-6` sur la rangée : le
              bandeau se resserre avec le nombre de portes, sinon le vide
              absorbe ce que les retraits apportent.
          ===================================================== */}

          <div className="ml-auto hidden items-center gap-8 min-[1200px]:flex">

            <nav className="flex items-center gap-6">

              {/* ACCUEIL */}

              <Link
                href="/"
                className={`
                  group relative
                  py-3
                  text-[10px]
                  font-medium
                  uppercase
                  tracking-[0.2em]
                  transition-colors duration-300
                  ${
                    pathname === "/"
                      ? "text-ivoire"
                      : "text-ivoire/70 hover:text-ivoire"
                  }
                `}
              >
                Accueil

                <span
                  className={`
                    absolute
                    bottom-1
                    left-0
                    h-px
                    bg-or
                    transition-all duration-300
                    ${
                      pathname === "/"
                        ? "w-full"
                        : "w-0 group-hover:w-full"
                    }
                  `}
                />
              </Link>

              {/* =================================================
                  EXPERIENCE
              ================================================= */}

              <div className="relative" ref={dropdownRef}>

                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  onMouseEnter={() => setDropdownOpen(true)}
                  className={`
                    group relative
                    flex items-center gap-2
                    py-3
                    text-[10px]
                    font-medium
                    uppercase
                    tracking-[0.2em]
                    transition-colors duration-300
                    ${
                      isExperienceActive
                        ? "text-ivoire"
                        : "text-ivoire/70 hover:text-ivoire"
                    }
                  `}
                >
                  L'Expérience

                  <ChevronDown
                    className={`
                      h-3 w-3
                      transition-transform duration-300
                      ${dropdownOpen ? "rotate-180" : ""}
                    `}
                  />

                  <span
                    className={`
                      absolute
                      bottom-1
                      left-0
                      h-px
                      bg-or
                      transition-all duration-300
                      ${
                        isExperienceActive
                          ? "w-full"
                          : "w-0 group-hover:w-full"
                      }
                    `}
                  />
                </button>

                {/* DROPDOWN */}

                {dropdownOpen && (
                  <div
                    onMouseLeave={() => setDropdownOpen(false)}
                    className="
                      absolute
                      left-1/2
                      top-full
                      mt-4
                      w-[290px]
                      -translate-x-1/2
                      overflow-hidden
                      border
                      border-ivoire/10
                      bg-chrome
                      p-2
                      shadow-[0_25px_60px_-24px_rgb(10_10_11/0.28)]
                    "
                  >

                    {/* SMALL LABEL */}

                    <div className="px-4 pb-3 pt-3">

                      <span className="text-[8px] uppercase tracking-[0.3em] text-metal">
                        Les univers <span className="font-revolve">NUBI</span>
                      </span>

                    </div>

                    <div className="h-px bg-ivoire/[0.07]" />

                    {experienceLinks.map(
                      ({ name, href, icon: Icon }) => {
                        const active = pathname === href;

                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setDropdownOpen(false)}
                            className={`
                              group/item
                              relative
                              flex items-center gap-4
                              px-4 py-4
                              text-[10px]
                              uppercase
                              tracking-[0.12em]
                              transition-all duration-300
                              ${
                                active
                                  ? "text-or"
                                  : "text-ivoire/70 hover:bg-ivoire/[0.04] hover:text-ivoire"
                              }
                            `}
                          >

                            <Icon
                              className={`
                                h-4 w-4
                                ${
                                  active
                                    ? "text-or"
                                    : "text-ivoire/45 group-hover/item:text-or"
                                }
                              `}
                            />

                            <span>{name}</span>

                            <ArrowRight
                              className="
                                ml-auto
                                h-3.5 w-3.5
                                opacity-0
                                -translate-x-2
                                transition-all duration-300
                                group-hover/item:translate-x-0
                                group-hover/item:opacity-100
                              "
                            />

                          </Link>
                        );
                      }
                    )}

                    {/* =================================================
                        LE LIEU — second étage du déroulant

                        Le panneau n'est plus seulement la liste des trois
                        univers : il devient le pli des portes secondaires. Le
                        filet et l'étiquette disent que l'on change d'étage, pas
                        que l'on a fini de lire.
                    ================================================= */}

                    <div className="mt-2 h-px bg-ivoire/[0.07]" />

                    <div className="px-4 pb-2 pt-3">

                      <span className="text-[8px] uppercase tracking-[0.3em] text-metal">
                        Le lieu
                      </span>

                    </div>

                    {navLieu.map(
                      ({ name, href, icon: Icon }) => {
                        const active = pathname === href;

                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setDropdownOpen(false)}
                            className={`
                              flex items-center gap-4
                              px-4 py-3
                              text-[10px]
                              uppercase
                              tracking-[0.12em]
                              transition-colors duration-300
                              ${
                                active
                                  ? "text-or"
                                  : "text-ivoire/70 hover:text-ivoire"
                              }
                            `}
                          >
                            <Icon
                              className={`
                                h-4 w-4
                                ${
                                  active
                                    ? "text-or"
                                    : "text-ivoire/45"
                                }
                              `}
                            />

                            <span>{name}</span>
                          </Link>
                        );
                      }
                    )}

                  </div>
                )}
              </div>

              {/* =================================================
                  AUTRES PORTES DE LA BARRE

                  `navBarre.slice(1)` et non plus `mainNavLinks.slice(1)` :
                  la barre ne rend plus que la visite. Privatisation est
                  descendue au groupe d'action, Contact et À propos se
                  replient sous le déroulant.
              ================================================= */}

              {navBarre.slice(1).map(({ name, href }) => {

                const active = pathname === href;

                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`
                      group relative
                      py-3
                      text-[10px]
                      font-medium
                      uppercase
                      tracking-[0.2em]
                      transition-colors duration-300
                      ${
                        active
                          ? "text-ivoire"
                          : "text-ivoire/70 hover:text-ivoire"
                      }
                    `}
                  >
                    {name}

                    <span
                      className={`
                        absolute
                        bottom-1
                        left-0
                        h-px
                        bg-or
                        transition-all duration-300
                        ${
                          active
                            ? "w-full"
                            : "w-0 group-hover:w-full"
                        }
                      `}
                    />
                  </Link>
                );
              })}

            </nav>

            {/* =====================================================
                ACTIONS

                Deux portes, une seule idée : pousser. Privatisation arrive
                dans ce groupe parce que privatiser, c'est réserver tout le
                lieu — la même écriture que la barre, sans plaque, pour que
                « Réserver » reste la main tendue et l'autre une simple adresse.
            ===================================================== */}

            <div className="ml-1 flex items-center gap-5">

              {/* PRIVATISATION */}

              <Link
                href={navPrivatisation.href}
                aria-current={
                  pathname === navPrivatisation.href ? "page" : undefined
                }
                className={`
                  group relative
                  py-3
                  text-[10px]
                  font-medium
                  uppercase
                  tracking-[0.2em]
                  transition-colors duration-300
                  ${
                    pathname === navPrivatisation.href
                      ? "text-ivoire"
                      : "text-ivoire/70 hover:text-ivoire"
                  }
                `}
              >
                {navPrivatisation.name}

                <span
                  className={`
                    absolute
                    bottom-1
                    left-0
                    h-px
                    bg-or
                    transition-all duration-300
                    ${
                      pathname === navPrivatisation.href
                        ? "w-full"
                        : "w-0 group-hover:w-full"
                    }
                  `}
                />
              </Link>

              {/* RESERVER */}

              <Link
                href="/book"
                className="
                  nubi-bouton
                  group
                  inline-flex
                  items-center gap-4
                  px-5 py-3
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                "
              >
                Réserver

                <ArrowRight
                  className="
                    h-3.5 w-3.5
                    transition-transform duration-300
                    group-hover:translate-x-1
                  "
                />
              </Link>

            </div>
          </div>

          {/* =====================================================
              MOBILE
          ===================================================== */}

          <div className="ml-auto flex items-center gap-3 min-[1200px]:hidden">

            {/* RESERVER */}

            <Link
              href="/book"
              className="
                nubi-bouton
                inline-flex
                items-center
                px-4 py-2.5
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.14em]
              "
            >
              Réserver
            </Link>

            {/* MENU */}

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={open}
              className="
                nubi-bouton
                nubi-bouton-fruste
                inline-flex
                items-center
                justify-center
                p-2.5
              "
            >
              {open ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

          </div>
        </div>

        {/* =========================================================
            MOBILE MENU
        ========================================================= */}

        {/* LOI DU 2026-10-21 — le menu s'ouvre DEPUIS LA DROITE, comme un
            tiroir : il glisse le long du bord droit de l'écran, de la
            première à la dernière ligne, au lieu d'éclore en carte sous le
            bouton. C'est le geste habituel, et il change deux choses : le
            pouce n'a plus à rejoindre une carte flottante, et la page reste
            visible à gauche pendant que le panneau arrive.

            Le panneau est `fixed`, plein hauteur, et se décale de 88 px en
            haut pour ne jamais manger le header ; sa largeur se borne à
            `min(360px, 88vw)` pour qu'un bord de page reste touchable. Une
            toile cliquable le précède : qui veut sortir du menu n'a plus à
            viser la croix. Les deux portent `min-[1200px]:hidden`, seuil du
            menu de barre. */}
        {open && (
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setOpen(false)}
            className="nubi-tiroir-fond fixed inset-0 z-[60] min-[1200px]:hidden"
          />
        )}

        {open && (
          <div
            className="
              nubi-tiroir
              fixed inset-y-0 right-0 z-[62]
              flex w-[min(360px,88vw)] flex-col
              overflow-y-auto overscroll-contain
              border-l border-ivoire/10
              bg-chrome pt-[88px] pb-10
              shadow-[-30px_0_70px_-26px_rgb(10_10_11/0.42)]
              min-[1200px]:hidden
            "
          >

            <div className="relative p-3">

              {/* MENU LABEL */}

              <div className="px-4 pb-4 pt-3">

                <span className="text-[8px] uppercase tracking-[0.35em] text-metal">
                  Navigation
                </span>

              </div>

              {/* ACCUEIL */}

              <Link
                href="/"
                onClick={() => setOpen(false)}
                className={`
                  flex items-center gap-4
                  px-4 py-4
                  text-[11px]
                  uppercase
                  tracking-[0.15em]
                  transition-all duration-300
                  ${
                    pathname === "/"
                      ? "text-or"
                      : "text-ivoire/70 hover:bg-ivoire/[0.04] hover:text-ivoire"
                  }
                `}
              >
                <HomeIcon className="h-4 w-4" />

                Accueil
              </Link>

              {/* EXPERIENCE */}

              <div className="my-1 border-y border-ivoire/[0.07]">

                <button
                  type="button"
                  onClick={() => setMobileExpOpen(!mobileExpOpen)}
                  className="
                    flex w-full
                    items-center justify-between
                    px-4 py-4
                    text-[11px]
                    uppercase
                    tracking-[0.15em]
                    text-ivoire/70
                    transition-colors
                    hover:text-ivoire
                  "
                >
                  <span className="flex items-center gap-4">
                    L'Expérience
                  </span>

                  <ChevronDown
                    className={`
                      h-4 w-4
                      transition-transform duration-300
                      ${
                        mobileExpOpen
                          ? "rotate-180 text-or"
                          : ""
                      }
                    `}
                  />

                </button>

                {mobileExpOpen && (
                  <div className="bg-ivoire/[0.04] px-2 py-2">

                    {experienceLinks.map(
                      ({ name, href, icon: Icon }) => {

                        const active = pathname === href;

                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setOpen(false)}
                            className={`
                              flex items-center gap-3
                              px-3 py-3
                              text-[10px]
                              uppercase
                              tracking-[0.1em]
                              transition-all duration-300
                              ${
                                active
                                  ? "text-or"
                                  : "text-ivoire/70 hover:text-ivoire"
                              }
                            `}
                          >
                            <Icon className="h-4 w-4" />

                            {name}
                          </Link>
                        );
                      }
                    )}

                  </div>
                )}

              </div>

              {/* AUTRES LIENS */}

              {mainNavLinks.slice(1).map(
                ({ name, href, icon: Icon }) => {

                  const active = pathname === href;

                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setOpen(false)}
                      className={`
                        flex items-center gap-4
                        px-4 py-4
                        text-[11px]
                        uppercase
                        tracking-[0.15em]
                        transition-all duration-300
                        ${
                          active
                            ? "text-or"
                            : "text-ivoire/70 hover:bg-ivoire/[0.04] hover:text-ivoire"
                        }
                      `}
                    >
                      <Icon className="h-4 w-4" />

                      {name}
                    </Link>
                  );
                }
              )}

              {/* RESERVATION */}

              <Link
                href="/book"
                onClick={() => setOpen(false)}
                className="
                  nubi-bouton
                  mt-2
                  flex items-center justify-between
                  px-4 py-4
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.16em]
                "
              >
                <span className="flex items-center gap-3">

                  <CalendarPlus className="h-4 w-4" />

                  Réserver une table

                </span>

                <ArrowRight className="h-4 w-4" />

              </Link>

            </div>
          </div>
        )}
      </header>
    </>
  );
}

/* =========================================================
   FOOTER
========================================================= */

export function Footer() {
  const pathname = usePathname();
  /* Le pied prend la même portée que le bandeau : une page de nuit se ferme
     sur sa nuit, une page de jour sur sa pierre — et la bande de nuit de
     l'accueil la prête aux deux, demande du 2026-10-21. */
  const surLaBandeDeNuit = useChromeEmpunteLaNuit(pathname);
  const portee = surLaBandeDeNuit ? PORTEE_EMPRUNTEE : porteeChrome(pathname);

  return (
    <footer
      className={`
        ${portee}
        relative
        overflow-hidden
        px-6 pt-[25px] pb-8
        md:px-10
        transition-colors duration-500
      `}
    >

      {/* LOI DU 2026-10-21 (5e ordre, ABROGÉ LE MÊME JOUR) — LE PIED GARDE SA
          PROPRE GRILLE. J'avais étendu la loi de la surface à la garde : le
          pied empruntant la couleur de sa page, il en eût pris aussi le
          gutter, et l'accueil — large à `lg:px-20` (80 → 1 345) — l'eût fait
          rentrer de 40 px des deux côtés, pour ne plus décrocher de la bande
          « ENTER NUBI. ». Arbitrage rendu sur la mesure : « blanc, mais sa
          garde d'avant ». La surface du pied se prête, sa grille ne se prête
          pas — elle reste `md:px-10` (40 → 1 385) sur les onze routes.
          Le décroché de 40 px à la couture est donc voulu et assumé : le pied
          est un meuble de la maison, pas une bande de la page.

          6ᵉ ORDRE, LE LENDEMAIN (2026-10-22) — « une légère marge de 5 px de
          plus pour le footer, finalement ». L'appel se prend au sommet du pied,
          jamais en marge extérieure : une `mt` de 5 px découvrirait le fond du
          `body` et tracerait un filet noir sous les pages de nuit. Le padding
          du haut passe de 20 à 25 px, sur les onze routes.

          7ᵉ ORDRE, LE MÊME JOUR — « met un peu d'espace en bas du footer ». La
          ligne de pied (sceau, ©, Contact, Réserver) collait à 20 px du bord
          bas. Le bas respire à son tour, par le même levier et au même endroit
          : `pb` 20 → 32 px (+12), une classe sur le `<footer>`, les onze routes,
          aucune écriture ni aucun filet touchés. Le haut reste à 25 px — le
          pied se pose sur la page, il ne la ferme pas d'un trait symétrique. */}

      {/* Le pied n'a plus de halo d'atmosphère (loi du 2026-10-20) : une nappe
          violette floutée ne se peint pas sur la pierre blanche, et la nuit
          du club a déjà la sienne dans son hero. La séparation d'avec la
          dernière bande se lit au filet du haut, pas à une teinte.

          LOI DU 2026-10-20 bis — le pied est DIMINUÉ, pas redessiné : la
          colonne « L'expérience » est retirée (ses six portes sont déjà dans
          le bandeau) et la marque garde `max-w-[1500px]`.

          LOI DU 2026-10-21 (2e ordre) — « les espacements du footer, tu vas
          les réduire de ouf, je veux un footer compact ». Mesure d'avant :
          905 px de haut à 1440 et 1 729 px à 390. Ce qui est rogné, et lui
          seul — aucune couleur, aucune écriture, aucune matière, aucun lien
          retirés :
          · 48 → 20 px de padding de pied, 40 → 24 autour de la grille ;
          · 40 → 24 entre les colonnes et sous la grille, 20 → 12 sous la
            marque et sous un titre de colonne ;
          · 12 → 6 entre deux lignes d'heure, et les heures passent de deux
            lignes à UNE : « Mardi — Jeudi 18:00 – 01:00 » tenait 8 rangs, il
            en tient 4, pour le même texte ;
          · 80 → 40 autour de l'appel, 48/72 → 30/36 pour son titre ;
          · 16 → 12 sous la ligne de pied, 28 → 16 entre ses deux groupes. */}

      <div className="relative mx-auto max-w-[1500px]">

        {/* =====================================================
            TOP
        ===================================================== */}

        <div
          className="
            grid gap-6
            border-b
            border-ivoire/[0.08]
            pb-6
            text-center
            sm:grid-cols-2 sm:text-left
            lg:grid-cols-[1.4fr_1fr_1fr]
          "
        >

          {/* ===================================================
              BRAND
          =================================================== */}

          <div className="sm:col-span-2 lg:col-span-1 lg:pr-12">

            <Link
              href="/"
              className="
                inline-block
                transition-opacity
                hover:opacity-70
              "
            >
              <Image
                src="/logo.png"
                alt="NUBI"
                width={65}
                height={65}
                className="
                  h-9 w-auto object-contain
                  [filter:var(--nubi-marque,none)]
                "
              />
            </Link>

            <p
              className="
                mt-3
                max-w-md
                text-sm
                leading-6
                text-ivoire/70
              "
            >
              <span className="font-revolve">NUBI</span> est un lieu où la gastronomie,
              la convivialité et la nuit se rencontrent
              à Togbin, sur la Route des Pêches.
            </p>

            <div
              className="
                mt-3
                flex items-center gap-3
                text-[10px]
                font-medium
                uppercase
                tracking-[0.16em]
                text-ivoire/70
              "
            >
              <MapPin className="h-4 w-4 text-metal" />

              Togbin · Route des Pêches

            </div>

          </div>

          {/* ===================================================
              INFORMATIONS

              Les écritures de repos du pied se disent en ivoire à 70 %, et
              non en encre : le pied porte la surface de la page (loi du
              2026-10-20), donc la même classe doit tenir les deux faces.
              Rendu mesuré — encre à 70 % sur la pierre : 8,6 ; blanc à 70 %
              sur la nuit : 11,3.
          =================================================== */}

          <div>

            <h2
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.3em]
                text-metal
              "
            >
              Informations
            </h2>

            <div
              className="
                mt-3
                flex flex-col gap-1.5
                text-[11px]
                leading-5
                tracking-[0.05em]
                text-ivoire/70
              "
            >

              {/* Le jour et son heure tiennent une ligne, pas deux : c'est la
                  moitié de la colonne, et rien ne se perd. */}
              {HOURS.map((slot) => (
                <span key={slot.days} className="flex flex-wrap justify-center gap-x-2 sm:justify-start">
                  <span>{slot.days}</span>
                  <span className="text-ivoire/40">·</span>
                  <span className="tabular-nums">{slot.time}</span>
                </span>
              ))}

            </div>
          </div>

          {/* ===================================================
              CONTACT
          =================================================== */}

          <div>

            <h2
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.3em]
                text-metal
              "
            >
              Nous trouver
            </h2>

            <div
              className="
                mt-3
                flex flex-col gap-1.5
                text-[11px]
                leading-5
                tracking-[0.05em]
                text-ivoire/70
              "
            >

              <a
                href="tel:+2290167210332"
                className="transition-colors hover:text-ivoire"
              >
                +229 01 67 21 03 32
              </a>

              <Link
                href="/contact"
                className="transition-colors hover:text-ivoire"
              >
                Nous contacter
              </Link>

              <a
                href="https://maps.app.goo.gl/nJ54KJcjX5c4ETrYA"
                target="_blank"
                rel="noopener noreferrer"
                className="
                  flex items-start justify-center gap-2
                  transition-colors
                  hover:text-ivoire
                  sm:justify-start
                "
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-metal" />

                <span>
                  Route des Pêches
                  <br />
                  Togbin, Cotonou
                </span>
              </a>

              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram NUBI"
                className="
                  mt-1
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  transition-colors
                  hover:text-ivoire
                  sm:justify-start
                "
              >
                <Instagram className="h-4 w-4 text-metal" />

                Instagram
              </a>

            </div>
          </div>

        </div>

        {/* =====================================================
            RESERVATION CTA
        ===================================================== */}

        <div
          className="
            flex flex-col items-center gap-4 text-center
            border-b
            border-ivoire/[0.08]
            py-5
            md:flex-row
            md:items-center
            md:justify-between
          "
        >

          <div>

            <p
              className="
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.3em]
                text-metal
              "
            >
              Votre prochaine expérience
            </p>

            <h2
              className="
                mt-2
                max-w-2xl
                font-revolve
                text-3xl
                leading-[0.9]
                tracking-[-0.02em]
                text-ivoire
                md:text-4xl
              "
            >
              Une table.
              <br />

              <span className="text-ivoire/60">
                Une soirée.
              </span>

              <br />

              Un souvenir.
            </h2>

          </div>

          <Link
            href="/book"
            className="
              nubi-bouton
              group
              inline-flex
              w-fit
              items-center
              gap-4
              px-6 py-3.5
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.2em]
            "
          >
            Réserver une table

            <ArrowRight
              className="
                h-4 w-4
                transition-transform duration-300
                group-hover:translate-x-1
              "
            />
          </Link>

        </div>

        {/* =====================================================
            BOTTOM — la ligne de pied est à `ivoire/70`, le rôle des
            écritures de repos du chrome. À 30 % elle retombait à 2,16:1 pour
            des lettres de 9 px, loin sous le plancher de la maison (4,5) ; à
            60 % elle tenait sur la nuit (6,43) mais pas sur la terrasse, où
            l'ivoire de la portée est la nuit de mer #0d2530 — 4,31 sur la
            pierre. À 70 % elle rend 8,6 sur le jour ordinaire, 5,96 sur le
            dehors, et reste haute sur les nuits.
        ===================================================== */}

        <div
          className="
            flex flex-col items-center gap-3 text-center
            pt-4
            text-[9px]
            uppercase
            tracking-[0.15em]
            text-ivoire/70
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >

          <div className="flex items-center gap-3.5">
            {/* Le sceau ferme le pied à la taille d'un favicon. À 18 px,
                l'anneau ne se tracerait plus (0,4 px) : le « N » se pose
                seul, ce que la charte autorise explicitement. Il hérite de
                la couleur de la ligne — il ne se teint pas lui-même. */}
            <Monogramme anneau={false} className="h-[18px] w-[18px] shrink-0" />

            <span>
              © 2026 <span className="font-revolve">NUBI</span> Bar & Restaurant. Tous droits réservés.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">

            <Link
              href="/contact"
              className="transition-colors hover:text-ivoire"
            >
              Contact
            </Link>

            <Link
              href="/book"
              className="
                flex items-center gap-2
                text-or
                transition-colors
                hover:text-ivoire
              "
            >
              Réserver

              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

          </div>

        </div>

      </div>
    </footer>
  );
}
