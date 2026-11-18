"use client";

import { MapPin, MessageCircle, Phone } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { Cta } from "../components/nubi-ui";
import { Photo } from "@/components/photo";
import { PAGE, BANDE, VERRE, Apparition } from "./commun";

/* ---------- 6. Venir ---------- */

function Ligne({ icone, children }: { icone: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-4 border-t border-black/10 py-4 first:border-t-0 first:pt-0">
      <span className="mt-0.5 text-or">{icone}</span>
      <span className="text-ivoire/85">{children}</span>
    </li>
  );
}

export function Venir() {
  const carte = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`;

  return (
    <section aria-label="Venir au NUBI" className={`${BANDE} pb-28 md:pb-36`}>
      <div className={PAGE}>
        <div className={`grid overflow-hidden lg:grid-cols-2 ${VERRE}`} style={{ borderRadius: 2 }}>
          <div className="relative min-h-[280px]">
            <Photo
              src={NUBI_IMAGES.venirRobeSatin}
              alt="Une invitée en robe satinée sur la terrasse du NUBI"
              className="absolute inset-0 h-full w-full object-cover object-[50%_45%]"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
          <div className="p-8 md:p-12">
            <p className="text-[13px] uppercase tracking-[0.14em] text-or">Venir</p>
            <h2 className="mt-4 font-revolve uppercase leading-[0.95] text-ivoire">
              À ce soir <span className="text-or">au NUBI.</span>
            </h2>

            <ul className="mt-8">
              <Ligne icone={<MapPin className="h-5 w-5" />}>
                {CONTACT.address.district} · {CONTACT.address.street}, {CONTACT.address.city}
              </Ligne>
              <Ligne icone={<Phone className="h-5 w-5" />}>
                <a href={`tel:${CONTACT.phoneDial}`} className="transition-colors hover:text-or">
                  {CONTACT.phoneDisplay}
                </a>
              </Ligne>
              <Ligne icone={<MessageCircle className="h-5 w-5" />}>
                <a
                  href={`https://wa.me/${CONTACT.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-or"
                >
                  Écrire sur WhatsApp
                </a>
              </Ligne>
            </ul>

            <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 border-t border-black/10 pt-6">
              {HOURS.map((h) => (
                <div key={h.days} className="contents">
                  <dt className="text-ivoire/60">{h.days}</dt>
                  <dd className="text-right text-ivoire">{h.time}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Cta href="/book" variant="pleine" size="lg" className="whitespace-nowrap">
                Réserver une table
              </Cta>
              <Cta href={carte} variant="outline" size="lg" newTab>
                Itinéraire
              </Cta>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Bandeaux de conversion ---------- */

const PHOTOS_PRIVATISATION = [
  { src: NUBI_IMAGES.privatisationToastTerrasse, alt: "Quatre amies trinquent autour d'une table de la terrasse", position: "50% 55%" },
  { src: NUBI_IMAGES.privatisationDuoRires, alt: "Un couple rit devant un burger, une pizza et un cocktail", position: "50% 45%" },
  { src: NUBI_IMAGES.privatisationTableMenuFleurs, alt: "Une table d'événement dressée, menu et fleurs", position: "50% 55%" },
  { src: NUBI_IMAGES.privatisationBurgerCuracao, alt: "Un cocktail bleu et un burger au premier plan", position: "50% 75%" },
];

function Diaporama({ images }: { images: { src: string; alt: string; position: string }[] }) {
  const [actif, setActif] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setActif((i) => (i + 1) % images.length), 5000);
    return () => clearInterval(t);
  }, [images.length]);
  return (
    <div className="relative aspect-[4/3] overflow-hidden">
      {images.map((im, i) => (
        <Photo
          key={im.src}
          src={im.src}
          alt={im.alt}
          aria-hidden={i !== actif}
          style={{ objectPosition: im.position }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1500ms] ${i === actif ? "opacity-100" : "opacity-0"}`}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
      ))}
    </div>
  );
}

const OCCASIONS = ["Anniversaire", "Dîner d'entreprise", "Mariage", "Lancement"];

export function Privatisation() {
  return (
    <section aria-label="Privatisation" className="bg-sable-clair">
      <div className={`${PAGE} grid gap-10 py-20 md:grid-cols-12 md:items-center md:gap-16 md:py-28`}>
        <Apparition className="md:col-span-6">
          <Diaporama images={PHOTOS_PRIVATISATION} />
        </Apparition>
        <div className="md:col-span-6">
          <Apparition>
            <p className="text-[13px] uppercase tracking-[0.14em] text-or">Privatisation</p>
            <h2 className="mt-4 text-balance font-revolve uppercase leading-[1] text-ivoire">
              Une soirée à vous, <span className="block text-or">chez nous.</span>
            </h2>
          </Apparition>
          <Apparition delai={200}>
            <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ivoire/85 md:text-lg">
              Une terrasse ou tout le lieu, pour la soirée que vous imaginez. On s&apos;occupe de la carte, de la musique et du service.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {OCCASIONS.map((o) => (
                <li key={o} className="border border-or/60 px-4 py-2 text-[14px] uppercase tracking-[0.12em] text-or">
                  {o}
                </li>
              ))}
            </ul>
          </Apparition>
          <Apparition delai={400}>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Cta href="/privatisation" variant="pleine" size="lg">
                Privatiser le NUBI
              </Cta>
              <Cta href={`https://wa.me/${CONTACT.whatsapp}`} newTab variant="outline" size="lg">
                Écrire sur WhatsApp
              </Cta>
            </div>
          </Apparition>
        </div>
      </div>
    </section>
  );
}

export function ReserverMaintenant() {
  return (
    <section aria-label="Réserver" className="bg-sable-clair">
      <div className={`${PAGE} flex flex-col items-center gap-6 py-20 text-center md:py-24`}>
        <Apparition>
          <h2 className="text-balance font-revolve uppercase leading-[1] text-ivoire">
            Votre table <span className="block text-or">vous attend.</span>
          </h2>
        </Apparition>
        <Apparition delai={200}>
          <p className="max-w-md text-[17px] leading-relaxed text-ivoire/85 md:text-lg">
            Réservation en deux minutes, confirmation par message.
          </p>
        </Apparition>
        <Apparition delai={400}>
          <Cta href="/book" variant="pleine" size="lg">
            Réserver une table
          </Cta>
        </Apparition>
      </div>
    </section>
  );
}

/* ---------- La page ---------- */

const FRISE = `url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22360%22 height=%2276%22 viewBox=%220 0 360 76%22 fill=%22none%22 stroke=%22%238b5e3c%22 stroke-width=%221.1%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M0 38C45 6 90 6 135 38S225 70 270 38S335 10 360 38%22/%3E%3Cpath d=%22M0 38C45 70 90 70 135 38S225 6 270 38S335 66 360 38%22 opacity=%22.45%22/%3E%3Cg transform=%22translate(62 17) rotate(-28)%22%3E%3Cpath d=%22M0 0C8-10 22-12 34-6C22 2 8 6 0 0Z%22/%3E%3Cpath d=%22M2 0 30-5%22/%3E%3C/g%3E%3Cg transform=%22translate(88 15) rotate(22) scale(.7)%22%3E%3Cpath d=%22M0 0C8-10 22-12 34-6C22 2 8 6 0 0Z%22/%3E%3C/g%3E%3Cg transform=%22translate(206 59) rotate(152)%22%3E%3Cpath d=%22M0 0C8-10 22-12 34-6C22 2 8 6 0 0Z%22/%3E%3Cpath d=%22M2 0 30-5%22/%3E%3C/g%3E%3Cg transform=%22translate(180 61) rotate(200) scale(.7)%22%3E%3Cpath d=%22M0 0C8-10 22-12 34-6C22 2 8 6 0 0Z%22/%3E%3C/g%3E%3Cpath d=%22M135 22 151 38 135 54 119 38Z%22/%3E%3Cpath d=%22M135 29 144 38 135 47 126 38Z%22/%3E%3Ccircle cx=%22135%22 cy=%2238%22 r=%221.6%22 fill=%22%238b5e3c%22/%3E%3Ccircle cx=%22104%22 cy=%2238%22 r=%221.8%22 fill=%22%238b5e3c%22/%3E%3Ccircle cx=%22166%22 cy=%2238%22 r=%221.8%22 fill=%22%238b5e3c%22/%3E%3Ccircle cx=%22270%22 cy=%2238%22 r=%226%22/%3E%3Ccircle cx=%22270%22 cy=%2238%22 r=%222%22 fill=%22%238b5e3c%22/%3E%3Cpath d=%22M250 38h-10M290 38h10%22/%3E%3Ccircle cx=%22336%22 cy=%2226%22 r=%221.4%22 fill=%22%238b5e3c%22/%3E%3Ccircle cx=%2224%22 cy=%2250%22 r=%221.4%22 fill=%22%238b5e3c%22/%3E%3Ccircle cx=%22310%22 cy=%2258%22 r=%221.2%22 fill=%22%238b5e3c%22/%3E%3C/svg%3E")`;

export function Frise() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none h-[76px] w-full border-y border-brun-cuir/70"
      style={{ backgroundImage: FRISE, backgroundRepeat: "repeat-x", backgroundPosition: "center" }}
    />
  );
}
