"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Camera, HomeIcon, Mail, Menu, Utensils, X, BookOpen, Music2, Sun, ChevronDown, Wine } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { usePathname } from "next/navigation";
import { porteeChrome, porteeSurFronton, reservationOuverte } from "@/lib/nubi/chrome";
import { fetchNews, type ApiNews } from "@/lib/nubi/api";
import { prochaineSoiree } from "@/lib/nubi/inscriptions";
import { Monogramme } from "./nubi-ui";
import { Photo } from "@/components/photo";

interface NavLink {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const experienceLinks: NavLink[] = [
  {
    name: "Les Terrasses",
    href: "/terrasse",
    icon: Sun,
  },
  {
    name: "Boîte de nuit",
    href: "/club",
    icon: Music2,
  },
  {
    name: "Restaurant",
    href: "/restaurant",
    icon: Utensils,
  },
];

const navGalerie: NavLink = {
  name: "Galerie",
  href: "/galerie",
  icon: Camera,
};

const navContact: NavLink = {
  name: "Contact",
  href: "/contact",
  icon: Mail,
};

const navBarre: NavLink[] = [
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
  navGalerie,
  {
    name: "À la une",
    href: "/blog",
    icon: BookOpen,
  },
  navContact,
];

function PorteDeBarre({
  link,
  pathname,
}: {
  link: NavLink;
  pathname: string;
}) {
  const { name, href } = link;
  const active = pathname === href;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`
        group relative
        py-3
        text-[12px]
        font-medium
        uppercase
        tracking-[0.2em]
        transition-colors duration-300
        ${active ? "text-ivoire" : "text-ivoire/70 hover:text-ivoire"}
      `}
    >
      {name}

      <span
        className={`
          absolute
          bottom-1
          left-0
          h-px
          bg-ivoire
          transition-all duration-300
          ${active ? "w-full" : "w-0 group-hover:w-full"}
        `}
      />
    </Link>
  );
}

const navFormalites: NavLink[] = [navContact];

const mainNavLinks: NavLink[] = [
  ...navBarre,
  ...navFormalites.filter(
    (lien) => !navBarre.some((porte) => porte.href === lien.href)
  ),
];

/* Header */

export function Header() {
  const [open, setOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileExpOpen, setMobileExpOpen] = useState(false);

  const pathname = usePathname();

  const portee = porteeSurFronton(pathname) ?? porteeChrome(pathname);

  const reservationPossible = reservationOuverte(pathname);

  const autresLiens = mainNavLinks.slice(1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const tiroirRef = useRef<HTMLDivElement>(null);

  useFocusTrap(tiroirRef, open, () => setOpen(false));

  const [soiree, setSoiree] = useState<ApiNews | null>(null);
  const [soireeFermee, setSoireeFermee] = useState(false);

  const surAccueil = pathname === "/";

  useEffect(() => {
    if (!surAccueil) return;

    let vivant = true;

    fetchNews()
      .then((news) => {
        const prochaine = prochaineSoiree(news);

        if (!vivant || !prochaine) return;

        try {
          if (
            window.localStorage.getItem(`nubi-soiree-${prochaine.slug}`) ===
            "fermee"
          ) {
            return;
          }
        } catch {
          /* la barre se montre */
        }

        setSoiree(prochaine);
      })
      .catch(() => {
        /* aucune donnée lue : la barre ne se montre pas */
      });

    return () => {
      vivant = false;
    };
  }, [surAccueil]);

  const bandeDeSoiree = soiree !== null && !soireeFermee;

  function fermerBandeDeSoiree() {
    setSoireeFermee(true);

    if (!soiree) return;

    try {
      window.localStorage.setItem(`nubi-soiree-${soiree.slug}`, "fermee");
    } catch {
      /* la fermeture ne tient que la visite */
    }
  }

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
      {/* La barre rose du fronton */}

      {bandeDeSoiree && soiree && (
        <div className="nubi-bande-soiree absolute inset-x-0 top-0 z-[49] flex h-8 w-full items-center gap-3 px-4 md:px-6 lg:px-10">
          <Link
            href={`/events/inscription?soiree=${soiree.slug}`}
            className="group flex min-w-0 flex-1 items-center gap-3"
          >
            <span className="hidden shrink-0 text-[10px] font-medium uppercase tracking-[0.3em] opacity-70 min-[560px]:inline">
              Prochaine soirée
            </span>

            <span className="min-w-0 truncate text-[10px] font-medium uppercase tracking-[0.18em]">
              {soiree.title}
            </span>

            <span className="nubi-bande-soiree-porte ml-auto inline-flex shrink-0 items-center gap-1.5 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em]">
              S&apos;inscrire

              <ArrowRight className="h-2.5 w-2.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </Link>

          <button
            type="button"
            onClick={fermerBandeDeSoiree}
            aria-label="Fermer l'annonce de la soirée"
            className="
              shrink-0
              -mr-1
              inline-flex
              items-center justify-center
              p-1
              transition-opacity duration-300
              hover:opacity-70
            "
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Header spacer */}

      {porteeSurFronton(pathname) === null && (
        <div className={`${portee} h-[88px]`} aria-hidden="true" />
      )}

      {/* Header */}

      <header
        className={`
          ${portee}
          ${portee.includes("nubi-nuit") ? "nubi-verre-nuit" : "nubi-verre-jour"}
          absolute inset-x-0 z-50
          ${bandeDeSoiree ? "top-8" : "top-0"}
          h-[88px]
          transition-colors duration-500
        `}
      >
        <div className="mx-auto flex h-full max-w-[1500px] items-center px-5 md:px-8 lg:px-10">

          {/* Logo */}

          <Link
            href="/"
            aria-label="NUBI — accueil"
            aria-current={pathname === "/" ? "page" : undefined}
            className="group relative flex shrink-0 items-center"
          >

            <Monogramme
              anneau={false}
              className="h-11 w-11 transition-opacity duration-500 group-hover:opacity-70 sm:hidden"
            />

            <Photo
              src="/logo.svg"
              alt="NUBI"
              className="\n hidden h-14 w-14\n object-contain\n [filter:var(--nubi-marque,none)]\n transition-all duration-500\n group-hover:opacity-70\n sm:block\n "
              width={336}
              height={146}
            />

          </Link>

          {/* Desktop */}

          <div className="ml-auto hidden items-center gap-8 min-[1200px]:flex">

            <nav className="flex items-center gap-6">

              {navBarre
                .slice(0, 1)
                .map((link) => (
                  <PorteDeBarre
                    key={link.href}
                    link={link}
                    pathname={pathname}
                  />
                ))}

              {/* Experience */}

              <div className="relative" ref={dropdownRef}>

                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  onMouseEnter={() => setDropdownOpen(true)}
                  className={`
                    group relative
                    flex items-center gap-2
                    py-3
                    text-[12px]
                    font-medium
                    uppercase
                    tracking-[0.2em]
                    transition-colors duration-300
                    ${
                      isExperienceActive
                        ? "text-ivoire"
                        : "text-ivoire/70 hover:text-ivoire"
                    }
                  `}
                >
                  L&apos;Expérience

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
                      bg-ivoire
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
                      mt-3
                      w-[210px]
                      -translate-x-1/2
                      overflow-hidden
                      border
                      border-ivoire/10
                      bg-chrome
                      p-1.5
                      shadow-[0_25px_60px_-24px_rgb(10_10_11/0.28)]
                    "
                  >

                    {/* SMALL LABEL */}

                    <div className="px-3.5 pb-2 pt-2.5">

                      <span className="font-revolve text-[9px] uppercase tracking-[0.26em] text-ivoire/60">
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
                              flex items-center gap-3
                              whitespace-nowrap
                              px-3.5 py-2.5
                              text-[11px]
                              uppercase
                              tracking-[0.1em]
                              transition-all duration-300
                              ${
                                active
                                  ? "text-or"
                                  : "text-ivoire/70 hover:bg-ivoire/[0.04] hover:text-ivoire"
                              }
                            `}
                          >

                            <Icon
                              className={`
                                h-4 w-4
                                ${
                                  active
                                    ? "text-or"
                                    : "text-ivoire/45 group-hover/item:text-or"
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

              {/* Autres portes de la barre */}

              {navBarre
                .slice(1)
                .map((link) => (
                  <PorteDeBarre
                    key={link.href}
                    link={link}
                    pathname={pathname}
                  />
                ))}

            </nav>

            {/* Actions */}

                      {reservationPossible && (
            <div className="ml-1 flex items-center gap-4">

              {/* RESERVER */}

              <Link
                href="/book"
                className="
                  nubi-bouton
                  nubi-bouton-fruste
                  nubi-bouton-ivoire
                  group
                  inline-flex
                  items-center gap-4
                  px-5 py-3
                  text-[11px]
                  font-semibold
                  uppercase
                  tracking-[0.2em]
                "
              >
                Réserver
                <ArrowUpRight
                  className="
                    h-3.5 w-3.5
                    transition-transform duration-300
                    group-hover:-translate-y-0.5 group-hover:translate-x-0.5
                  "
                />
              </Link>

            </div>
            )}
          </div>

          {/* Mobile */}

          <div className="ml-auto flex items-center gap-3 min-[1200px]:hidden">

            {/* MENU */}

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={open}
              className={`
                nubi-bouton
                nubi-bouton-fruste
                inline-flex
                items-center
                justify-center
                p-2.5
                ${surAccueil ? "nubi-bouton-ivoire" : ""}
              `}
            >
              {open ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

          </div>
        </div>

        {/* Mobile menu */}

        {open && (
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={() => setOpen(false)}
            className="nubi-tiroir-fond fixed inset-0 z-[60] min-[1200px]:hidden"
          />
        )}

        {open && (
          <div
            ref={tiroirRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className={`
              nubi-tiroir
              fixed inset-y-0 right-0 z-[62]
              flex w-[min(380px,90vw)] flex-col
              group/t bg-white text-encre data-[nuit=true]:bg-nuit-noire data-[nuit=true]:text-white
              shadow-[-30px_0_70px_-26px_rgb(10_10_11/0.35)]
              min-[1200px]:hidden
            `}
            data-nuit={porteeChrome(pathname).includes("bg-noir")}
          >

            <div className={`flex items-center justify-between px-6 ${bandeDeSoiree ? "pt-[44px]" : ""} h-[88px] shrink-0`}>
              <span
                role="img"
                aria-label="NUBI"
                className="block aspect-[336/146] h-9 bg-brun group-data-[nuit=true]/t:bg-violet-vif"
                style={{
                  WebkitMask: "url(/logo.svg) left center / contain no-repeat",
                  mask: "url(/logo.svg) left center / contain no-repeat",
                }}
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer le menu"
                className="inline-flex h-11 w-11 items-center justify-center border border-encre/15 text-encre transition-colors hover:border-brun hover:text-brun group-data-[nuit=true]/t:border-white/20 group-data-[nuit=true]/t:text-white group-data-[nuit=true]/t:hover:border-violet-vif group-data-[nuit=true]/t:hover:text-violet-vif"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Menu principal" className="flex-1 overflow-y-auto overscroll-contain px-6 py-4">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between border-b border-encre/10 group-data-[nuit=true]/t:border-white/10 py-5 text-[15px] font-medium uppercase tracking-[0.14em] transition-colors ${
                  pathname === "/" ? "text-brun-clair group-data-[nuit=true]/t:text-violet-vif" : "text-encre hover:text-brun-clair group-data-[nuit=true]/t:text-white group-data-[nuit=true]/t:hover:text-violet-vif"
                }`}
              >
                Accueil
              </Link>

              <div className="border-b border-encre/10 group-data-[nuit=true]/t:border-white/10">
                <button
                  type="button"
                  onClick={() => setMobileExpOpen(!mobileExpOpen)}
                  aria-expanded={mobileExpOpen}
                  className="flex w-full items-center justify-between py-5 text-[15px] font-medium uppercase tracking-[0.14em] text-encre transition-colors hover:text-brun-clair group-data-[nuit=true]/t:text-white group-data-[nuit=true]/t:hover:text-violet-vif"
                >
                  L&apos;Expérience
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-300 ${mobileExpOpen ? "rotate-180 text-brun-clair group-data-[nuit=true]/t:text-violet-vif" : ""}`}
                  />
                </button>
                {mobileExpOpen && (
                  <div className="mb-5 ml-1 border-l-2 border-brun-clair/60 group-data-[nuit=true]/t:border-violet-fort pl-5">
                    {experienceLinks.map(({ name, href }) => (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setOpen(false)}
                        className={`block py-3 text-[13px] uppercase tracking-[0.12em] transition-colors ${
                          pathname === href ? "text-brun-clair group-data-[nuit=true]/t:text-violet-vif" : "text-encre/75 hover:text-brun-clair group-data-[nuit=true]/t:text-white/75 group-data-[nuit=true]/t:hover:text-violet-vif"
                        }`}
                      >
                        {name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {autresLiens.map(({ name, href }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between border-b border-encre/10 group-data-[nuit=true]/t:border-white/10 py-5 text-[15px] font-medium uppercase tracking-[0.14em] transition-colors ${
                    pathname === href ? "text-brun-clair group-data-[nuit=true]/t:text-violet-vif" : "text-encre hover:text-brun-clair group-data-[nuit=true]/t:text-white group-data-[nuit=true]/t:hover:text-violet-vif"
                  }`}
                >
                  {name}
                </Link>
              ))}
            </nav>

            <div className="shrink-0 border-t border-encre/10 bg-sable-clair group-data-[nuit=true]/t:border-white/10 group-data-[nuit=true]/t:bg-nuit-violette px-6 pb-8 pt-6">
              {reservationPossible && (
                <Link
                  href="/book"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between bg-brun px-5 py-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-brun-clair group-data-[nuit=true]/t:bg-violet-fort group-data-[nuit=true]/t:hover:bg-violet-vif"
                >
                  Réserver une table
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
