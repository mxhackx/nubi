"use client";

/* =========================================================
   NAV À CARTES — mobile et tablette seulement

   Une barre de 64 px : le hamburger à gauche, le lockup au
   centre. Au toucher, la barre descend et trois cartes se
   posent en cascade. Le geste est tenu par GSAP (hauteur +
   stagger), la mesure du contenu se refait au redimensionnement.

   Au-delà de 768 px, ce composant n'est pas monté : la header
   garde ses liens à plat.
========================================================= */

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import "./CardNav.css";

/* useLayoutEffect avertit en rendu serveur : on ne le garde qu'au client. */
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type CardNavLink = {
  label: string;
  href: string;
  external?: boolean;
  /** Une entrée encore fermée au public : la page existe, elle annonce. */
  soon?: boolean;
};
export type CardNavItem = {
  label: string;
  href: string;
  bgColor: string;
  textColor: string;
  links: CardNavLink[];
};

type CardNavProps = {
  items: CardNavItem[];
  logo: React.ReactNode;
  /** Hauteur de la barre fermée, en px. */
  barHeight?: number;
  ease?: string;
  baseColor?: string;
  menuColor?: string;
  /** Le chemin de la page affichée, pour souligner l'entrée courante.
      Passé d'en haut : ce composant n'a rien à savoir de « next/navigation ». */
  currentPath?: string;
};

/* L'entrée courante est celle de sa route, ou d'une page fille :
   « /events/nubi-sunset » tient « Événements » allumé. Une ancre
   ("/#lieu") ne désigne jamais la page où l'on est : elle mène à une
   section d'une autre page, et les trois surlignées d'un coup sur
   l'accueil ne diraient plus rien. */
function estCourante(href: string, currentPath: string) {
  if (href.includes("#") || href.includes(":")) return false;
  return currentPath === href || currentPath.startsWith(`${href}/`);
}

const Arrow = () => (
  <svg className="card-nav-link-icon" width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
    <path
      d="M2 10L10 2M10 2H4.6M10 2v5.4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function NavAnchor({
  link,
  onNavigate,
  className,
  active,
}: {
  link: CardNavLink;
  onNavigate?: () => void;
  className: string;
  active?: boolean;
}) {
  const content = (
    <>
      <Arrow />
      {link.label}
      {link.soon && <span className="card-nav-soon">Bientôt</span>}
    </>
  );
  const courant = active
    ? { "data-active": "true", "aria-current": "page" as const }
    : {};
  if (link.external) {
    return (
      <a className={className} href={link.href} target="_blank" rel="noreferrer" onClick={onNavigate} {...courant}>
        {content}
      </a>
    );
  }
  if (link.href.startsWith("/")) {
    return (
      <Link className={className} href={link.href} onClick={onNavigate} {...courant}>
        {content}
      </Link>
    );
  }
  return (
    <a className={className} href={link.href} onClick={onNavigate} {...courant}>
      {content}
    </a>
  );
}

export default function CardNav({
  items,
  logo,
  barHeight = 64,
  ease = "power3.out",
  baseColor = "var(--color-canvas)",
  menuColor = "var(--color-ink)",
  currentPath,
}: CardNavProps) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const openRef = useRef(open);

  /* La ref de service se remplit dans un effet, jamais au rendu. */
  useIsoLayoutEffect(() => {
    openRef.current = open;
  });

  const contentHeight = () => {
    const navEl = navRef.current;
    if (!navEl) return barHeight + 200;
    const inner = navEl.querySelector<HTMLElement>(".card-nav-content");
    if (!inner) return barHeight + 200;

    /* On sort le panneau de l'équation le temps de mesurer sa hauteur réelle. */
    const { visibility, pointerEvents, position, height } = inner.style;
    inner.style.visibility = "visible";
    inner.style.pointerEvents = "auto";
    inner.style.position = "static";
    inner.style.height = "auto";
    const measured = inner.scrollHeight;
    inner.style.visibility = visibility;
    inner.style.pointerEvents = pointerEvents;
    inner.style.position = position;
    inner.style.height = height;

    return barHeight + measured + 16;
  };

  const buildTimeline = () => {
    const navEl = navRef.current;
    if (!navEl) return null;
    const cards = cardsRef.current.filter((el): el is HTMLDivElement => Boolean(el));

    gsap.set(navEl, { height: barHeight, overflow: "hidden" });
    gsap.set(cards, { y: 46, opacity: 0 });

    const tl = gsap.timeline({ paused: true });
    tl.to(navEl, { height: contentHeight, duration: 0.4, ease });
    tl.to(cards, { y: 0, opacity: 1, duration: 0.4, ease, stagger: 0.07 }, "-=0.1");
    return tl;
  };

  useIsoLayoutEffect(() => {
    const tl = buildTimeline();
    tlRef.current = tl;
    return () => {
      tl?.kill();
      if (tlRef.current === tl) tlRef.current = null;
    };
  }, [ease, items, barHeight]);

  /* Au redimensionnement, la hauteur mesurée change : on reconstruit la
     timeline en la figeant à son terme si le menu est déjà ouvert. */
  useIsoLayoutEffect(() => {
    const onResize = () => {
      const tl = tlRef.current;
      if (!tl) return;
      if (openRef.current) {
        gsap.set(navRef.current, { height: contentHeight() });
        tl.kill();
        const next = buildTimeline();
        if (next) {
          next.progress(1);
          tlRef.current = next;
        }
      } else {
        tl.kill();
        tlRef.current = buildTimeline();
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const close = () => {
    const tl = tlRef.current;
    if (!tl) {
      setOpen(false);
      setExpanded(false);
      return;
    }
    setOpen(false);
    tl.eventCallback("onReverseComplete", () => setExpanded(false));
    tl.reverse();
  };

  const toggle = () => {
    const tl = tlRef.current;
    if (!tl) return;
    if (!expanded) {
      setOpen(true);
      setExpanded(true);
      tl.play(0);
    } else {
      close();
    }
  };

  return (
    <nav
      ref={navRef}
      className="card-nav"
      data-open={expanded || undefined}
      style={{ backgroundColor: baseColor }}
      aria-label="Menu mobile"
    >
      <div className="card-nav-top">
        <button
          type="button"
          className="card-nav-burger"
          data-open={open || undefined}
          aria-expanded={open}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={toggle}
          style={{ color: menuColor }}
        >
          <span className="card-nav-burger-line" />
          <span className="card-nav-burger-line" />
        </button>

        <Link href="/" className="card-nav-logo" aria-label="NUBI, accueil">
          {logo}
        </Link>
      </div>

      <div className="card-nav-content" aria-hidden={!expanded}>
        {items.slice(0, 3).map((item, index) => (
          <div
            key={item.label}
            ref={(el) => {
              cardsRef.current[index] = el;
            }}
            className="card-nav-card"
            style={{ backgroundColor: item.bgColor, color: item.textColor }}
          >
            <NavAnchor
              link={{ label: item.label, href: item.href }}
              onNavigate={close}
              className="card-nav-card-label"
              active={currentPath !== undefined && estCourante(item.href, currentPath)}
            />
            <div className="card-nav-card-links">
              {item.links.map((link) => (
                <NavAnchor
                  key={link.label}
                  link={link}
                  onNavigate={close}
                  className={`card-nav-link${link.soon ? " card-nav-link-soon" : ""}`}
                  active={currentPath !== undefined && estCourante(link.href, currentPath)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </nav>
  );
}
