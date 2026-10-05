"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarPlus,
  HomeIcon,
  Mail,
  Menu,
  Utensils,
  X,
  BookOpen,
  Music2,
  Sun,
  MapPin,
  InspectIcon as Instagram,
  ChevronDown,
  Wine,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { CONTACT, HOURS } from "@/lib/nubi/brand";

interface NavLink {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const experienceLinks: NavLink[] = [
  {
    name: "Restaurant Gastronomique",
    href: "/restaurant",
    icon: Utensils,
  },
  {
    name: "Terrasse",
    href: "/terrasse",
    icon: Sun,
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
const gold = "#B98CE8";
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
            <Image
              src="/logo.png"
              alt="NUBI"
              width={70}
              height={70}
              priority
              className="
                h-14 w-14
                object-contain
                brightness-0 invert
                transition-all duration-500
                group-hover:opacity-70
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

                      <span className="text-[8px] uppercase tracking-[0.3em] text-or">
                        Les univers NUBI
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

              {/* COMPTE */}

              <Link
                href="/account"
                aria-label="Mon compte"
                className={`
                  group
                  flex items-center gap-3
                  border-l border-ivoire/10
                  pl-5
                  transition-all duration-300
                  ${
                    pathname === "/account"
                      ? "text-ivoire"
                      : "text-ivoire-eteint/60"
                  }
                `}
              >

                <span
                  aria-hidden="true"
                  className="
                    flex h-8 w-8
                    items-center
                    justify-center
                    rounded-full
                    border border-ivoire/15
                    bg-ivoire/5
                    font-revolve
                    text-[13px]
                    text-ivoire
                    transition-all duration-300
                    group-hover:border-or/60
                    group-hover:text-or
                  "
                >
                  N
                </span>

                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] transition-colors group-hover:text-ivoire">
                  Compte
                </span>

              </Link>

              {/* RESERVER */}

              <Link
                href="/book"
                className="
                  group
                  inline-flex
                  items-center gap-4
                  border
                  border-or
                  bg-or
                  px-5 py-3
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                  text-noir
                  transition-all duration-300
                  hover:border-lumiere
                  hover:bg-lumiere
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

            {/* COMPTE */}

            <Link
              href="/account"
              aria-label="Mon compte"
              className={`
                flex h-9 w-9
                items-center justify-center
                overflow-hidden
                rounded-full
                border
                border-ivoire/15
                bg-ivoire/5
                ${
                  pathname === "/account"
                    ? "ring-1 ring-or"
                    : ""
                }
              `}
            >
              <span
                aria-hidden="true"
                className="flex h-full w-full items-center justify-center font-revolve text-[11px] text-ivoire"
              >
                N
              </span>
            </Link>

            {/* RESERVER */}

            <Link
              href="/book"
              className="
                border
                border-or
                bg-or
                px-4 py-2.5
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.14em]
                text-noir
                transition-colors duration-300
                hover:bg-lumiere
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
                border
                border-ivoire/15
                bg-ivoire/5
                p-2.5
                text-ivoire
                transition-all duration-300
                hover:border-or/60
                hover:bg-vert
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

        {open && (
          <div
            className="
              absolute
              left-3 right-3
              top-[calc(100%+0.5rem)]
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
                bg-or/[0.06]
                blur-[120px]
              "
            />

            <div className="relative p-3">

              {/* MENU LABEL */}

              <div className="px-4 pb-4 pt-3">

                <span className="text-[8px] uppercase tracking-[0.35em] text-or">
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

              {/* ACCOUNT */}

              <Link
                href="/account"
                onClick={() => setOpen(false)}
                className={`
                  flex items-center gap-4
                  px-4 py-4
                  text-[11px]
                  uppercase
                  tracking-[0.15em]
                  transition-all duration-300
                  ${
                    pathname === "/account"
                      ? "bg-vert text-ivoire"
                      : "text-ivoire-eteint/65 hover:bg-ivoire/[0.04] hover:text-ivoire"
                  }
                `}
              >

                <span
                  aria-hidden="true"
                  className="
                    flex h-4 w-4
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    border border-ivoire/20
                    font-revolve
                    text-[8px]
                  "
                >
                  N
                </span>

                Compte

              </Link>

              {/* RESERVATION */}

              <Link
                href="/book"
                onClick={() => setOpen(false)}
                className="
                  mt-2
                  flex items-center justify-between
                  bg-or
                  px-4 py-4
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.16em]
                  text-noir
                  transition-colors
                  hover:bg-lumiere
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
          bg-or/[0.06]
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
              NUBI est un lieu où la gastronomie,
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
              <MapPin className="h-4 w-4 text-or" />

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
                text-or
              "
            >
              L'expérience
            </h2>

            <div
              className="
                mt-6
                flex flex-col
                items-start
                gap-4
                text-[11px]
                uppercase
                tracking-[0.12em]
                text-ivoire-eteint/55
              "
            >

              <Link
                href="/restaurant"
                className="transition-colors hover:text-ivoire"
              >
                Restaurant
              </Link>

              <Link
                href="/terrasse"
                className="transition-colors hover:text-ivoire"
              >
                Terrasse
              </Link>

              <Link
                href="/club"
                className="transition-colors hover:text-ivoire"
              >
                Club
              </Link>

              <Link
                href="/carte"
                className="transition-colors hover:text-ivoire"
              >
                La carte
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
                text-or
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
                text-ivoire-eteint/55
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
                text-or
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
                text-ivoire-eteint/55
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
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-or" />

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
                <Instagram className="h-4 w-4 text-or" />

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
                text-or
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

              <span className="text-ivoire/25">
                Une soirée.
              </span>

              <br />

              Un souvenir.
            </h2>

          </div>

          <Link
            href="/book"
            className="
              group
              inline-flex
              w-fit
              items-center
              gap-5
              border
              border-or
              bg-or
              px-7 py-5
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.2em]
              text-noir
              transition-all duration-300
              hover:border-lumiere
              hover:bg-lumiere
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
            BOTTOM
        ===================================================== */}

        <div
          className="
            flex flex-col gap-5
            pt-8
            text-[9px]
            uppercase
            tracking-[0.15em]
            text-ivoire-eteint/30
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >

          <span>
            © 2026 NUBI Bar & Restaurant. Tous droits réservés.
          </span>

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
