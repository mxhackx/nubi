"use client";

import {
  Building2,
  CalendarDays,
  ClipboardList,
  FileText,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Star,
  UtensilsCrossed,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

/* -------------------------------------------------------------------------- */
/*                          COQUILLE DE LA CONSOLE                            */
/* -------------------------------------------------------------------------- */
/*
 * Composant client, volontairement séparé de `layout.tsx` : seul le layout
 * serveur lit le cookie de session et décide qui a droit à la coquille
 * (garde d'accès du 2026-10-18). Ce fichier-ci ne garde rien — il habille.
 *
 * Loi du 2026-10-19 : langage « console » (voir le bloc CONSOLE
 * D'ADMINISTRATION de `globals.css`) — fond blanc, gris, un seul bleu,
 * aucune rondeur de marque, aucune vitre. Le lieu est la page publique ;
 * ici on travaille.
 *
 * La navigation est un plan du back-office, pas une liste d'envies : chaque
 * entrée ci-dessous a une page qui existe et qui lit une route API gardée.
 * Les sept entrées mortes de l'ancienne version (menus, galleries,
 * reservations, contacts, reviews, activity, settings au pluriel) ne sont
 * pas revenues ; leurs équivalents réels sont écrits ici.
 */

interface AdminShellProps {
  children: ReactNode;
  adminEmail: string;
  adminName: string;
}

type NavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const navigation: NavGroup[] = [
  {
    label: "Pilotage",
    items: [
      {
        label: "Tableau de bord",
        href: "/admin",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Salles",
    items: [
      {
        label: "Réservations",
        href: "/admin/reservations",
        icon: ClipboardList,
      },
      { label: "Planning", href: "/admin/planning", icon: CalendarDays },
      { label: "Espaces", href: "/admin/espaces", icon: Building2 },
    ],
  },
  {
    label: "Contenu",
    items: [
      { label: "Carte", href: "/admin/carte", icon: UtensilsCrossed },
      { label: "Galerie", href: "/admin/galerie", icon: Images },
      { label: "Actualités", href: "/admin/news", icon: FileText },
    ],
  },
  {
    label: "Messagerie",
    items: [
      { label: "Contacts", href: "/admin/contacts", icon: Mail },
      { label: "Avis", href: "/admin/avis", icon: Star },
    ],
  },
];

/* Chemin → titre de page, pour l'onglet du poste et le fil d'Ariane. Le
   planning est un écran à part mais se rattache aux réservations. */
const pageLabels: Record<string, string> = {
  "/admin": "Tableau de bord",
  "/admin/reservations": "Réservations",
  "/admin/planning": "Planning",
  "/admin/espaces": "Espaces",
  "/admin/carte": "Carte",
  "/admin/galerie": "Galerie",
  "/admin/news": "Actualités",
  "/admin/contacts": "Contacts",
  "/admin/avis": "Avis",
};

function labelFor(pathname: string) {
  if (pageLabels[pathname]) {
    return pageLabels[pathname];
  }

  const match = Object.keys(pageLabels)
    .filter((path) => path !== "/admin")
    .find((path) => pathname.startsWith(`${path}/`));

  return match ? pageLabels[match] : "Administration";
}

function isActiveRoute(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminShell({
  children,
  adminEmail,
  adminName,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  /* Le tiroir mobile se ferme au changement de page. */
  const [pathnameVu, setPathnameVu] = useState(pathname);
  if (pathnameVu !== pathname) {
    setPathnameVu(pathname);
    setMobileOpen(false);
  }

  /* ...et le défilement du document reste disponible sous le tiroir fermé. */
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

  async function handleLogout() {
    setIsClosing(true);

    await fetch("/api/auth/admin/logout", { method: "POST" });

    router.replace("/admin");
    router.refresh();
  }

  return (
    <div className="font-console min-h-screen bg-console-nuage text-console-encre">
      {/* Voile du tiroir, uniquement sous `lg`. */}
      <div
        className={`fixed inset-0 z-40 bg-console-encre/40 transition-opacity duration-200 lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* =====================================================
          NAVIGATION LATÉRALE
      ===================================================== */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-console-line bg-console-fond transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-console-line px-4">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-console-encre text-[13px] font-semibold text-console-fond">
              N
            </span>

            <span className="text-[14px] font-semibold tracking-[-0.01em]">
              NUBI
            </span>

            <span className="text-[11px] text-console-note-claire">
              Console
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-console-note transition-colors hover:bg-console-nuage hover:text-console-encre lg:hidden"
            aria-label="Fermer le menu"
          >
            <X size={17} strokeWidth={1.8} />
          </button>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
          {navigation.map((group) => (
            <div key={group.label} className="mb-4 last:mb-0">
              <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-console-note-claire">
                {group.label}
              </p>

              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActiveRoute(pathname, item.href);

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`flex h-9 items-center gap-2.5 rounded-md px-2 text-[13px] transition-colors ${
                          active
                            ? "bg-console-accent-pale font-medium text-console-accent-fonce"
                            : "text-console-note hover:bg-console-nuage hover:text-console-encre"
                        }`}
                      >
                        <Icon
                          size={16}
                          strokeWidth={active ? 1.9 : 1.6}
                          className={
                            active
                              ? "text-console-accent"
                              : "text-console-note-claire"
                          }
                        />

                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-console-line p-2">
          <div className="flex items-center gap-2.5 rounded-md px-2 py-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-console-accent text-[11px] font-semibold text-console-fond">
              {(adminName || adminEmail).slice(0, 1).toUpperCase()}
            </span>

            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium">
                {adminName || "Administrateur"}
              </span>

              <span className="block truncate text-[11px] text-console-note-claire">
                {adminEmail}
              </span>
            </span>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isClosing}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-console-note transition-colors hover:bg-console-rouge-pale hover:text-console-rouge disabled:cursor-wait disabled:opacity-50"
              aria-label="Se déconnecter"
              title="Se déconnecter"
            >
              <LogOut size={15} strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </aside>

      {/* =====================================================
          ZONE DE TRAVAIL
      ===================================================== */}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-console-line bg-console-fond px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-console-line text-console-note transition-colors hover:bg-console-nuage lg:hidden"
            aria-label="Ouvrir le menu"
          >
            <Menu size={17} strokeWidth={1.8} />
          </button>

          <p className="min-w-0 flex-1 truncate text-[13px] font-medium">
            {labelFor(pathname)}
          </p>

          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            className="hidden h-8 items-center rounded-md border border-console-line px-3 text-[12px] font-medium text-console-note transition-colors hover:bg-console-nuage hover:text-console-encre sm:flex"
          >
            Voir le site
          </Link>

          <Link
            href="/admin"
            className="flex h-8 items-center rounded-md bg-console-accent px-3 text-[12px] font-medium text-console-fond transition-colors hover:bg-console-accent-fonce"
          >
            Tableau de bord
          </Link>
        </header>

        <main className="nubi-console px-4 py-5 sm:px-6 sm:py-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
