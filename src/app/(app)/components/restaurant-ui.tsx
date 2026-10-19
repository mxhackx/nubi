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

const mainNavLinks: NavLink[] = [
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
  {
    /* La galerie n'est pas un quatrième univers : c'est le regard que l'on
       porte sur les trois. Elle se place après l'agenda, avant la
       privatisation, parce qu'elle montre le lieu avant d'en parler. */
    name: "Galerie",
    href: "/galerie",
    icon: Camera,
  },
  {
    name: "Privatisation",
    href: "/privatisation",
    icon: Sparkles,
  },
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
   HEADER
========================================================= */

export function Header() {
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileExpOpen, setMobileExpOpen] = useState(false);

  const pathname = usePathname();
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

  const isExperienceActive = experienceLinks.some(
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

      <header
        className="
          fixed inset-x-0 top-0 z-50
          h-[88px]
          border-b border-ivoire/[0.07]
          bg-noir/90
          text-ivoire
          backdrop-blur-xl
        "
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

            <Image
              src="/logo.png"
              alt="NUBI"
              width={70}
              height={70}
              priority
              className="
                hidden h-14 w-14
                object-contain
                brightness-0 invert
                transition-all duration-500
                group-hover:opacity-70
                sm:block
              "
            />
          </Link>

          {/* =====================================================
              DESKTOP
          ===================================================== */}

          <div className="ml-auto hidden items-center gap-10 min-[1200px]:flex">

            <nav className="flex items-center gap-8">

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
                      : "text-ivoire-eteint/65 hover:text-ivoire"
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
                        : "text-ivoire-eteint/65 hover:text-ivoire"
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
                      bg-noir-profond/98
                      p-2
                      shadow-[0_25px_80px_rgba(0,0,0,0.35)]
                      backdrop-blur-2xl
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
                                  ? "bg-vert text-ivoire"
                                  : "text-ivoire-eteint/65 hover:bg-ivoire/[0.04] hover:text-ivoire"
                              }
                            `}
                          >

                            <Icon
                              className={`
                                h-4 w-4
                                ${
                                  active
                                    ? "text-or"
                                    : "text-ivoire-eteint/45 group-hover/item:text-or"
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

                  </div>
                )}
              </div>

              {/* =================================================
                  AUTRES LIENS
              ================================================= */}

              {mainNavLinks.slice(1).map(({ name, href }) => {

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
                          : "text-ivoire-eteint/65 hover:text-ivoire"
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
            ===================================================== */}

            <div className="ml-1 flex items-center gap-5">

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

        {/* Le panneau s'ouvre du cote droit : il est ancre sous le bouton
            qui l'appelle, et non plus etale d'un bord a l'autre de l'ecran.
            Son bord droit se range sur celui du bouton, donc sur le
            `px` du header a chaque portee (`right-5 md:right-8
            lg:right-10`) ; a 777 px, le panneau part a 390 et la page
            reste visible et cliquable a gauche. A 390 px il fait toujours
            340 px de large, avec 30 px de page a sa gauche. */}
        {open && (
          <div
            className="
              absolute
              right-5
              md:right-8
              lg:right-10
              left-auto
              top-[calc(100%+0.5rem)]
              w-[min(340px,calc(100vw-2.5rem))]
              overflow-hidden
              border
              border-ivoire/10
              bg-noir/98
              text-ivoire
              shadow-[0_30px_100px_rgba(0,0,0,0.45)]
              backdrop-blur-2xl
              min-[1200px]:hidden
            "
          >

            {/* ATMOSPHERE */}

            <div
              className="
                pointer-events-none
                absolute
                right-[-150px]
                top-[-100px]
                h-[400px]
                w-[400px]
                rounded-full
                bg-vert/40
                blur-[130px]
              "
            />

            <div
              className="
                pointer-events-none
                absolute
                left-[-180px]
                bottom-[-150px]
                h-[350px]
                w-[350px]
                rounded-full
                bg-halo/[0.06]
                blur-[120px]
              "
            />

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
                      ? "bg-vert text-ivoire"
                      : "text-ivoire-eteint/65 hover:bg-ivoire/[0.04] hover:text-ivoire"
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
                    text-ivoire-eteint/65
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
                  <div className="bg-vert-profond px-2 py-2">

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
                                  : "text-ivoire-eteint/55 hover:text-ivoire"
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
                            ? "bg-vert text-ivoire"
                            : "text-ivoire-eteint/65 hover:bg-ivoire/[0.04] hover:text-ivoire"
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
  return (
    <footer
      className="
        relative
        overflow-hidden
        bg-noir
        px-6 py-20
        text-ivoire
        md:px-10
      "
    >

      {/* =====================================================
          ATMOSPHERE
      ===================================================== */}

      <div
        className="
          pointer-events-none
          absolute
          -right-40
          top-[-100px]
          h-[550px]
          w-[550px]
          rounded-full
          bg-vert/35
          blur-[160px]
        "
      />

      <div
        className="
          pointer-events-none
          absolute
          -left-40
          bottom-[-150px]
          h-[450px]
          w-[450px]
          rounded-full
          bg-halo/[0.06]
          blur-[140px]
        "
      />

      <div className="relative mx-auto max-w-[1500px]">

        {/* =====================================================
            TOP
        ===================================================== */}

        <div
          className="
            grid gap-14
            border-b
            border-ivoire/[0.08]
            pb-16
            sm:grid-cols-2
            lg:grid-cols-[1.5fr_1fr_1fr_1fr]
          "
        >

          {/* ===================================================
              BRAND
          =================================================== */}

          <div className="lg:pr-16">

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
                  object-contain
                  brightness-0 invert
                "
              />
            </Link>

            <p
              className="
                mt-7
                max-w-md
                text-sm
                leading-7
                text-ivoire-eteint/60
              "
            >
              <span className="font-revolve">NUBI</span> est un lieu où la gastronomie,
              la convivialité et la nuit se rencontrent
              à Togbin, sur la Route des Pêches.
            </p>

            <div
              className="
                mt-7
                flex items-center gap-3
                text-[10px]
                font-medium
                uppercase
                tracking-[0.16em]
                text-ivoire-eteint
              "
            >
              <MapPin className="h-4 w-4 text-metal" />

              Togbin · Route des Pêches

            </div>

          </div>

          {/* ===================================================
              EXPERIENCE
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
              L'expérience
            </h2>

            {/* Les trois colonnes de liens du pied sont à `/65` : la valeur
                de repos `/55` se lisait à 4,33:1 sur la nuit propre à la
                terrasse (#0d2530), le pied prenant l'encre du lieu qu'il
                encadre. À 65 % elle y tient 5,49:1 et reste à 5,9:1 sur le
                noir ordinaire. */}
            <div
              className="
                mt-6
                flex flex-col
                items-start
                gap-4
                text-[11px]
                uppercase
                tracking-[0.12em]
                text-ivoire-eteint/65
              "
            >

              <Link
                href="/terrasse"
                className="transition-colors hover:text-ivoire"
              >
                Les terrasses
              </Link>

              <Link
                href="/restaurant"
                className="transition-colors hover:text-ivoire"
              >
                Restaurant gastronomique
              </Link>

              <Link
                href="/club"
                className="transition-colors hover:text-ivoire"
              >
                La boîte de nuit
              </Link>

              <Link
                href="/carte"
                className="transition-colors hover:text-ivoire"
              >
                La carte
              </Link>

              <Link
                href="/galerie"
                className="transition-colors hover:text-ivoire"
              >
                La galerie
              </Link>

              <Link
                href="/blog"
                className="transition-colors hover:text-ivoire"
              >
                À la une
              </Link>

            </div>
          </div>

          {/* ===================================================
              INFORMATIONS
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
                mt-6
                flex flex-col gap-4
                text-[11px]
                leading-6
                tracking-[0.05em]
                text-ivoire-eteint/65
              "
            >

              {HOURS.map((slot) => (
                <span key={slot.days}>
                  {slot.days}
                  <br />
                  {slot.time}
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
                mt-6
                flex flex-col gap-4
                text-[11px]
                tracking-[0.05em]
                text-ivoire-eteint/65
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
                  flex items-start gap-2
                  transition-colors
                  hover:text-ivoire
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
                  mt-2
                  inline-flex
                  items-center
                  gap-2
                  transition-colors
                  hover:text-ivoire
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
            flex flex-col gap-8
            border-b
            border-ivoire/[0.08]
            py-16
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
                mt-4
                max-w-2xl
                font-revolve
                text-5xl
                leading-[0.9]
                tracking-[-0.02em]
                text-ivoire
                md:text-7xl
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
              gap-5
              px-7 py-5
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
            BOTTOM — la ligne de pied est à `ivoire/60` et non plus à
            l'ivoire éteint à 30 % : mesurée sur l'encre du pied, l'ancienne
            valeur retombait à 2,16:1 pour des lettres de 9 px, loin sous le
            plancher de la maison (4,5). À 60 % de l'ivoire elle y tient
            6,43:1.
        ===================================================== */}

        <div
          className="
            flex flex-col gap-5
            pt-8
            text-[9px]
            uppercase
            tracking-[0.15em]
            text-ivoire/60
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

          <div className="flex items-center gap-7">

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
                hover:text-lumiere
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
