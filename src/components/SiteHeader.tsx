"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import CardNav from "./ui/CardNav";
import SpecularButton from "./ui/SpecularButton";
import { NAV, NAV_CARDS } from "@/lib/content";

/* Deux navigation, jamais trois :
   — à plat sur desktop (≥ 768 px),
   — en cartes qui se déploient sur mobile et tablette.
   Le panneau mobile à plat d'origine a été retiré au profit des cartes. */
export default function SiteHeader() {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-500"
      style={{
        backgroundColor: solid
          ? "color-mix(in srgb, var(--color-canvas) 92%, transparent)"
          : "transparent",
        borderBottom: `1px solid ${solid ? "var(--color-line)" : "transparent"}`,
        backdropFilter: solid ? "blur(8px)" : "none",
        WebkitBackdropFilter: solid ? "blur(8px)" : "none",
      }}
    >
      <div className="shell hidden h-16 items-center justify-between md:flex">
        <Link href="/" aria-label="NUBI, accueil" className="shrink-0">
          <Logo size="sm" withBaseline={false} />
        </Link>

        <nav className="flex items-center gap-8 text-sm" aria-label="Sections">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="navlink">
              {item.name}
            </Link>
          ))}
        </nav>

        <SpecularButton href="/reserver" size="sm">
          Réserver
        </SpecularButton>
      </div>

      <div className="shell py-2 md:hidden">
        <CardNav
          items={NAV_CARDS}
          logo={<Logo size="sm" withBaseline={false} />}
          baseColor="var(--color-surface)"
          menuColor="var(--color-ink)"
        />
      </div>
    </header>
  );
}
