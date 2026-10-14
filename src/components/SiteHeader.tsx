"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarPlus,
  Camera,
  ChevronDown,
  HomeIcon,
  Info,
  Mail,
  MapPin,
  Menu,
  Music2,
  Sparkles,
  Sun,
  Utensils,
  Wine,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Logo from "./Logo";
import SpecularButton from "./ui/SpecularButton";
import { NAV, ROUTES, SPACES, type NavItem } from "@/lib/content";

/* =========================================================
   EN-TÊTE — nubi, habillé blanc

   L'architecture vient de nubi : le lockup à gauche, « L'Expérience »
   en déroulant de trois univers, sept entrées à plat, « Réserver » en
   action à droite. L'implantation et la matière viennent de
   booking-app : fond blanc, filet gris, lettres capitales espacées,
   panneau posé sur la page plutôt que suspendu dans le noir.

   Deux navigation, jamais trois : à plat au-dessus de 1120 px, en
   panneau déroulé en dessous. Le panneau de cartes animées du remake
   reste disponible (components/ui/CardNav) mais la page blanche demande
   une liste simple, lisible d'un coup d'œil.
========================================================= */

const ICONES_NAV: Record<string, React.ComponentType<{ className?: string }>> = {
  "/": HomeIcon,
  "/terrasse": Sun,
  "/restaurant": Utensils,
  "/club": Music2,
  "/carte": Wine,
  "/blog": BookOpen,
  "/galerie": Camera,
  "/privatisation": Sparkles,
  "/contact": Mail,
  "/about": Info,
  "/book": CalendarPlus,
};

/* Est-on sur cette route, ou l'une de ses pages filles ? « /events/sunset »
   compte pour « Événements », « /terrasse » ne compte pas pour « Accueil ». */
function surRoute(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const TITRE_UNIVERS = "L'Expérience";

export default function SiteHeader() {
  const [solid, setSolid] = useState(false);
  const [universOuvert, setUniversOuvert] = useState(false);
  const [mobileOuvert, setMobileOuvert] = useState(false);
  const pathname = usePathname();
  const deriveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Le panneau se referme dès que l'on clique hors de lui, que l'on change
     de page, ou que la fenêtre grandit : un déroulant ouvert ne doit jamais
     survivre à la navigation. */
  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (deriveRef.current && !deriveRef.current.contains(event.target as Node)) {
        setUniversOuvert(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  /* Le changement de page referme tout : un déroulant ouvert ne survit pas à
     la navigation, et le panneau mobile non plus. Rien n'est passé par un
     effet — l'ajustement se fait pendant le rendu, la frame d'après étant
     déjà payée par le changement de route. */
  const [chemin, setChemin] = useState(pathname);
  if (chemin !== pathname) {
    setChemin(pathname);
    setUniversOuvert(false);
    setMobileOuvert(false);
  }

  const universActif = SPACES.some((space) => surRoute(pathname, space.route));

  const entree = (item: NavItem) => {
    if ("group" in item) {
      return (
        <div key="univers" className="relative" ref={deriveRef}>
          <button
            type="button"
            onClick={() => setUniversOuvert((ouverte) => !ouverte)}
            onMouseEnter={() => setUniversOuvert(true)}
            aria-expanded={universOuvert}
            className={`navlink flex items-center gap-2 text-[0.6875rem] font-medium uppercase tracking-[0.18em] ${
              universActif ? "text-brand-deep" : ""
            }`}
          >
            {TITRE_UNIVERS}
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-300 ${
                universOuvert ? "rotate-180" : ""
              }`}
            />
          </button>

          {universOuvert && (
            <div
              onMouseLeave={() => setUniversOuvert(false)}
              className="absolute left-1/2 top-full w-72 -translate-x-1/2 pt-4"
            >
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-line)] bg-canvas shadow-[var(--shadow-card)]">
                <p className="border-b border-[var(--color-line)] px-5 py-3 text-[0.625rem] uppercase tracking-[0.24em] text-ink-soft">
                  Les univers <span className="marque text-ink">NUBI</span>
                </p>

                {SPACES.map((space) => {
                  const Icone = ICONES_NAV[space.route] ?? Sun;
                  const actif = surRoute(pathname, space.route);

                  return (
                    <Link
                      key={space.slug}
                      href={space.route}
                      className={`group flex items-center gap-4 border-b border-[var(--color-line)] px-5 py-4 text-[0.6875rem] uppercase tracking-[0.14em] transition-colors duration-300 last:border-b-0 hover:bg-surface ${
                        actif ? "text-brand-deep" : "text-ink-soft hover:text-ink"
                      }`}
                    >
                      <Icone className="h-4 w-4 shrink-0" />
                      <span className="min-w-0 flex-1">{space.name}</span>
                      {space.status === "soon" && (
                        <span className="text-[0.5625rem] tracking-[0.12em] text-wine">
                          Bientôt
                        </span>
                      )}
                      <ArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    const actif = surRoute(pathname, item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        className="navlink text-[0.6875rem] font-medium uppercase tracking-[0.18em]"
        aria-current={actif ? "page" : undefined}
        data-active={actif ? "true" : undefined}
      >
        {item.name}
      </Link>
    );
  };

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 h-20 transition-[background-color,box-shadow,border-color] duration-500"
      style={{
        backgroundColor: solid
          ? "color-mix(in srgb, var(--color-canvas) 92%, transparent)"
          : "transparent",
        borderBottom: `1px solid ${solid ? "var(--color-line)" : "transparent"}`,
        backdropFilter: solid ? "blur(8px)" : "none",
        WebkitBackdropFilter: solid ? "blur(8px)" : "none",
      }}
    >
      <div className="shell flex h-full items-center justify-between gap-8">
        <Link href="/" aria-label="NUBI, accueil" className="shrink-0">
          <Logo size="sm" withBaseline={false} />
        </Link>

        <nav
          className="hidden items-center gap-7 min-[1120px]:flex"
          aria-label="Sections"
        >
          {NAV.map(entree)}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden min-[1120px]:inline-flex">
            <SpecularButton href="/book" size="sm">
              Réserver
            </SpecularButton>
          </span>

          <button
            type="button"
            onClick={() => setMobileOuvert((ouvert) => !ouvert)}
            aria-label={mobileOuvert ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileOuvert}
            className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--color-line)] p-2.5 text-ink transition-colors duration-200 hover:bg-surface min-[1120px]:hidden"
          >
            {mobileOuvert ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Le panneau mobile : la liste complète, dans l'ordre de la maison.
          Une entrée par ligne, l'icône du bordeau seulement quand elle aide
          à retrouver la route du haut. */}
      {mobileOuvert && (
        <div className="absolute inset-x-4 top-[calc(100%+0.5rem)] rounded-[var(--radius-card)] border border-[var(--color-line)] bg-canvas p-2 shadow-[var(--shadow-card)] min-[1120px]:hidden">
          <p className="px-4 pb-3 pt-2 text-[0.625rem] uppercase tracking-[0.24em] text-ink-soft">
            Navigation
          </p>

          {ROUTES.map((route) => {
            const Icone = ICONES_NAV[route.href] ?? MapPin;
            const actif = surRoute(pathname, route.href);

            return (
              <Link
                key={route.href}
                href={route.href}
                className={`flex items-center gap-4 border-t border-[var(--color-line)] px-4 py-3.5 text-[0.8125rem] transition-colors duration-200 hover:bg-surface ${
                  actif ? "text-brand-deep" : "text-ink"
                }`}
              >
                <Icone className="h-4 w-4 shrink-0 text-ink-soft" />
                {route.name}
                {actif && (
                  <span className="ml-auto text-[0.625rem] uppercase tracking-[0.14em] text-wine">
                    Ici
                  </span>
                )}
              </Link>
            );
          })}

          <Link
            href="/book"
            className="mt-2 flex items-center justify-between rounded-[var(--radius-control)] bg-ink px-4 py-3.5 text-[0.8125rem] font-medium text-canvas"
          >
            Réserver une table
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </header>
  );
}
