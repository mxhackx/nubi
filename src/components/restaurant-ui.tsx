"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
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
  Phone,
  Wine,
  Sparkles,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import { CONTACT } from "@/lib/nubi/brand";
import { LOCALES, localePath, stripLocale} from "@/lib/nubi/i18n/config";
import { NubiLink } from "@/lib/nubi/i18n/nubi-link";
import { useI18n } from "@/lib/nubi/i18n/use-i18n";

interface NavLink {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

/* Le liseré d'onglet : absent au repos, il se tend au survol et se contracte
   en une barre courte et centrée quand la page est ouverte — l'arête allumée,
   pas un soulignement. */
const navTick = (active: boolean) =>
  `absolute bottom-1 left-1/2 -translate-x-1/2 bg-violet-clair transition-all duration-300 ${
    active ? "h-[2px] w-6 rounded-full" : "h-px w-0 group-hover:w-full"
  }`;

/* =========================================================
   NUBI — DIRECTION ARTISTIQUE

   Les couleurs de la maison ne sont plus recopiées ici : elles viennent
   des tokens (`--nubi-*`) pour que le chrome, la home et les univers
   évoluent ensemble.
========================================================= */

/* =========================================================
   HEADER
========================================================= */

export function Header() {
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const pathname = usePathname();
  const { t, path } = useI18n();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const experienceLinks: NavLink[] = [
    { name: t.nav.restaurant, href: "/restaurant", icon: Utensils },
    { name: t.nav.terrasse, href: "/terrasse", icon: Sun },
    { name: t.nav.club, href: "/club", icon: Music2 },
  ];

  const mainNavLinks: NavLink[] = [
    { name: t.nav.home, href: "/", icon: HomeIcon },
    { name: t.nav.carte, href: "/carte", icon: Wine },
    { name: t.nav.news, href: "/blog", icon: BookOpen },
    { name: t.nav.privatisation, href: "/privatisation", icon: Sparkles },
    { name: t.nav.contact, href: "/contact", icon: Mail },
    { name: t.nav.about, href: "/about", icon: MapPin },
  ];

  /* Le sommaire mobile est un index de revue : les trois univers restent
     dépliés, un accordéon aurait l'aspect d'une application. */
  const mobileIndex: { label: string; href: string; children?: NavLink[] }[] = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.experienceIndex, href: "", children: experienceLinks },
    { label: t.nav.carte, href: "/carte" },
    { label: t.nav.news, href: "/blog" },
    { label: t.nav.privatisation, href: "/privatisation" },
    { label: t.nav.contact, href: "/contact" },
    { label: t.nav.about, href: "/about" },
  ];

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

  /* Le sommaire occupe tout l'écran : la page ne doit plus défiler dessous. */
  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isExperienceActive = experienceLinks.some(
    (link) => path(link.href) === pathname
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
          bg-encre/92
          text-blanc
          backdrop-blur-xl
        "
      >
        {/* Le liseré : la même ligne de LED blanc chaud que sur la façade,
            posée au bord de l'écran. */}
        <div
          aria-hidden="true"
          className="nubi-contour absolute inset-x-0 bottom-0"
        />
        <div className="mx-auto flex h-full max-w-[1500px] items-center px-6 md:px-10 lg:px-16">

          {/* =====================================================
              LOGO
          ===================================================== */}

          <NubiLink
            href="/"
            aria-label={t.nav.logoAria}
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
          </NubiLink>

          {/* =====================================================
              DESKTOP
          ===================================================== */}

          <div className="ml-auto hidden items-center gap-10 min-[1200px]:flex">

            <nav className="flex items-center gap-8">

              {/* ACCUEIL */}

              <NubiLink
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
                    pathname === path("/")
                      ? "text-ivoire"
                      : "text-mauve-clair/75 hover:text-ivoire"
                  }
                `}
              >
                {t.nav.home}

                <span className={navTick(pathname === path("/"))} />
              </NubiLink>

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
                        : "text-mauve-clair/75 hover:text-ivoire"
                    }
                  `}
                >
                  {t.nav.experience}

                  <ChevronDown
                    className={`
                      h-3 w-3
                      transition-transform duration-300
                      ${dropdownOpen ? "rotate-180" : ""}
                    `}
                  />

                  <span className={navTick(isExperienceActive)} />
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
                      border-mauve/25
                      bg-noir-profond/98
                      rounded-carte
                      p-2
                      shadow-[0_25px_80px_rgba(0,0,0,0.35)]
                      backdrop-blur-2xl
                    "
                  >

                    {/* SMALL LABEL */}

                    <div className="px-4 pb-3 pt-3">

                      <span className="text-[8px] uppercase tracking-[0.3em] text-violet-clair">
                        {t.nav.universes}
                      </span>

                    </div>

                    <div className="h-px bg-ivoire/[0.07]" />

                    {experienceLinks.map(
                      ({ name, href, icon: Icon }) => {
                        const active = pathname === path(href);

                        return (
                          <NubiLink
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
                                  ? "bg-ivoire/[0.05] text-blanc"
                                  : "text-mauve-clair/75 hover:bg-ivoire/[0.04] hover:text-blanc"
                              }
                            `}
                          >
                            {/* Le lien actif ne se peint pas : il se barre
                                d'un liseré, comme une arête éclairée. */}
                            {active && (
                              <span
                                aria-hidden="true"
                                className="absolute inset-y-2 left-0 w-px bg-violet-clair"
                              />
                            )}

                            <Icon
                              className={`
                                h-4 w-4
                                ${
                                  active
                                    ? "text-violet-clair"
                                    : "text-mauve-clair/75 group-hover/item:text-violet-clair"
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

                          </NubiLink>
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

                const active = pathname === path(href);

                return (
                  <NubiLink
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
                          : "text-mauve-clair/75 hover:text-ivoire"
                      }
                    `}
                  >
                    {name}

                    <span className={navTick(active)} />
                  </NubiLink>
                );
              })}

            </nav>

            {/* =====================================================
                ACTIONS
            ===================================================== */}

            <div className="ml-1 flex items-center gap-5">

              {/* La ligne de jonction : le numéro vit dans le chrome, pas au
                  bout du site. Une table se retient d'un appel. Elle
                  n'apparaît qu'à partir de 1440 : avant, elle forcerait la
                  navigation à se serrer. */}

              <div className="hidden items-center gap-5 min-[1440px]:flex">
                <a
                  aria-label={t.nav.callAria}
                  className="
                    group
                    flex items-center gap-2.5
                    whitespace-nowrap
                    text-[10px]
                    font-medium
                    tracking-[0.06em]
                    text-mauve-clair/75
                    transition-colors duration-300
                    hover:text-ivoire
                  "
                  href={`tel:${CONTACT.phoneDial}`}
                >
                  <Phone
                    className="
                      h-3.5 w-3.5
                      text-violet-clair
                      transition-transform duration-500
                      group-hover:-rotate-12
                    "
                  />

                  {CONTACT.phoneDisplay}
                </a>

                <span aria-hidden="true" className="h-5 w-px bg-ivoire/15" />
              </div>

              <LanguageSwitcher />

              {/* RESERVER */}

              <NubiLink
                href="/book"
                className="
                  group
                  inline-flex
                  items-center gap-4
                  border
                  border-violet-clair
                  bg-violet-clair
                  rounded-full
                  px-5 py-3
                  text-[9px]
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                  text-noir
                  transition-all duration-300
                  hover:border-perle
                  hover:bg-perle
                "
              >
                {t.nav.reserve}

                <ArrowRight
                  className="
                    h-3.5 w-3.5
                    transition-transform duration-300
                    group-hover:translate-x-1
                  "
                />
              </NubiLink>

            </div>
          </div>

          {/* =====================================================
              MOBILE
          ===================================================== */}

          <div className="ml-auto flex items-center gap-3 min-[1200px]:hidden">

            <LanguageSwitcher compact />

            {/* RESERVER */}

            <NubiLink
              href="/book"
              className="
                border
                border-violet-clair
                bg-violet-clair
                rounded-full
                px-4 py-2.5
                text-[9px]
                font-semibold
                uppercase
                tracking-[0.14em]
                text-noir
                transition-colors duration-300
                hover:bg-perle
              "
            >
              {t.nav.reserve}
            </NubiLink>

            {/* MENU */}

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={open}
              className="
                border
                border-mauve/35
                bg-ivoire/5
                rounded-champ
                p-2.5
                text-blanc
                transition-all duration-300
                hover:border-violet-clair
                hover:text-violet-clair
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
            MOBILE MENU — sommaire éditorial plein écran
        ========================================================== */}

        {open && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.nav.summaryAria}
            className="
              absolute inset-x-0 top-full
              flex min-h-[calc(100vh-88px)] flex-col
              overflow-hidden
              border-t border-mauve/25
              bg-noir-profond
              text-ivoire
              min-[1200px]:hidden
            "
          >
            {/* ATMOSPHÈRE — un seul liseré, aucune lueur : le sommaire est
                une page de revue, pas une boîte de nuit. */}

            <div className="nubi-contour absolute inset-x-0 top-0" />

            <div className="relative flex flex-1 flex-col overflow-y-auto px-6 pb-8 pt-6">

              <span className="nubi-rise text-[8px] uppercase tracking-[0.35em] text-violet-clair">
                {t.nav.summary}
              </span>

              <nav className="mt-5">
                {mobileIndex.map((entry, index) => {
                  const number = String(index + 1).padStart(2, "0");
                  const active =
                    path(entry.href) === pathname ||
                    (entry.children ?? []).some((c) => path(c.href) === pathname);

                  return (
                    <div
                      key={entry.label}
                      className="nubi-rise border-t border-mauve/25"
                      style={{ animationDelay: `${index * 45 + 60}ms` }}
                    >
                      <div className="flex items-baseline gap-5 py-4">
                        <span
                          className={`shrink-0 text-[9px] tracking-[0.2em] tabular-nums ${
                            active ? "text-violet-clair" : "text-mauve-clair/75"
                          }`}
                        >
                          {number}
                        </span>

                        {entry.href ? (
                          <NubiLink
                            href={entry.href}
                            onClick={() => setOpen(false)}
                            className={`font-revolve text-[26px] leading-none tracking-[-0.01em] transition-colors duration-300 ${
                              active
                                ? "text-ivoire"
                                : "text-mauve-clair/75 hover:text-ivoire"
                            }`}
                          >
                            {entry.label}
                          </NubiLink>
                        ) : (
                          <span
                            className={`font-revolve text-[26px] leading-none tracking-[-0.01em] ${
                              active ? "text-ivoire" : "text-mauve-clair/75"
                            }`}
                          >
                            {entry.label}
                          </span>
                        )}
                      </div>

                      {entry.children && (
                        <ul className="mb-5 ml-[41px] space-y-3 border-l border-mauve/25 pl-5">
                          {entry.children.map((child) => {
                            const childActive = pathname === path(child.href);

                            return (
                              <li key={child.href}>
                                <NubiLink
                                  href={child.href}
                                  onClick={() => setOpen(false)}
                                  className={`flex items-baseline gap-3 text-[10px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                                    childActive
                                      ? "text-violet-clair"
                                      : "text-mauve-clair/75 hover:text-ivoire"
                                  }`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className={`h-px w-4 shrink-0 ${
                                      childActive
                                        ? "bg-violet-clair"
                                        : "bg-ivoire/25"
                                    }`}
                                  />
                                  {child.name}
                                </NubiLink>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </nav>

              {/* COLOPHON */}

              <div
                className="nubi-rise mt-auto border-t border-mauve/25 pt-6"
                style={{ animationDelay: "420ms" }}
              >
                <div className="flex flex-wrap items-baseline gap-x-8 gap-y-4">
                  <a
                    href={`tel:${CONTACT.phoneDial}`}
                    aria-label={t.nav.callAria}
                    className="text-[10px] uppercase tracking-[0.2em] text-ivoire transition-colors hover:text-violet-clair"
                  >
                    {CONTACT.phoneDisplay}
                  </a>

                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75 transition-colors hover:text-ivoire"
                  >
                    {CONTACT.email}
                  </a>

                  <a
                    href={CONTACT.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] uppercase tracking-[0.2em] text-mauve-clair/75 transition-colors hover:text-ivoire"
                  >
                    {t.footer.instagram}
                  </a>
                </div>

                <p className="mt-5 text-[10px] leading-6 tracking-[0.06em] text-mauve-clair/75">
                  {CONTACT.address.city} · {CONTACT.address.country}
                </p>

                <ul className="mt-3 space-y-1 text-[10px] tracking-[0.06em] text-mauve-clair/75">
                  {t.ui.hours.map((hour) => (
                    <li key={hour.days} className="flex justify-between gap-6">
                      <span>{hour.days}</span>

                      <span className="text-ivoire/70">{hour.time}</span>
                    </li>
                  ))}
                </ul>

                <NubiLink
                  href="/book"
                  onClick={() => setOpen(false)}
                  className="group mt-6 flex items-center justify-between border border-violet-clair/45 rounded-carte px-5 py-4 text-[10px] uppercase tracking-[0.22em] text-violet-clair transition-colors duration-300 hover:border-violet-clair hover:bg-violet-clair hover:text-noir"
                >
                  {t.nav.reserveTable}
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </NubiLink>
              </div>

            </div>
          </div>
        )}
      </header>
    </>
  );
}

/* =========================================================
   SÉLECTEUR DE LANGUE
========================================================= */

/* Deux capitales et un filet : un menu déroulant ou une pille glissante
   ferait application. Le lien vise la même page dans l'autre langue. */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { t, locale } = useI18n();
  const pathname = usePathname();
  const bare = stripLocale(pathname);

  return (
    <div
      role="group"
      aria-label={t.lang.switcherAria}
      className={`flex items-center ${compact ? "gap-2" : "gap-2.5"}`}
    >
      {LOCALES.map((code, index) => {
        const active = code === locale;

        return (
          <span key={code} className="flex items-center gap-2.5">
            {index > 0 && (
              <span
                aria-hidden="true"
                className="h-3 w-px bg-ivoire/12"
              />
            )}

            <Link
              href={localePath(code, bare)}
              aria-current={active ? "true" : undefined}
              className={`text-[9px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300 ${
                active
                  ? "border-b border-violet-clair/60 pb-0.5 text-violet-clair"
                  : "text-mauve-clair/75 hover:text-ivoire"
              }`}
            >
              {code.toUpperCase()}
            </Link>
          </span>
        );
      })}
    </div>
  );
}

/* =========================================================
   FOOTER
========================================================= */

export function Footer() {
  const { t } = useI18n();

  return (
    <footer
      className="
        relative
        overflow-hidden
        border-t
        border-mauve/25
        bg-noir
        px-6 py-20
        text-ivoire
        md:px-10 lg:px-16
      "
    >

      {/* =====================================================
          ATMOSPHÈRE — le liseré du bas de page, seul ornement
      ===================================================== */}

      <div aria-hidden="true" className="nubi-contour absolute inset-x-0 top-0" />

      <div className="relative mx-auto max-w-[1500px]">

        {/* =====================================================
            TOP
        ===================================================== */}

        <div
          className="
            grid gap-14
            border-b
            border-mauve/25
            pb-16
            sm:grid-cols-2
            lg:grid-cols-[1.5fr_1fr_1fr_1fr]
          "
        >

          {/* ===================================================
              BRAND
          =================================================== */}

          <div className="lg:pr-16">

            <NubiLink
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
            </NubiLink>

            <p
              className="
                mt-7
                max-w-md
                text-sm
                leading-7
                text-mauve-clair/75
              "
            >
              {t.footer.tagline}
            </p>

            <div
              className="
                mt-7
                flex items-center gap-3
                text-[10px]
                font-medium
                uppercase
                tracking-[0.16em]
                text-mauve-clair
              "
            >
              <MapPin className="h-4 w-4 text-violet-clair" />

              {t.footer.addressLine}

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
                text-violet-clair
              "
            >
              {t.footer.experienceTitle}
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
                text-mauve-clair/75
              "
            >

              <NubiLink
                href="/restaurant"
                className="transition-colors hover:text-ivoire"
              >
                {t.nav.restaurantShort}
              </NubiLink>

              <NubiLink
                href="/terrasse"
                className="transition-colors hover:text-ivoire"
              >
                {t.nav.terrasse}
              </NubiLink>

              <NubiLink
                href="/club"
                className="transition-colors hover:text-ivoire"
              >
                {t.nav.clubShort}
              </NubiLink>

              <NubiLink
                href="/carte"
                className="transition-colors hover:text-ivoire"
              >
                {t.nav.carte}
              </NubiLink>

              <NubiLink
                href="/blog"
                className="transition-colors hover:text-ivoire"
              >
                {t.nav.news}
              </NubiLink>

              <NubiLink
                href="/privatisation"
                className="transition-colors hover:text-ivoire"
              >
                {t.nav.privatisation}
              </NubiLink>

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
                text-violet-clair
              "
            >
              {t.footer.infoTitle}
            </h2>

            <div
              className="
                mt-6
                flex flex-col gap-4
                text-[11px]
                leading-6
                tracking-[0.05em]
                text-mauve-clair/75
              "
            >

              {t.ui.hours.map((slot) => (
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
                text-violet-clair
              "
            >
              {t.footer.findTitle}
            </h2>

            <div
              className="
                mt-6
                flex flex-col gap-4
                text-[11px]
                tracking-[0.05em]
                text-mauve-clair/75
              "
            >

              <a
                href={`tel:${CONTACT.phoneDial}`}
                className="transition-colors hover:text-ivoire"
              >
                {CONTACT.phoneDisplay}
              </a>

              <NubiLink
                href="/contact"
                className="transition-colors hover:text-ivoire"
              >
                {t.footer.contactLink}
              </NubiLink>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  CONTACT.mapsQuery
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  flex items-start gap-2
                  transition-colors
                  hover:text-ivoire
                "
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-violet-clair" />

                <span>
                  {t.footer.streetLine}
                  <br />
                  {t.footer.cityLine}
                </span>
              </a>

              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.footer.instagramAria}
                className="
                  mt-2
                  inline-flex
                  items-center
                  gap-2
                  transition-colors
                  hover:text-ivoire
                "
              >
                <Instagram className="h-4 w-4 text-violet-clair" />

                {t.footer.instagram}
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
            border-mauve/25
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
                text-violet-clair
              "
            >
              {t.footer.ctaEyebrow}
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
              {t.footer.ctaOne}
              <br />

              <span className="text-ivoire/45">
                {t.footer.ctaTwo}
              </span>

              <br />

              {t.footer.ctaThree}
            </h2>

          </div>

          <NubiLink
            href="/book"
            className="
              group
              inline-flex
              w-fit
              items-center
              gap-5
              border
              border-violet-clair
              bg-violet-clair
              rounded-full
              px-7 py-5
              text-[9px]
              font-semibold
              uppercase
              tracking-[0.2em]
              text-noir
              transition-all duration-300
              hover:border-perle
              hover:bg-perle
            "
          >
            {t.nav.reserveTable}

            <ArrowRight
              className="
                h-4 w-4
                transition-transform duration-300
                group-hover:translate-x-1
              "
            />
          </NubiLink>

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
            text-mauve-clair/75
            sm:flex-row
            sm:items-center
            sm:justify-between
          "
        >

          <span>
            {t.footer.rights}
          </span>

          <div className="flex items-center gap-7">

            <NubiLink
              href="/contact"
              className="transition-colors hover:text-ivoire"
            >
              {t.nav.contact}
            </NubiLink>

            <NubiLink
              href="/book"
              className="
                flex items-center gap-2
                text-violet-clair
                transition-colors
                hover:text-perle
              "
            >
              {t.nav.reserve}

              <ArrowRight className="h-3.5 w-3.5" />
            </NubiLink>

          </div>

        </div>

      </div>
    </footer>
  );
}
