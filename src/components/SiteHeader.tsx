"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Logo from "./Logo";
import SpecularButton from "./ui/SpecularButton";
import { NAV } from "@/lib/content";

export default function SiteHeader() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,border-color] duration-500"
      style={{
        backgroundColor: solid ? "color-mix(in srgb, var(--color-canvas) 92%, transparent)" : "transparent",
        borderBottom: `1px solid ${solid ? "var(--color-line)" : "transparent"}`,
        backdropFilter: solid ? "blur(8px)" : "none",
        WebkitBackdropFilter: solid ? "blur(8px)" : "none",
      }}
    >
      <div className="shell flex h-16 items-center justify-between">
        <Link href="/" aria-label="NUBI, accueil" className="shrink-0">
          <Logo size="sm" withBaseline={false} />
        </Link>

        <nav className="hidden items-center gap-8 text-sm md:flex" aria-label="Sections">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="navlink">
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <SpecularButton href="/reserver" size="sm">
            Réserver
          </SpecularButton>
        </div>

        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] border border-[var(--color-line)] md:hidden"
          aria-expanded={open}
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="relative block h-3 w-4">
            <i
              className="absolute left-0 block h-px w-full bg-ink transition-transform duration-300"
              style={{ top: open ? "6px" : 0, transform: open ? "rotate(45deg)" : "none" }}
            />
            <i
              className="absolute left-0 top-[6px] block h-px w-full bg-ink transition-opacity duration-300"
              style={{ opacity: open ? 0 : 1 }}
            />
            <i
              className="absolute left-0 block h-px w-full bg-ink transition-transform duration-300"
              style={{ top: open ? "6px" : "12px", transform: open ? "rotate(-45deg)" : "none" }}
            />
          </span>
        </button>
      </div>

      {/* Panneau mobile */}
      <div
        className="overflow-hidden border-t bg-canvas transition-[max-height,opacity] duration-500 md:hidden"
        style={{
          maxHeight: open ? 360 : 0,
          opacity: open ? 1 : 0,
          borderColor: open ? "var(--color-line)" : "transparent",
        }}
      >
        <nav className="shell flex flex-col gap-1 py-4" aria-label="Sections mobile">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="border-b border-[var(--color-line)] py-3 text-sm text-ink-soft last:border-0"
            >
              {item.name}
            </Link>
          ))}
          <div className="pt-3">
            <SpecularButton href="/reserver" size="sm" onClick={() => setOpen(false)}>
              Réserver
            </SpecularButton>
          </div>
        </nav>
      </div>
    </header>
  );
}
