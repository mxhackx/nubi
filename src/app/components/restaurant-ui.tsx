"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarPlus,
  HomeIcon,
  Info,
  Mail,
  Menu,
  Utensils,
  X,
  BookOpen,
} from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";

interface NavLink {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const navLinks: NavLink[] = [
  { name: "Home", href: "/", icon: HomeIcon },
  { name: "About", href: "/about", icon: Info },
  { name: "Menu", href: "/menu", icon: Utensils },
  { name: "Blog", href: "/blog", icon: BookOpen },
  { name: "Contact", href: "/contact", icon: Mail },
  { name: "Book", href: "/book", icon: CalendarPlus },
];

const defaultAvatar =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=85";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="relative z-50 flex items-center justify-between border-b border-neutral-100 bg-white px-6 py-4 md:px-10">
      {/* =====================================================
          LOGO
      ===================================================== */}

      <Link
        href="/"
        aria-label="Go to homepage"
        className="transition-opacity duration-200 hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-4"
      >
        <Image
          src="/logo.png"
          alt="Restaurant Logo"
          width={70}
          height={70}
          className="h-14 w-14 object-contain"
        />
      </Link>

      {/* =====================================================
          DESKTOP NAVIGATION
          Visible from 900px
      ===================================================== */}

      <nav className="hidden min-[900px]:flex items-center gap-1">
        {navLinks.map(({ name, href }) => (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={`rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 ${
              pathname === href
                ? "bg-neutral-100 text-neutral-950"
                : "text-neutral-600"
            }`}
          >
            {name}
          </Link>
        ))}
      </nav>

      {/* =====================================================
          DESKTOP ACTIONS
          Visible from 900px
      ===================================================== */}

      <div className="hidden min-[900px]:flex items-center gap-3">
        {/* ACCOUNT */}

        <Link
          href="/account"
          aria-label="My account"
          className={`group flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-3 transition-all duration-200 hover:bg-neutral-100 ${
            pathname === "/account" ? "bg-neutral-100" : ""
          }`}
        >
          <span
            role="img"
            aria-label="Account avatar"
            className="h-9 w-9 overflow-hidden rounded-full bg-neutral-200 bg-cover bg-center transition-transform duration-200 group-hover:scale-105"
            style={{
              backgroundImage: `url("${defaultAvatar}")`,
            }}
          />

          <span className="text-sm font-medium text-neutral-700 transition-colors group-hover:text-neutral-950">
            Account
          </span>
        </Link>

        {/* BOOK NOW */}

        <Link
          href="/book"
          className="flex items-center gap-2 rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-800 hover:shadow-md"
        >
          Book Now
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* =====================================================
          MOBILE ACTIONS
          Visible below 900px
      ===================================================== */}

      <div className="flex items-center gap-2 min-[900px]:hidden">
        {/* ACCOUNT AVATAR */}

        <Link
          href="/account"
          aria-label="My account"
          className={`flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-neutral-200 transition-all duration-200 hover:opacity-80 ${
            pathname === "/account"
              ? "ring-2 ring-neutral-950 ring-offset-2"
              : ""
          }`}
        >
          <span
            role="img"
            aria-label="Account avatar"
            className="h-full w-full bg-cover bg-center"
            style={{
              backgroundImage: `url("${defaultAvatar}")`,
            }}
          />
        </Link>

        {/* BOOK NOW */}

        <Link
          href="/book"
          className="rounded-full bg-neutral-950 px-4 py-2.5 text-xs font-medium text-white transition-all duration-200 hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
        >
          Book Now
        </Link>

        {/* HAMBURGER */}

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="rounded-full border border-neutral-200 p-2.5 text-neutral-700 transition-all duration-200 hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
        >
          {open ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* =====================================================
          MOBILE MENU
          Visible below 900px
      ===================================================== */}

      {open && (
        <div className="absolute left-4 right-4 top-[calc(100%+0.75rem)] overflow-hidden rounded-2xl border border-neutral-200 bg-white p-2 shadow-xl min-[900px]:hidden">
          {navLinks.map(({ name, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={pathname === href ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-200 hover:bg-neutral-100 hover:text-neutral-950 ${
                pathname === href
                  ? "bg-neutral-100 text-neutral-950"
                  : "text-neutral-600"
              }`}
            >
              <Icon className="h-5 w-5" />
              {name}
            </Link>
          ))}

          {/* ACCOUNT */}

          <Link
            href="/account"
            onClick={() => setOpen(false)}
            aria-current={pathname === "/account" ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-200 hover:bg-neutral-100 hover:text-neutral-950 ${
              pathname === "/account"
                ? "bg-neutral-100 text-neutral-950"
                : "text-neutral-600"
            }`}
          >
            <span
              role="img"
              aria-label="Account avatar"
              className="h-5 w-5 shrink-0 rounded-full bg-cover bg-center"
              style={{
                backgroundImage: `url("${defaultAvatar}")`,
              }}
            />

            Account
          </Link>

          {/* BOOK A TABLE */}

          <Link
            href="/book"
            onClick={() => setOpen(false)}
            className="mt-1 flex items-center justify-between rounded-xl bg-neutral-950 px-4 py-3.5 text-sm font-medium text-white"
          >
            <span className="flex items-center gap-3">
              <CalendarPlus className="h-5 w-5" />
              Book a Table
            </span>

            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-50 px-6 py-12 md:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 border-b border-neutral-200 pb-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* BRAND */}

          <div>
            <Link
              href="/"
              className="inline-block rounded-full transition-opacity duration-200 hover:opacity-60"
            >
              <Image
                src="/logo.png"
                alt="Restaurant Logo"
                width={42}
                height={42}
                className="object-contain"
              />
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-6 text-neutral-500">
              Seasonal cooking, thoughtful service and a table for every kind
              of occasion.
            </p>
          </div>

          {/* VISIT */}

          <div>
            <h2 className="text-sm font-semibold text-neutral-950">
              Visit us
            </h2>

            <p className="mt-4 text-sm leading-6 text-neutral-500">
              42 rue de la Table
              <br />
              75011 Paris
              <br />
              01 43 57 28 10
            </p>
          </div>

          {/* OPENING HOURS */}

          <div>
            <h2 className="text-sm font-semibold text-neutral-950">
              Opening hours
            </h2>

            <p className="mt-4 text-sm leading-6 text-neutral-500">
              Tuesday — Saturday
              <br />
              12:00 — 14:30
              <br />
              19:00 — 23:30
            </p>
          </div>

          {/* EXPLORE */}

          <div>
            <h2 className="text-sm font-semibold text-neutral-950">
              Explore
            </h2>

            <div className="mt-4 flex flex-col items-start gap-2 text-sm text-neutral-500">
              <Link href="/about" className="hover:text-neutral-950">
                About
              </Link>

              <Link href="/menu" className="hover:text-neutral-950">
                Menu
              </Link>

              <Link href="/blog" className="hover:text-neutral-950">
                Blog
              </Link>

              <Link href="/contact" className="hover:text-neutral-950">
                Contact
              </Link>

              <Link href="/book" className="hover:text-neutral-950">
                Book
              </Link>

              <Link href="/account" className="hover:text-neutral-950">
                Account
              </Link>

              <a
                href="https://instagram.com"
                className="hover:text-neutral-950"
              >
                Instagram
              </a>
            </div>
          </div>
        </div>

        {/* BOTTOM */}

        <div className="flex flex-col gap-4 pt-8 text-sm text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Restaurant. All rights reserved.</span>

          <Link
            href="/book"
            className="flex items-center gap-2 font-medium text-neutral-600 transition-colors duration-200 hover:text-neutral-950"
          >
            Book Now
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
