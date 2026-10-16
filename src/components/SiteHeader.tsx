"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarPlus,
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
import Bouton from "./ui/Bouton";
import { NAV, NAV_MAISON, ROUTES, SPACES, type NavItem, type Sol } from "@/lib/content";

/* =========================================================
   EN-TÊTE — la barre du haut, sous le sol de la page

   L'architecture vient de nubi : le lockup à gauche, deux déroulants —
   « L'Expérience » sur les trois univers, « La maison » sur À propos et
   Contact, ces deux pages-là tenant dans le même compartiment —, trois
   entrées à plat, « Privatisation » et « Réserver » en actions à droite.
   L'implantation et la matière viennent de booking-app : un panneau posé
   sur la page plutôt que suspendu dans le noir, et une glace toujours
   floutée. Les entrées, elles, se lisent en bas de casse — les capitales
   espacées restent aux surtitres, aux étiquettes et aux plaques.

   Le bandeau n'a pas de couleur qui soit la sienne : il reçoit le `fond`
   de la page, « jour » ou « nuit », et porte la matière correspondante —
   le blanc de la maison ou l'encre de la nuit, avec ses filets, son
   survol et sa couleur de lieu. Tout passe par les variables de `.barre`
   et `.barre-nuit` (globals.css) ; ce fichier-là ne connaît que le nom de
   la variable. La page de nuit, qui s'ouvre plein cadre, n'a donc plus
   besoin d'être reconnue par son chemin : c'est elle qui le dit.

   Deux navigation, jamais trois : à plat au-dessus de 1120 px, en tiroir en
   dessous — le panneau entre par la droite, la page derrière passe sous une
   nappe d'encre floutée, et la réservation reste collée au bas du tiroir.
   Le panneau de cartes animées du remake reste disponible
   (components/ui/CardNav) mais la page blanche demande une liste simple,
   lisible d'un coup d'œil.
========================================================= */

const ICONES_NAV: Record<string, React.ComponentType<{ className?: string }>> = {
  "/": HomeIcon,
  "/terrasse": Sun,
  "/restaurant": Utensils,
  "/club": Music2,
  "/carte": Wine,
  "/blog": BookOpen,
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

const TITRES_GROUPE = {
  univers: "L'Expérience",
  maison: "La maison",
} as const;

export default function SiteHeader({
  fond = "jour",
  portraitNuit = false,
}: {
  fond?: Sol;
  /** La page s'ouvre-t-elle sur une photo plein cadre en portrait ? Voir
      `nuit` plus bas : la barre y prend le sol nuit tant que son voile n'est
      pas venu. */
  portraitNuit?: boolean;
}) {
  const [solid, setSolid] = useState(false);
  /* Un seul déroulant ouvert à la fois : « L'Expérience » et « La maison »
     partagent la mécanique, pas l'état. */
  const [groupeOuvert, setGroupeOuvert] = useState<"univers" | "maison" | null>(null);
  const [mobileOuvert, setMobileOuvert] = useState(false);
  const [etroit, setEtroit] = useState(false);
  const pathname = usePathname();
  const deriveRef = useRef<HTMLDivElement>(null);

  /* Le sol que déclare la page — « nuit » sur la boîte, « jour » ailleurs. */
  const solPage = fond === "nuit";

  /* L'accueil, en portrait, commande la photo de la maison comme fond du
     premier écran : le bandeau y reste transparent jusqu'au premier
     défilement, et ses lettres d'encre disparaissaient dessus. Tant que le
     voile n'est pas venu, la barre prend donc le sol de la nuit — crème,
     filets crème, logo lueur — et le rend à 1024 px, là où la photo reprend
     sa colonne de droite et le blanc sa place. */
  const nuit = solPage || (portraitNuit && etroit && !solid);

  /* Le voile, lui, ne dépend que du sol déclaré : sur l'accueil en portrait la
     barre reste transparente sur la photo, ce sont les lettres qui changent de
     matière, pas le fond. Sur la nuit, le bandeau se pose déjà plein : un voile
     transparent n'y ajouterait rien — il ne resterait que les lettres, sans
     assise. */
  const bandeauPlein = solid || solPage;

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!portraitNuit) return;
    const media = window.matchMedia("(max-width: 1023.98px)");
    const maj = () => setEtroit(media.matches);
    maj();
    media.addEventListener("change", maj);
    return () => media.removeEventListener("change", maj);
  }, [portraitNuit]);

  /* Le panneau se referme dès que l'on clique hors de lui, que l'on change
     de page, ou que la fenêtre grandit : un déroulant ouvert ne doit jamais
     survivre à la navigation. */
  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (deriveRef.current && !deriveRef.current.contains(event.target as Node)) {
        setGroupeOuvert(null);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  /* Le tiroir occupe toute la hauteur : la page derrière ne défile plus
     pendant qu'on parcourt les entrées, et Échap le referme. Le défilement
     est rendu à sa valeur d'avant à la fermeture, jamais forcé. Repasser
     au-dessus de 1120 px le referme aussi : le bouton n'existe plus à cette
     taille, et un tiroir fermé dans le noir empêcherait de scroller. */
  useEffect(() => {
    if (!mobileOuvert) return;

    const body = document.body;
    const valeurPrecedente = body.style.overflow;
    body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOuvert(false);
    };
    const large = window.matchMedia("(min-width: 1120px)");
    const onResize = () => {
      if (large.matches) setMobileOuvert(false);
    };

    document.addEventListener("keydown", onKeyDown);
    large.addEventListener("change", onResize);

    return () => {
      body.style.overflow = valeurPrecedente;
      document.removeEventListener("keydown", onKeyDown);
      large.removeEventListener("change", onResize);
    };
  }, [mobileOuvert]);

  /* Le changement de page referme tout : un déroulant ouvert ne survit pas à
     la navigation, et le panneau mobile non plus. Rien n'est passé par un
     effet — l'ajustement se fait pendant le rendu, la frame d'après étant
     déjà payée par le changement de route. */
  const [chemin, setChemin] = useState(pathname);
  if (chemin !== pathname) {
    setChemin(pathname);
    setGroupeOuvert(null);
    setMobileOuvert(false);
  }

  /* Les deux groupes se reconnaissent aux routes qu'ils ouvrent : la barre
     du haut se teint dès qu'on est sur l'une d'elles. La privatisation, qui
     n'est plus dans la liste à plat, se reconnaît de même dans le bloc de
     droite. */
  const groupeActif = {
    univers: SPACES.some((space) => surRoute(pathname, space.route)),
    maison: NAV_MAISON.some((maison) => surRoute(pathname, maison.href)),
  };
  const privatisationActive = surRoute(pathname, "/privatisation");

  const entree = (item: NavItem) => {
    if ("group" in item) {
      const groupe = item.group;
      const ouvert = groupeOuvert === groupe;

      /* Les lignes viennent des mêmes listes que le reste du site : les
         univers se déduisent de SPACES, la maison de NAV_MAISON. */
      const lignes =
        groupe === "univers"
          ? SPACES.map((space) => ({
              href: space.route,
              name: space.name,
              actif: surRoute(pathname, space.route),
              soon: space.status === "soon",
            }))
          : NAV_MAISON.map((maison) => ({
              href: maison.href,
              name: maison.name,
              actif: surRoute(pathname, maison.href),
              soon: false,
            }));

      return (
        <div key={groupe} className="relative" ref={ouvert ? deriveRef : undefined}>
          <button
            type="button"
            onClick={() => setGroupeOuvert(ouvert ? null : groupe)}
            onMouseEnter={() => setGroupeOuvert(groupe)}
            aria-expanded={ouvert}
            /* La couleur du groupe ouvert passe par le style, pas par une
               classe : `.navlink` est écrit hors couche et passerait donc
               devant toute utilitaire de couleur — le titre du groupe actif
               n'a jamais pris la couleur du lieu tant qu'il était écrit en
               `text-wine-deep`. */
            style={groupeActif[groupe] ? { color: "var(--barre-actif)" } : undefined}
            className="navlink flex items-center gap-2 text-[0.8125rem] font-medium"
          >
            {TITRES_GROUPE[groupe]}
            <ChevronDown
              className={`h-3 w-3 transition-transform duration-300 ${
                ouvert ? "rotate-180" : ""
              }`}
            />
          </button>

          {ouvert && (
            <div
              onMouseLeave={() => setGroupeOuvert(null)}
              className="absolute left-1/2 top-full w-72 -translate-x-1/2 pt-4"
            >
              <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--barre-filet)] bg-[var(--barre-panneau)] shadow-[var(--barre-ombre)]">
                <p className="border-b border-[var(--barre-filet)] px-5 py-3 text-[0.625rem] uppercase tracking-[0.24em] text-[var(--barre-texte-eteint)]">
                  {groupe === "univers" ? (
                    <>
                      Les univers <span className="marque text-[var(--barre-texte)]">NUBI</span>
                    </>
                  ) : (
                    "La maison et ses hôtes"
                  )}
                </p>

                {lignes.map((ligne) => {
                  const Icone = ICONES_NAV[ligne.href] ?? MapPin;

                  return (
                    <Link
                      key={ligne.href}
                      href={ligne.href}
                      className={`group flex items-center gap-4 border-b border-[var(--barre-filet)] px-5 py-4 text-[0.8125rem] transition-colors duration-300 last:border-b-0 hover:bg-[var(--barre-survol)] ${
                        ligne.actif
                          ? "text-[var(--barre-actif)]"
                          : "text-[var(--barre-texte-eteint)] hover:text-[var(--barre-texte)]"
                      }`}
                    >
                      <Icone className="h-4 w-4 shrink-0" />
                      <span className="min-w-0 flex-1">{ligne.name}</span>
                      {ligne.soon && (
                        <span className="text-[0.5625rem] tracking-[0.12em] text-[var(--barre-actif)]">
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

    /* La casse suit celle de la maison : les entrées de la barre se lisent
       comme des mots, pas comme une devise. Les surtitres et les étiquettes
       restent en capitales espacées — c'est là que le traitement a du sens. */
    return (
      <Link
        key={item.href}
        href={item.href}
        className="navlink text-[0.8125rem] font-medium"
        aria-current={actif ? "page" : undefined}
        data-active={actif ? "true" : undefined}
      >
        {item.name}
      </Link>
    );
  };

  return (
    <header className={`barre ${nuit ? "barre-nuit" : ""} fixed inset-x-0 top-0 z-50 h-20`}>
      {/* Le fond du bandeau se pose sur une couche distincte, jamais sur
          l'en-tête lui-même : un `backdrop-filter` sur l'en-tête en fait le
          conteneur de tout descendant `fixed`. Le panneau, lui, se cherchait
          alors une viewport de 80 px — c'est de là que venait le « ça ne
          s'affiche pas parfois », dès que la page avait défilé.

          Le flou, lui, ne s'éteint plus : la barre est une glace dépolie dès
          la première ligne. Ce qui roule derrière elle se déforme sous son
          trait de bord. Seule l'assiette — 72 % de sol, pas 92 % — et son
          filet attendent le premier défilement. */}
      <span
        aria-hidden="true"
        className="absolute inset-0 border-b transition-colors duration-500"
        style={{
          backgroundColor: bandeauPlein ? "var(--barre-fond)" : "transparent",
          borderColor: bandeauPlein ? "var(--barre-filet)" : "transparent",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
      />

      {/* Plein cadre : la barre ne se borne plus au gabarit des pages. Ses
          lettres touchent les bords d'un grand écran, et son rembourrage est
          celui du gabarit — `clamp(1.5rem, 4vw, 2.5rem)` — pour que le
          passage de l'une à l'autre ne se voie pas. */}
      <div className="relative flex h-full w-full items-center justify-between gap-8 px-[clamp(1.5rem,4vw,2.5rem)]">
        <Link href="/" aria-label="NUBI, accueil" className="shrink-0">
          <Logo size="sm" withBaseline={false} ton={nuit ? "nuit" : "jour"} />
        </Link>

        <nav
          className="hidden items-center gap-7 min-[1120px]:flex"
          aria-label="Sections"
        >
          {NAV.map(entree)}
        </nav>

        {/* Le bloc de droite tient les deux gestes du visiteur : la
            privatisation en lien nu, la réservation en plaque. Elles montent
            et descendent ensemble au seuil de 1120 px — dessous, le tiroir
            les reprend l'une et l'autre. */}
        <div className="flex items-center gap-5">
          <Link
            href="/privatisation"
            className="navlink hidden text-[0.8125rem] font-medium min-[1120px]:inline-flex"
            aria-current={privatisationActive ? "page" : undefined}
            data-active={privatisationActive ? "true" : undefined}
          >
            Privatisation
          </Link>

          <Bouton
            href="/book"
            taille="sm"
            fond={nuit ? "sombre" : "clair"}
            className="hidden min-[1120px]:inline-flex"
          >
            Réserver
          </Bouton>

          <button
            type="button"
            onClick={() => setMobileOuvert((ouvert) => !ouvert)}
            aria-label={mobileOuvert ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileOuvert}
            className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--barre-filet)] p-2.5 text-[var(--barre-texte)] transition-colors duration-200 hover:bg-[var(--barre-survol)] min-[1120px]:hidden"
          >
            {mobileOuvert ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* La nappe : le reste de la page passe sous un voile d'encre flouté.
          Elle est rendée même menu fermé — c'est là que se joue le
          glissement —, et `inert` la retire de la tabulation. Sur la nuit,
          le voile se densifie : à 30 % d'encre sur encre, la page derrière
          ne se retirait pas. */}
      <div
        aria-hidden="true"
        inert={!mobileOuvert}
        onClick={() => setMobileOuvert(false)}
        className={`fixed inset-0 z-40 bg-[var(--barre-nappe)] backdrop-blur-[6px] transition-opacity duration-500 ease-[var(--ease-nubi)] min-[1120px]:hidden ${
          mobileOuvert ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Le tiroir : il entre par la droite, comme partout ailleurs sur la
          maison. La liste reste la même — les entrées de `ROUTES`, sans
          « Réserver », qui est déjà collée au bas du panneau —, mais elle
          s'est dépouillée de ses icônes : à 390 px, un pictogramme de 16 px
          devant un libellé de 17 px ne disait rien que le libellé ne dise
          déjà, et il décalait la colonne de texte.
          Le fond est une glace, pas une plaque : 72 % de page et un flou
          derrière, comme un panneau d'atelier posé sur la vitre. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        inert={!mobileOuvert}
        className={`fixed inset-y-0 right-0 z-50 flex w-[min(88vw,380px)] flex-col border-l border-[var(--barre-filet)] bg-[var(--barre-tiroir)] text-[var(--barre-texte)] shadow-[var(--shadow-tiroir)] backdrop-blur-2xl backdrop-saturate-[1.6] transition-transform duration-500 ease-[var(--ease-nubi)] min-[1120px]:hidden ${
          mobileOuvert ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--barre-filet)] px-6 py-5">
          <span className={nuit ? "eyebrow-nuit" : "eyebrow"}>Menu</span>
          <button
            type="button"
            onClick={() => setMobileOuvert(false)}
            aria-label="Fermer le menu"
            className="inline-flex items-center justify-center rounded-[var(--radius-control)] border border-[var(--barre-filet)] p-2 text-[var(--barre-texte)] transition-colors duration-200 hover:bg-[var(--barre-survol)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain" aria-label="Sections">
          <ul className="divide-y divide-[var(--barre-filet)] border-b border-[var(--barre-filet)]">
            {ROUTES.filter((route) => route.href !== "/book").map((route) => {
              const actif = surRoute(pathname, route.href);

              return (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    onClick={() => setMobileOuvert(false)}
                    className={`flex items-center gap-4 px-6 py-4 transition-colors duration-300 ${
                      actif
                        ? "bg-[var(--barre-survol)] text-[var(--barre-actif)]"
                        : "text-[var(--barre-texte)] hover:bg-[var(--barre-survol)]"
                    }`}
                    aria-current={actif ? "page" : undefined}
                  >
                    <span className="min-w-0 flex-1 text-[1.0625rem] leading-tight">
                      {route.name}
                    </span>
                    {actif && (
                      <span className="text-[0.5625rem] uppercase tracking-[0.16em] text-[var(--barre-actif)]">
                        Ici
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="shrink-0 border-t border-[var(--barre-filet)] px-6 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {/* L'action se retourne avec le sol : assiette d'encre et lettres
              crème le jour, assiette crème et lettres d'encre la nuit — un
              bloc violet sur du violet n'aurait rien dit du tout. */}
          <Link
            href="/book"
            onClick={() => setMobileOuvert(false)}
            className="flex items-center justify-between gap-4 rounded-[var(--radius-control)] bg-[var(--barre-texte)] px-5 py-4 text-[0.6875rem] font-medium uppercase tracking-[0.25em] text-[var(--barre-panneau)]"
          >
            Réserver une table
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
