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
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";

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

const defaultAvatar =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=85";

/* =========================================================
   NUBI — DIRECTION ARTISTIQUE
========================================================= */

const charcoal = "#1C1B1A";
const charcoalDeep = "#141312";
const ivory = "#F5F3EE";
const ivoryMuted = "#C8C3B9";
const botanical = "#18382D";
const botanicalDeep = "#10271F";
const gold = "#D4A44B";
const yellow = "#F1C75B";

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
          border-b border-[#F5F3EE]/[0.07]
          bg-[#1C1B1A]/90
          text-[#F5F3EE]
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
                      ? "text-[#F5F3EE]"
                      : "text-[#C8C3B9]/65 hover:text-[#F5F3EE]"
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
                    bg-[#D4A44B]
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
                        ? "text-[#F5F3EE]"
                        : "text-[#C8C3B9]/65 hover:text-[#F5F3EE]"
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
                      bg-[#D4A44B]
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
                      border-[#F5F3EE]/10
                      bg-[#141312]/98
                      p-2
                      shadow-[0_25px_80px_rgba(0,0,0,0.35)]
                      backdrop-blur-2xl
                    "
                  >

                    {/* SMALL LABEL */}

                    <div className="px-4 pb-3 pt-3">

                      <span className="text-[8px] uppercase tracking-[0.3em] text-[#D4A44B]">
                        Les univers NUBI
                      </span>

                    </div>

                    <div className="h-px bg-[#F5F3EE]/[0.07]" />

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
                                  ? "bg-[#18382D] text-[#F5F3EE]"
                                  : "text-[#C8C3B9]/65 hover:bg-[#F5F3EE]/[0.04] hover:text-[#F5F3EE]"
                              }
                            `}
                          >

                            <Icon
                              className={`
                                h-4 w-4
                                ${
                                  active
                                    ? "text-[#D4A44B]"
                                    : "text-[#C8C3B9]/45 group-hover/item:text-[#D4A44B]"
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
                          ? "text-[#F5F3EE]"
                          : "text-[#C8C3B9]/65 hover:text-[#F5F3EE]"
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
                        bg-[#D4A44B]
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
                  border-l border-[#F5F3EE]/10
                  pl-5
                  transition-all duration-300
                  ${
                    pathname === "/account"
                      ? "text-[#F5F3EE]"
                      : "text-[#C8C3B9]/60"
                  }
                `}
              >

                <span
                  role="img"
                  aria-label="Avatar du compte"
                  className="
                    h-8 w-8
                    overflow-hidden
                    rounded-full
                    border border-[#F5F3EE]/15
                    bg-[#F5F3EE]/5
                    bg-cover
                    bg-center
                    transition-all duration-300
                    group-hover:border-[#D4A44B]/60
                  "
                  style={{
                    backgroundImage: `url("${defaultAvatar}")`,
                  }}
                />

                <span className="text-[9px] font-semibold uppercase tracking-[0.16em] transition-colors group-hover:text-[#F5F3EE]">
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
                  border-[#D4A44B]
                  bg-[#D4A44B]
                  px-5 py-3
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                  text-[#1C1B1A]
                  transition-all duration-300
                  hover:border-[#F1C75B]
                  hover:bg-[#F1C75B]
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
                border-[#F5F3EE]/15
                bg-[#F5F3EE]/5
                ${
                  pathname === "/account"
                    ? "ring-1 ring-[#D4A44B]"
                    : ""
                }
              `}
            >
              <span
                role="img"
                aria-label="Avatar du compte"
                className="h-full w-full bg-cover bg-center"
                style={{
                  backgroundImage: `url("${defaultAvatar}")`,
                }}
              />
            </Link>

            {/* RESERVER */}

            <Link
              href="/book"
              className="
                border
                border-[#D4A44B]
                bg-[#D4A44B]
                px-4 py-2.5
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.14em]
                text-[#1C1B1A]
                transition-colors duration-300
                hover:bg-[#F1C75B]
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
                border-[#F5F3EE]/15
                bg-[#F5F3EE]/5
                p-2.5
                text-[#F5F3EE]
                transition-all duration-300
                hover:border-[#D4A44B]/60
                hover:bg-[#18382D]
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
              border-[#F5F3EE]/10
              bg-[#1C1B1A]/98
              text-[#F5F3EE]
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
                bg-[#18382D]/40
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
                bg-[#D4A44B]/[0.06]
                blur-[120px]
              "
            />

            <div className="relative p-3">

              {/* MENU LABEL */}

              <div className="px-4 pb-4 pt-3">

                <span className="text-[8px] uppercase tracking-[0.35em] text-[#D4A44B]">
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
                      ? "bg-[#18382D] text-[#F5F3EE]"
                      : "text-[#C8C3B9]/65 hover:bg-[#F5F3EE]/[0.04] hover:text-[#F5F3EE]"
                  }
                `}
              >
                <HomeIcon className="h-4 w-4" />

                Accueil
              </Link>

              {/* EXPERIENCE */}

              <div className="my-1 border-y border-[#F5F3EE]/[0.07]">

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
                    text-[#C8C3B9]/65
                    transition-colors
                    hover:text-[#F5F3EE]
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
                          ? "rotate-180 text-[#D4A44B]"
                          : ""
                      }
                    `}
                  />

                </button>

                {mobileExpOpen && (
                  <div className="bg-[#10271F] px-2 py-2">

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
                                  ? "text-[#D4A44B]"
                                  : "text-[#C8C3B9]/55 hover:text-[#F5F3EE]"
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
                            ? "bg-[#18382D] text-[#F5F3EE]"
                            : "text-[#C8C3B9]/65 hover:bg-[#F5F3EE]/[0.04] hover:text-[#F5F3EE]"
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
                      ? "bg-[#18382D] text-[#F5F3EE]"
                      : "text-[#C8C3B9]/65 hover:bg-[#F5F3EE]/[0.04] hover:text-[#F5F3EE]"
                  }
                `}
              >

                <span
                  className="
                    h-4 w-4
                    shrink-0
                    rounded-full
                    bg-cover
                    bg-center
                  "
                  style={{
                    backgroundImage: `url("${defaultAvatar}")`,
                  }}
                />

                Compte

              </Link>

              {/* RESERVATION */}

              <Link
                href="/book"
                onClick={() => setOpen(false)}
                className="
                  mt-2
                  flex items-center justify-between
                  bg-[#D4A44B]
                  px-4 py-4
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.16em]
                  text-[#1C1B1A]
                  transition-colors
                  hover:bg-[#F1C75B]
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
        border-t
        border-[#F5F3EE]/[0.08]
        bg-[#1C1B1A]
        px-6 py-20
        text-[#F5F3EE]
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
          bg-[#18382D]/35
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
          bg-[#D4A44B]/[0.06]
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
            border-[#F5F3EE]/[0.08]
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
                text-[#C8C3B9]/60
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
                text-[#C8C3B9]
              "
            >
              <MapPin className="h-4 w-4 text-[#D4A44B]" />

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
                text-[#D4A44B]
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
                text-[#C8C3B9]/55
              "
            >

              <Link
                href="/restaurant"
                className="transition-colors hover:text-[#F5F3EE]"
              >
                Restaurant
              </Link>

              <Link
                href="/terrasse"
                className="transition-colors hover:text-[#F5F3EE]"
              >
                Terrasse
              </Link>

              <Link
                href="/club"
                className="transition-colors hover:text-[#F5F3EE]"
              >
                Club
              </Link>

              <Link
                href="/menu"
                className="transition-colors hover:text-[#F5F3EE]"
              >
                La carte
              </Link>

              <Link
                href="/blog"
                className="transition-colors hover:text-[#F5F3EE]"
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
                text-[#D4A44B]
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
                text-[#C8C3B9]/55
              "
            >

              <span>
                Mardi — Jeudi
                <br />
                18:00 — 01:00
              </span>

              <span>
                Vendredi — Samedi
                <br />
                18:00 — 03:00
              </span>

              <span>
                Dimanche
                <br />
                18:00 — 01:00
              </span>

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
                text-[#D4A44B]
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
                text-[#C8C3B9]/55
              "
            >

              <a
                href="tel:+2290167210332"
                className="transition-colors hover:text-[#F5F3EE]"
              >
                +229 01 67 21 03 32
              </a>

              <Link
                href="/contact"
                className="transition-colors hover:text-[#F5F3EE]"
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
                  hover:text-[#F5F3EE]
                "
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4A44B]" />

                <span>
                  Route des Pêches
                  <br />
                  Togbin, Cotonou
                </span>
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram NUBI"
                className="
                  mt-2
                  inline-flex
                  items-center
                  gap-2
                  transition-colors
                  hover:text-[#F5F3EE]
                "
              >
                <Instagram className="h-4 w-4 text-[#D4A44B]" />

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
            border-[#F5F3EE]/[0.08]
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
                text-[#D4A44B]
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
                text-[#F5F3EE]
                md:text-7xl
              "
            >
              Une table.
              <br />

              <span className="text-[#F5F3EE]/25">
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
              border-[#D4A44B]
              bg-[#D4A44B]
              px-7 py-5
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.2em]
              text-[#1C1B1A]
              transition-all duration-300
              hover:border-[#F1C75B]
              hover:bg-[#F1C75B]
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
            text-[#C8C3B9]/30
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
              className="transition-colors hover:text-[#F5F3EE]"
            >
              Contact
            </Link>

            <Link
              href="/book"
              className="
                flex items-center gap-2
                text-[#D4A44B]
                transition-colors
                hover:text-[#F1C75B]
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
