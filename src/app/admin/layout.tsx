"use client";

import {
  Activity,
  CalendarDays,
  ClipboardList,
  FileText,
  GalleryHorizontal,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Star,
  Utensils,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

interface AdminLayoutProps {
  children: ReactNode;
}

const mainNavigation = [
  {
    label: "Vue d'ensemble",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Actualités",
    href: "/admin/news",
    icon: FileText,
  },
  {
    label: "Menus",
    href: "/admin/menus",
    icon: Utensils,
  },
  {
    label: "Galeries",
    href: "/admin/galleries",
    icon: GalleryHorizontal,
  },
  {
    label: "Réservations",
    href: "/admin/reservations",
    icon: ClipboardList,
  },
  {
    label: "Contacts",
    href: "/admin/contacts",
    icon: MessageSquare,
  },
  {
    label: "Avis",
    href: "/admin/reviews",
    icon: Star,
  },
];

const managementNavigation = [
  {
    label: "Activité",
    href: "/admin/activity",
    icon: Activity,
  },
  {
    label: "Paramètres",
    href: "/admin/settings",
    icon: Settings,
  },
];

function isActiveRoute(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);

  /*
   * Ferme le menu mobile lorsqu'on change de page.
   */
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  /*
   * Empêche le scroll du body lorsque le menu
   * mobile est ouvert.
   */
  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  /*
   * L'identité affichée en bas du châssis vient de la session :
   * c'est aussi ce qui signale qu'une session a été perdue.
   */
  const [account, setAccount] = useState<{
    name: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/auth/admin/me")
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (payload?.success && payload.admin) {
          setAccount({
            name: payload.admin.name,
            email: payload.admin.email,
          });
        }
      })
      .catch(() => undefined);
  }, []);

  async function signOut() {
    await fetch("/api/auth/admin/logout", { method: "POST" });

    window.location.href = "/admin/login";
  }

  /* La page de connexion se passe de châssis admin. */
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const initials = (account?.name || "NUBI")
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-blanc text-encre">
      {/* =====================================================
          MOBILE OVERLAY
      ===================================================== */}

      <div
        className={`fixed inset-0 z-40 bg-encre/70 transition-opacity duration-300 lg:hidden ${
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        onClick={() => setMobileOpen(false)}
      />

      {/* =====================================================
          SIDEBAR — la nuit de la façade : encre profonde,
          filets mauves, seule l'étape active porte la braise.
      ===================================================== */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-mauve/25 bg-encre text-blanc transition-transform duration-300 ease-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* ---------------------------------------------------
            BRAND
        --------------------------------------------------- */}

        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-mauve/20 px-7">
          <Link href="/admin" className="group flex items-center">
            <span className="font-revolve text-[30px] leading-none tracking-[0.06em] text-blanc transition-opacity group-hover:opacity-75">
              NUBI
            </span>

            <span className="ml-3 h-[5px] w-[5px] bg-feu" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-9 w-9 items-center justify-center text-mauve-clair/75 transition-colors hover:bg-blanc/[0.08] hover:text-blanc lg:hidden"
            aria-label="Fermer le menu"
          >
            <X size={19} strokeWidth={1.6} />
          </button>
        </div>

        {/* ---------------------------------------------------
            NAVIGATION
        --------------------------------------------------- */}

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-7">
          <NavigationGroup
            label="Gestion"
            items={mainNavigation}
            pathname={pathname}
          />

          <div className="my-7 h-px bg-mauve/25" />

          <NavigationGroup
            label="Administration"
            items={managementNavigation}
            pathname={pathname}
          />
        </div>

        {/* ---------------------------------------------------
            FOOTER SIDEBAR
        --------------------------------------------------- */}

        <div className="shrink-0 border-t border-mauve/20 p-4">
          <div className="border border-mauve/25 bg-blanc/[0.05] p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-feu text-[12px] font-medium text-encre">
                {initials}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-blanc">
                  {account?.name || "Administration"}
                </p>

                <p className="mt-0.5 truncate text-[11px] text-mauve-clair/75">
                  {account?.email || "Session fermée"}
                </p>
              </div>

              <button
                type="button"
                onClick={signOut}
                title="Se déconnecter"
                aria-label="Se déconnecter"
                className="flex h-8 w-8 shrink-0 items-center justify-center text-mauve-clair/75 transition-colors duration-300 hover:bg-blanc/[0.08] hover:text-feu"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* =====================================================
          APPLICATION
      ===================================================== */}

      <div className="lg:pl-[280px]">
        {/* ---------------------------------------------------
            TOPBAR
        --------------------------------------------------- */}

        <header className="sticky top-0 z-30 flex h-[76px] items-center border-b border-encre/10 bg-blanc px-5 sm:px-7 lg:px-10">
          <div className="flex w-full items-center justify-between">
            {/* Mobile menu */}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center border border-encre/15 bg-white text-encre transition-colors hover:border-brique hover:text-brique lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu size={19} strokeWidth={1.7} />
            </button>

            {/* Chemin de page */}

            <div className="flex items-center gap-3">
              <span className="hidden text-[10px] uppercase tracking-[0.22em] text-encre/70 lg:block">
                NUBI
              </span>

              <span aria-hidden="true" className="hidden text-encre/45 lg:block">
                /
              </span>

              <span className="text-[12px] text-encre/70">
                {getPageLabel(pathname)}
              </span>
            </div>

            {/* Sortie publique */}

            <Link
              href="/"
              target="_blank"
              className="ml-auto flex h-9 items-center gap-2 border border-encre/15 bg-white px-4 text-[10px] uppercase tracking-[0.18em] text-encre/70 transition-colors hover:border-brique hover:text-brique"
            >
              Voir le site
            </Link>
          </div>
        </header>

        {/* ---------------------------------------------------
            PAGE CONTENT
        --------------------------------------------------- */}

        <main className="min-h-[calc(100vh-76px)]">{children}</main>
      </div>
    </div>
  );
}

/* ============================================================
   NAVIGATION GROUP — un index de revue : libellé en capitales,
   filets, aucune pilule.
============================================================ */

interface NavigationGroupProps {
  label: string;
  pathname: string;
  items: {
    label: string;
    href: string;
    icon: typeof LayoutDashboard;
  }[];
}

function NavigationGroup({ label, pathname, items }: NavigationGroupProps) {
  return (
    <div>
      <p className="mb-3 px-3 text-[9px] uppercase tracking-[0.22em] text-mauve-clair/75">
        {label}
      </p>

      <nav className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;

          const active = isActiveRoute(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex h-[43px] items-center gap-3 border-b px-3 transition-colors duration-200 ${
                active
                  ? "border-feu text-blanc"
                  : "border-mauve/20 text-mauve-clair/75 hover:text-blanc"
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 bg-feu" />
              )}

              <Icon
                size={17}
                strokeWidth={active ? 1.7 : 1.5}
                className={
                  active
                    ? "text-feu"
                    : "text-mauve-clair/75 transition-colors group-hover:text-blanc"
                }
              />

              <span className="text-[12px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/* ============================================================
   PAGE LABEL
============================================================ */

function getPageLabel(pathname: string) {
  if (pathname === "/admin") {
    return "Vue d'ensemble";
  }

  if (pathname.startsWith("/admin/news")) {
    return "Actualités";
  }

  if (pathname.startsWith("/admin/menus")) {
    return "Menus";
  }

  if (pathname.startsWith("/admin/galleries")) {
    return "Galeries";
  }

  if (pathname.startsWith("/admin/reservations")) {
    return "Réservations";
  }

  if (pathname.startsWith("/admin/contacts")) {
    return "Contacts";
  }

  if (pathname.startsWith("/admin/reviews")) {
    return "Avis";
  }

  if (pathname.startsWith("/admin/activity")) {
    return "Activité";
  }

  if (pathname.startsWith("/admin/settings")) {
    return "Paramètres";
  }

  return "Administration";
}
