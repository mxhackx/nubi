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
} from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";

interface NavLink {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const navLinks: NavLink[] = [
  {
    name: "Accueil",
    href: "/",
    icon: HomeIcon,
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
  {
    name: "Terrasse",
    href: "/terrasse",
    icon: Sun,
  },
  {
    name: "La carte",
    href: "/menu",
    icon: Utensils,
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
  }
];

const defaultAvatar =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=85";

/* =========================================================
   HEADER
========================================================= */

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="relative z-50 border-b border-neutral-200 bg-white text-neutral-950">
      <div className="mx-auto flex h-[82px] max-w-[1500px] items-center justify-between px-5 md:px-8 lg:px-10">

        {/* =====================================================
            LOGO
        ===================================================== */}

        <Link
          href="/"
          aria-label="NUBI — accueil"
          className="group flex items-center"
        >
          <Image
            src="/logo.png"
            alt="NUBI"
            width={70}
            height={70}
            priority
            className="h-14 w-14 object-contain brightness-0"
          />
        </Link>

        {/* =====================================================
            DESKTOP NAVIGATION
            Visible uniquement à partir de 1100px
        ===================================================== */}

        <nav className="hidden min-[1200px]:flex items-center gap-8">
          {navLinks.map(({ name, href }) => {
            const active = pathname === href;

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`group relative py-3 text-[12px] font-medium uppercase tracking-[0.14em] transition-colors duration-300 ${
                  active
                    ? "text-neutral-950"
                    : "text-neutral-500 hover:text-neutral-950"
                }`}
              >
                {name}

                <span
                  className={`absolute bottom-1 left-0 h-px bg-neutral-950 transition-all duration-300 ${
                    active
                      ? "w-full"
                      : "w-0 group-hover:w-full"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* =====================================================
            DESKTOP ACTIONS
            Visible uniquement à partir de 1100px
        ===================================================== */}

        <div className="hidden min-[1200px]:flex items-center gap-6">

          {/* ACCOUNT */}

          <Link
            href="/account"
            aria-label="Mon compte"
            className={`group flex items-center gap-3 transition-opacity duration-300 ${
              pathname === "/account"
                ? "opacity-100"
                : "opacity-60 hover:opacity-100"
            }`}
          >
            <span
              role="img"
              aria-label="Avatar du compte"
              className="h-8 w-8 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100 bg-cover bg-center"
              style={{
                backgroundImage: `url("${defaultAvatar}")`,
              }}
            />

            <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
              Compte
            </span>
          </Link>

          {/* BOOK NOW */}

          <Link
            href="/book"
            className="group flex items-center gap-3 bg-neutral-950 px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-all duration-300 hover:bg-neutral-800"
          >
            Réserver

            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* =====================================================
            MOBILE / TABLET ACTIONS
            Visible sous 1100px
        ===================================================== */}

        <div className="flex items-center gap-2 min-[1200px]:hidden">

          {/* ACCOUNT */}

          <Link
            href="/account"
            aria-label="Mon compte"
            className={`flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-white ${
              pathname === "/account"
                ? "ring-1 ring-neutral-950"
                : ""
            }`}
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

          {/* RESERVE */}

          <Link
            href="/book"
            className="bg-neutral-950 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition-colors duration-300 hover:bg-neutral-800"
          >
            Réserver
          </Link>

          {/* MENU */}

          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={
              open
                ? "Fermer le menu"
                : "Ouvrir le menu"
            }
            aria-expanded={open}
            className="border border-neutral-200 bg-white p-2.5 text-neutral-950 transition-colors duration-300 hover:bg-neutral-50"
          >
            {open ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* =====================================================
          MOBILE / TABLET MENU
          Visible sous 1100px
      ===================================================== */}

      {open && (
        <div className="absolute left-3 right-3 top-[calc(100%+0.5rem)] overflow-hidden border border-neutral-200 bg-white shadow-2xl min-[1100px]:hidden">

          <div className="p-2">

            {navLinks.map(
              ({ name, href, icon: Icon }) => {
                const active = pathname === href;

                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={
                      active ? "page" : undefined
                    }
                    className={`flex items-center gap-4 px-4 py-4 text-sm transition-all duration-300 ${
                      active
                        ? "bg-neutral-950 text-white"
                        : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-950"
                    }`}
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
              className={`flex items-center gap-4 px-4 py-4 text-sm transition-all duration-300 ${
                pathname === "/account"
                  ? "bg-neutral-950 text-white"
                  : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-950"
              }`}
            >
              <span
                className="h-4 w-4 shrink-0 rounded-full bg-cover bg-center"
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
              className="mt-2 flex items-center justify-between bg-neutral-950 px-4 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-white"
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
  );
}

/* =========================================================
   FOOTER
========================================================= */

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white px-6 py-20 text-neutral-950 md:px-10">

      <div className="mx-auto max-w-[1500px]">

        {/* =====================================================
            TOP BRAND
        ===================================================== */}

        <div className="grid gap-14 border-b border-neutral-200 pb-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">

          {/* BRAND */}

          <div className="lg:pr-16">

            <Link
              href="/"
              className="inline-block"
            >
              <Image
                src="/logo.png"
                alt="NUBI"
                width={65}
                height={65}
                className="object-contain brightness-0"
              />
            </Link>

            <p className="mt-7 max-w-md text-sm leading-7 text-neutral-500">
              NUBI est un lieu où la gastronomie, la convivialité
              et la nuit se rencontrent à Togbin, sur la Route des
              Pêches.
            </p>

            <div className="mt-7 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.12em] text-neutral-400">
              <MapPin className="h-4 w-4" />

              Togbin · Route des Pêches
            </div>
          </div>

          {/* EXPERIENCE */}

          <div>

            <h2 className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
              L'expérience
            </h2>

            <div className="mt-6 flex flex-col items-start gap-4 text-sm text-neutral-600">

              <Link
                href="/restaurant"
                className="transition-colors hover:text-neutral-950"
              >
                Restaurant
              </Link>

              <Link
                href="/terrasse"
                className="transition-colors hover:text-neutral-950"
              >
                Terrasse
              </Link>

              <Link
                href="/club"
                className="transition-colors hover:text-neutral-950"
              >
                Club
              </Link>

              <Link
                href="/menu"
                className="transition-colors hover:text-neutral-950"
              >
                La carte
              </Link>

              <Link
                href="/blog"
                className="transition-colors hover:text-neutral-950"
              >
                À la une
              </Link>

            </div>
          </div>

          {/* INFORMATIONS */}

          <div>

            <h2 className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
              Informations
            </h2>

            <div className="mt-6 flex flex-col gap-4 text-sm leading-6 text-neutral-600">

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

          {/* CONTACT */}

          <div>

            <h2 className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
              Nous trouver
            </h2>

            <div className="mt-6 flex flex-col gap-4 text-sm text-neutral-600">

              <a
                href="tel:+2290167210332"
                className="transition-colors hover:text-neutral-950"
              >
                +229 01 67 21 03 32
              </a>

              <Link
                href="/contact"
                className="transition-colors hover:text-neutral-950"
              >
                Nous contacter
              </Link>

              <a
                href="https://maps.app.goo.gl/nJ54KJcjX5c4ETrYA"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 transition-colors hover:text-neutral-950"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />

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
                className="mt-2 inline-flex items-center gap-2 text-neutral-600 transition-colors hover:text-neutral-950"
              >
                <Instagram className="h-4 w-4" />

                Instagram
              </a>

            </div>
          </div>
        </div>

        {/* =====================================================
            RESERVATION CTA
        ===================================================== */}

        <div className="flex flex-col gap-8 border-b border-neutral-200 py-14 md:flex-row md:items-center md:justify-between">

          <div>

            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
              Votre prochaine expérience
            </p>

            <h2 className="mt-3 max-w-2xl text-3xl font-light leading-tight tracking-[-0.03em] text-neutral-950 md:text-4xl">
              Une table.
              <br />
              <span className="font-normal italic text-neutral-500">
                Une soirée. Un souvenir.
              </span>
            </h2>

          </div>

          <Link
            href="/book"
            className="group inline-flex w-fit items-center gap-4 bg-neutral-950 px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-all duration-300 hover:bg-neutral-800"
          >
            Réserver une table

            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>

        </div>

        {/* =====================================================
            BOTTOM
        ===================================================== */}

        <div className="flex flex-col gap-5 pt-8 text-[10px] uppercase tracking-[0.12em] text-neutral-400 sm:flex-row sm:items-center sm:justify-between">

          <span>
            © 2026 NUBI Bar & Restaurant. Tous droits réservés.
          </span>

          <div className="flex items-center gap-7">

            <Link
              href="/contact"
              className="transition-colors hover:text-neutral-950"
            >
              Contact
            </Link>

            <Link
              href="/book"
              className="flex items-center gap-2 text-neutral-600 transition-colors hover:text-neutral-950"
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
