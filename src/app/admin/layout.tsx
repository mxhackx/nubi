"use client";

import {
  Activity,
  BarChart3,
  CalendarDays,
  ChevronDown,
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
import {
  ReactNode,
  useEffect,
  useState,
} from "react";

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

function isActiveRoute(
  pathname: string,
  href: string
) {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] =
    useState(false);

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
   * L'identité affichée en bas du châssas vient de la session :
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

  return (
    <div className="min-h-screen bg-[#F5F3EE] text-[#1C1B1A]">
      {/* =====================================================
          MOBILE OVERLAY
      ===================================================== */}

      <div
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden ${
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        onClick={() => setMobileOpen(false)}
      />

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-white/10 bg-[#1C1B1A] text-white transition-transform duration-300 ease-out lg:translate-x-0 ${
          mobileOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        {/* ---------------------------------------------------
            BRAND
        --------------------------------------------------- */}

        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/[0.08] px-7">
          <Link
            href="/admin"
            className="group flex items-center"
          >
            <span className="font-revolve text-[30px] leading-none tracking-[0.06em] text-white transition-opacity group-hover:opacity-75">
              NUBI
            </span>

            <span className="ml-3 h-[5px] w-[5px] rounded-full bg-[#D4A44B]" />
          </Link>

          <button
            type="button"
            onClick={() =>
              setMobileOpen(false)
            }
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/50 transition hover:bg-white/[0.06] hover:text-white lg:hidden"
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

          <div className="my-7 h-px bg-white/[0.07]" />

          <NavigationGroup
            label="Administration"
            items={managementNavigation}
            pathname={pathname}
          />
        </div>

        {/* ---------------------------------------------------
            FOOTER SIDEBAR
        --------------------------------------------------- */}

        <div className="shrink-0 border-t border-white/[0.08] p-4">
          <div className="rounded-[14px] bg-white/[0.045] p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D4A44B] text-[13px] font-medium text-[#1C1B1A]">
                {(account?.name || "N").charAt(0).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-white">
                  {account?.name || "Administration"}
                </p>

                <p className="mt-0.5 truncate text-[11px] text-white/40">
                  {account?.email || "NUBI"}
                </p>
              </div>

              <button
                type="button"
                onClick={signOut}
                title="Se déconnecter"
                aria-label="Se déconnecter"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/35 transition-colors duration-300 hover:bg-white/[0.07] hover:text-[#D4A44B]"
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

        <header className="sticky top-0 z-30 flex h-[76px] items-center border-b border-black/[0.07] bg-[#F5F3EE]/95 px-5 backdrop-blur-xl sm:px-7 lg:px-10">
          <div className="flex w-full items-center justify-between">
            {/* Mobile menu */}

            <button
              type="button"
              onClick={() =>
                setMobileOpen(true)
              }
              className="flex h-10 w-10 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#1C1B1A] transition hover:bg-[#F5F3EE] lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu
                size={19}
                strokeWidth={1.7}
              />
            </button>

            {/* Desktop breadcrumb */}

            <div className="hidden items-center gap-2 lg:flex">
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-black/35">
                NUBI
              </span>

              <span className="text-black/20">
                /
              </span>

              <span className="text-[12px] text-black/55">
                {getPageLabel(pathname)}
              </span>
            </div>

            {/* Right side */}

            <div className="ml-auto flex items-center gap-3">
              {/* Site */}

              <Link
                href="/"
                target="_blank"
                className="hidden h-9 items-center gap-2 rounded-full border border-black/[0.08] bg-white px-4 text-[11px] font-medium text-black/60 transition hover:border-black/15 hover:text-black sm:flex"
              >
                Voir le site
              </Link>

              {/* User */}

              <button
                type="button"
                className="flex h-9 items-center gap-2 rounded-full border border-black/[0.08] bg-white pl-1 pr-3 transition hover:border-black/15"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1C1B1A] text-[10px] font-medium text-white">
                  N
                </span>

                <span className="hidden text-[11px] font-medium text-black/65 md:block">
                  Administration
                </span>

                <ChevronDown
                  size={13}
                  className="hidden text-black/35 md:block"
                />
              </button>
            </div>
          </div>
        </header>

        {/* ---------------------------------------------------
            PAGE CONTENT
        --------------------------------------------------- */}

        <main className="min-h-[calc(100vh-76px)]">
          {children}
        </main>
      </div>
    </div>
  );
}

/* ============================================================
   NAVIGATION GROUP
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

function NavigationGroup({
  label,
  pathname,
  items,
}: NavigationGroupProps) {
  return (
    <div>
      <p className="mb-3 px-3 text-[9px] font-medium uppercase tracking-[0.22em] text-white/25">
        {label}
      </p>

      <nav className="space-y-1">
        {items.map((item) => {
          const Icon = item.icon;

          const active = isActiveRoute(
            pathname,
            item.href
          );

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex h-[43px] items-center gap-3 rounded-[10px] px-3 transition-all duration-200 ${
                active
                  ? "bg-white/[0.09] text-white"
                  : "text-white/45 hover:bg-white/[0.045] hover:text-white/80"
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-[#D4A44B]" />
              )}

              <Icon
                size={17}
                strokeWidth={
                  active ? 1.7 : 1.5
                }
                className={
                  active
                    ? "text-[#D4A44B]"
                    : "text-white/35 transition-colors group-hover:text-white/60"
                }
              />

              <span className="text-[12px] font-medium">
                {item.label}
              </span>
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

function getPageLabel(
  pathname: string
) {
  if (pathname === "/admin") {
    return "Vue d'ensemble";
  }

  if (pathname.startsWith("/admin/news")) {
    return "Actualités";
  }

  if (pathname.startsWith("/admin/menus")) {
    return "Menus";
  }

  if (
    pathname.startsWith(
      "/admin/galleries"
    )
  ) {
    return "Galeries";
  }

  if (
    pathname.startsWith(
      "/admin/reservations"
    )
  ) {
    return "Réservations";
  }

  if (
    pathname.startsWith(
      "/admin/contacts"
    )
  ) {
    return "Contacts";
  }

  if (
    pathname.startsWith(
      "/admin/reviews"
    )
  ) {
    return "Avis";
  }

  if (
    pathname.startsWith(
      "/admin/activity"
    )
  ) {
    return "Activité";
  }

  if (
    pathname.startsWith(
      "/admin/settings"
    )
  ) {
    return "Paramètres";
  }

  return "Administration";
}