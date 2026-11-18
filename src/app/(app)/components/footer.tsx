"use client";

import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { usePathname } from "next/navigation";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { reservationOuverte } from "@/lib/nubi/chrome";
import { Instagram } from "./marques";
import { Photo } from "@/components/photo";

/* Footer */

export function Footer() {
  const pathname = usePathname();

  if (pathname === "/restaurant" || pathname.startsWith("/restaurant/")) {
    return null;
  }

  const reservationPossible = reservationOuverte(pathname);

  const nuit =
    pathname === "/club" ||
    pathname.startsWith("/club/");

  const surface = nuit
    ? "bg-nuit-bleue text-white/80 border-white/[0.08]"
    : "bg-white text-encre/75 border-encre/10";

  const titre = "nubi-pied-titre";
  const corps = nuit ? "text-white/75" : "text-encre/70";
  const fort = nuit ? "text-white/95" : "text-encre";
  const faible = nuit ? "text-white/30" : "text-encre/30";
  const muet = nuit ? "text-white/60" : "text-encre/55";
  const survol = nuit ? "hover:text-white" : "hover:text-encre";

  return (
    <footer
      className={`
        relative overflow-hidden
        ${surface}
        border-t
        px-6 pb-14
        md:px-12 md:pb-18
        ${nuit ? "pt-16 md:pt-24 lg:pt-28" : ""}
      `}
    >

      <div className={`relative mx-auto max-w-[1400px] ${nuit ? "" : "pt-16 md:pt-20"}`}>

        {/* Top */}

        <div
          className={`
            grid gap-12
            relative pb-14
            after:pointer-events-none after:absolute after:bottom-0 after:left-1/2 after:h-px after:w-screen after:-translate-x-1/2
            ${nuit ? "after:bg-white/[0.08]" : "after:bg-encre/10"}
            text-center
            sm:grid-cols-2 sm:text-left
            lg:grid-cols-[1.5fr_0.9fr_0.9fr] lg:gap-20 lg:pb-16
          `}
        >

          {/* Brand */}

          <div className="flex h-full flex-col items-center sm:col-span-2 sm:items-start lg:col-span-1">
            <Link
              href="/"
              className="
                inline-block
                transition-opacity
                hover:opacity-80
              "
            >
              {nuit ? (
                <Photo
                  src="/logo.svg"
                  alt="NUBI"
                  className="h-14 w-auto object-contain brightness-0 invert md:h-22"
                  width={336}
                  height={146}
                />
              ) : (
                <span
                  role="img"
                  aria-label="NUBI"
                  className="block aspect-[336/146] h-14 bg-brun md:h-22"
                  style={{
                    WebkitMask: "url(/logo.svg) center / contain no-repeat",
                    mask: "url(/logo.svg) center / contain no-repeat",
                  }}
                />
              )}
            </Link>

            <div
              className={`
                mt-6
                flex items-center justify-center gap-3
                text-[12.5px]
                font-medium
                uppercase
                tracking-[0.14em]
                ${corps}
                sm:mt-auto sm:justify-start sm:pt-8
                md:text-[13.5px]
              `}
            >
              <MapPin className={`h-4 w-4 ${titre}`} />
              Route des Pêches · Cotonou, Bénin
            </div>
          </div>

          {/* Horaires */}

          <div>
            <h2
              className={`
                text-[12px]
                font-semibold
                uppercase
                tracking-[0.14em]
                ${titre}
                md:text-[13px]
              `}
            >
              Horaires
            </h2>

            <div
              className={`
                mt-5
                flex flex-col gap-3.5
                text-[13.5px]
                leading-6
                tracking-[0.02em]
                ${corps}
                md:text-[14.5px]
              `}
            >
              {HOURS.map((slot) => (
                <span key={slot.days} className="flex flex-wrap justify-center gap-x-2 sm:justify-start">
                  <span>{slot.days}</span>
                  <span className={faible}>·</span>
                  <span className={`tabular-nums ${fort}`}>{slot.time}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Contact */}

          <div>
            <h2
              className={`
                text-[12px]
                font-semibold
                uppercase
                tracking-[0.14em]
                ${titre}
                md:text-[13px]
              `}
            >
              Nous trouver
            </h2>

            <div
              className={`
                mt-5
                flex flex-col gap-3.5
                text-[13.5px]
                leading-6
                tracking-[0.02em]
                ${corps}
                md:text-[14.5px]
              `}
            >
              <a
                href="tel:+2290167210332"
                className={`transition-colors ${survol}`}
              >
                +229 01 67 21 03 32
              </a>

              <Link
                href="/contact"
                className={`transition-colors ${survol}`}
              >
                Nous contacter
              </Link>

              <a
                href="https://maps.app.goo.gl/nJ54KJcjX5c4ETrYA"
                target="_blank"
                rel="noopener noreferrer"
                className={`
                  flex items-center justify-center gap-2
                  transition-colors ${survol}
                  sm:justify-start
                `}
              >
                <MapPin className={`h-4 w-4 shrink-0 ${titre}`} />
                Itinéraire
              </a>

              <a
                href={CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram NUBI"
                className={`
                  mt-1
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  transition-colors ${survol}
                  sm:justify-start
                `}
              >
                <Instagram className={`h-4 w-4 ${titre}`} />
                Instagram
              </a>
            </div>
          </div>

        </div>

        {/* Bottom */}

        <div
          className={`
            flex flex-col items-center gap-4 text-center
            pt-8 sm:pt-10
            text-[12px]
            uppercase
            tracking-[0.14em]
            ${muet}
            sm:flex-row
            sm:items-center
            sm:justify-start
            sm:gap-10
            lg:justify-between
            md:text-[12.5px]
          `}
        >
          <div className="flex flex-col items-center gap-2.5 sm:w-auto sm:flex-row sm:gap-3.5">
            <span className="text-balance">
              © 2026 <span className={fort}>NUBI</span> Bar & Restaurant. Tous droits réservés.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 pr-0 text-[12px] md:pr-16 md:text-[13px]">
            <Link
              href="/contact"
              className={`transition-colors ${survol}`}
            >
              Contact
            </Link>

            {reservationPossible && (
            <Link
              href="/book"
              className={`
                flex items-center gap-2
                ${titre}
                transition-colors ${survol}
              `}
            >
              Réserver
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            )}
          </div>
        </div>

      </div>
    </footer>
  );
}
