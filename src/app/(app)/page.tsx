"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { NUBI_VIDEO_HERO, NUBI_VIDEO_HERO_AFFICHE } from "@/lib/nubi/media";
import { surInscription } from "@/lib/nubi/inscriptions";
import { CONTACT, HOURS } from "@/lib/nubi/brand";
import { Cta } from "./components/nubi-ui";
import { Vagues } from "@/components/vagues";
import {
  fetchNews,
  fetchReviews,
  sendReviewMessage,
  type ApiNews,
  type ApiReview,
} from "@/lib/nubi/api";

/* =========================================================
   L'ACCUEIL — refonte du 2026-11-05
   Une seule grammaire pour toute la page : même largeur, même rythme
   vertical, même en-tête de section (étiquette, titre, texte, lien), même
   verre dépoli. Le film se fond dans le fond de nuit au lieu de s'arrêter
   net. Ordre : le film → une soirée en trois temps → le programme → la
   galerie → les avis → venir.
   Version précédente : `page.tsx.avant-refonte-accueil-05-11`.
========================================================= */

const TIME_ZONE = "Africa/Porto-Novo";
const PAGE = "mx-auto w-full max-w-[1400px] px-6 md:px-12";
const BANDE = "py-20 md:py-28";
const VERRE = "border border-black/10 bg-white";

/* ---------- En-tête commun à toutes les sections ---------- */

function EnTete({
  etiquette,
  titre,
  accent,
  texte,
  lien,
}: {
  etiquette: string;
  titre: string;
  accent: string;
  texte?: string;
  lien?: { href: string; label: string };
}) {
  return (
    <header className="mb-12 grid gap-6 md:mb-16 md:grid-cols-12 md:items-end">
      <div className="md:col-span-7">
        <p className="text-[13px] uppercase tracking-[0.3em] text-or">{etiquette}</p>
        <h2 className="mt-4 text-balance font-revolve uppercase leading-[1] text-ivoire">
          {titre} <span className="block text-or">{accent}</span>
        </h2>
      </div>
      {texte || lien ? (
        <div className="md:col-span-5 md:justify-self-end">
          {texte ? <p className="max-w-md border-l-2 border-or pl-5 text-left text-[17px] leading-relaxed text-ivoire/85 md:text-lg">{texte}</p> : null}
          {lien ? (
            <Link
              href={lien.href}
              className="group mt-5 inline-flex items-center gap-2 text-[13px] uppercase tracking-[0.2em] text-ivoire transition-colors hover:text-or"
            >
              {lien.label}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}

/* ---------- Ce soir : ouvert ou fermé, au jour de Cotonou ---------- */

const JOUR_A_COTONOU = new Intl.DateTimeFormat("fr-FR", { timeZone: TIME_ZONE, weekday: "long" });
const lireLeSoir = () => (JOUR_A_COTONOU.format(Date.now()) === "lundi" ? "ferme" : "ouvert");
const sAbonner = () => () => {};

function useCeSoir() {
  return useSyncExternalStore(sAbonner, lireLeSoir, () => "inconnu");
}

/* ---------- 1. Le film ---------- */

function Fronton() {
  const soir = useCeSoir();
  const statut =
    soir === "ferme"
      ? "Fermé ce soir · réouverture mardi dès 18:00"
      : soir === "ouvert"
        ? "Ouvert ce soir dès 18:00"
        : "Du mardi au dimanche, dès 18:00";

  return (
    <section data-nubi-chrome="fronton" className="nubi-fronton-blanc nubi-nuit relative min-h-dvh overflow-hidden text-ivoire">
      {/* Le film s'arrête net sur le blanc : aucun dégradé (demande du 2026-11-05). */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
      >
        <img src={NUBI_VIDEO_HERO_AFFICHE} alt="" className="absolute inset-0 h-full w-full object-cover" />
        {NUBI_VIDEO_HERO ? (
          <video
            className="absolute inset-0 h-full w-full object-cover object-[54%_46%] md:object-center"
            poster={NUBI_VIDEO_HERO_AFFICHE}
            muted
            autoPlay
            loop
            playsInline
            tabIndex={-1}
            disablePictureInPicture
          >
            <source src={NUBI_VIDEO_HERO} type="video/mp4" />
          </video>
        ) : null}
        <div className="absolute inset-0 bg-[rgb(10_8_16/0.35)]" />
      </div>

      {/* Le bas du film vire au brun de la première vague (#311e17) : pas de
          coupe entre le hero et la frise. Le dégradé ne sert que cette
          jonction ; vers le blanc, la transition reste étagée. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#311e17] md:h-56"
      />

      <div className={`${PAGE} relative z-10 flex min-h-dvh flex-col items-center justify-center pb-24 pt-[120px] text-center`}>
        {/* Le mot est le logo, comme avant le 2026-11-05 (« remplace bienvenue
            au nubi par nubi tel que c'était avant »). */}
        <span className="text-[12px] uppercase tracking-[0.35em] text-ivoire/70">
          Cotonou · Route des Pêches · Bénin
        </span>
        <h1 className="my-10 flex w-full items-center justify-center md:my-12">
          <span className="sr-only">NUBI</span>
          <img
            src="/logo.svg"
            alt=""
            aria-hidden="true"
            className="h-[clamp(96px,18vw,208px)] w-auto shrink-0 [filter:var(--nubi-marque,none)]"
          />
        </h1>
        <p className="max-w-xl text-lg leading-8 text-ivoire/70 md:text-xl">
          Cocktails signatures, tapas et grillades, dans une ambiance unique.
        </p>
        <div className="mt-12 flex w-full max-w-xl flex-col justify-center gap-4 sm:flex-row md:mt-14">
          <Cta href="/book" variant="pleine" size="lg" className="whitespace-nowrap">
            Réserver une table
          </Cta>
          <Cta href="/carte" variant="outline" size="lg">
            Voir la carte
          </Cta>
        </div>

        <p className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap text-[13px] uppercase tracking-[0.2em] text-ivoire/80">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${soir === "ferme" ? "bg-ivoire/40" : "animate-pulse bg-white"}`}
          />
          {statut}
        </p>
      </div>
    </section>
  );
}

/* ---------- 2. Le seuil : des vagues, puis l'introduction ---------- */

/* Pas de dégradé entre le film et le blanc (demande du 2026-11-05). */

const coupeJours = (jours: string) => jours.replace(/ \u2014 /g, " au ");
const coupeHeures = (heures: string) => heures.replace(/ \u2014 /g, " à ");

function Introduction() {
  const carte = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`;
  const ouvertures = HOURS.filter((h) => h.time !== "Fermé");

  return (
    <section aria-label="Le NUBI" className="relative z-10 pb-4 pt-32 md:pt-44">
      <Vagues className="pointer-events-none absolute inset-x-0 top-0 h-[100px] w-full md:h-[140px]" />
      <div className={`${PAGE} flex flex-col items-center text-center`}>
        <p className="text-[13px] uppercase tracking-[0.3em] text-or">Le NUBI</p>
        <h2 className="mt-5 max-w-4xl font-revolve uppercase leading-[0.95] text-ivoire">
          Le rendez-vous de Togbin, <span className="text-or">du mardi au dimanche.</span>
        </h2>
        <AuProgramme />
      </div>
    </section>
  );
}

/* ---------- 2. Une soirée en trois temps ---------- */

/* Le déroulé d'une soirée au NUBI, sans heures : aucune heure réelle n'a été
   fournie par le client, on n'en affiche donc pas ici. */
const TEMPS = [
  {
    heure: "01",
    titre: "Le couchant",
    texte:
      "On arrive pour l'apéritif, face à l'eau. Cocktails de la maison, musique douce, la lumière qui tombe sur la terrasse.",
    image: NUBI_IMAGES.terrasseVueMer,
    href: "/terrasse",
    lien: "Voir la terrasse",
  },
  {
    heure: "02",
    titre: "Le dîner",
    texte:
      "La table se dresse sous les cabanes. Assiettes à partager, pizzas, grillades, et le temps de rester.",
    image: NUBI_IMAGES.terrassePizzaWeekend,
    href: "/carte",
    lien: "Voir la carte",
  },
  {
    heure: "03",
    titre: "La nuit",
    texte:
      "Les néons prennent le relais, la musique monte. Un dernier verre, ou la nuit entière.",
    image: NUBI_IMAGES.neonViolet,
    href: "/club",
    lien: "La nuit au NUBI",
  },
];

function UneSoiree() {
  return (
    <section aria-labelledby="soiree-titre" className={BANDE}>
      <div className={PAGE}>
        <div id="soiree-titre">
          <EnTete
            etiquette="Une soirée au NUBI"
            titre="Du couchant"
            accent="à la nuit."
            texte="Une seule adresse, trois moments. Venez pour l'un, restez pour les autres."
          />
        </div>

        {/* Mosaïque : une grande photo à gauche, à droite un damier photo / texte. */}
        <div className="grid gap-0 md:grid-cols-2">
          <Apparition className="relative aspect-[4/5] md:aspect-auto md:min-h-full">
            <img
              src={NUBI_IMAGES.soireeMenuDrinksNeon}
              alt="Une invitée feuillette le menu drinks au bar du NUBI, sous le néon"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </Apparition>
          <ol className="flex flex-col">
            {TEMPS.map((temps, rang) => (
              <li key={temps.heure} className="grid md:grid-cols-2">
                <Apparition
                  className={`relative aspect-[4/3] md:aspect-auto md:min-h-[380px] ${
                    rang % 2 === 1 ? "md:order-2" : "md:order-1"
                  }`}
                >
                  <Link href={temps.href} className="group absolute inset-0 block overflow-hidden bg-[#2a0b3f]">
                    <img
                      src={temps.image}
                      alt={temps.titre}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </Link>
                </Apparition>
                <Apparition
                  delai={200}
                  className={`flex flex-col justify-center px-0 py-8 md:min-h-[380px] md:px-6 md:py-10 lg:px-8 ${
                    rang % 2 === 1 ? "md:order-1" : "md:order-2"
                  }`}
                >
                  <p className="text-sm uppercase tracking-[0.3em] text-or">{temps.heure}</p>
                  <h3 className="mt-3 font-revolve text-3xl uppercase leading-[1.05] text-ivoire">
                    {temps.titre}
                  </h3>
                  <p className="mt-4 max-w-md text-[17px] leading-relaxed text-ivoire/85">{temps.texte}</p>
                  <Link
                    href={temps.href}
                    className="mt-6 self-start border-b-2 border-or pb-1 text-[15px] uppercase tracking-[0.18em] text-ivoire transition-colors hover:text-or"
                  >
                    {temps.lien}
                  </Link>
                </Apparition>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-black/10 pt-8 md:mt-24 md:flex-row md:items-center md:justify-between">
          <p className="max-w-md text-[17px] leading-relaxed text-ivoire/85">
            Une table pour l&apos;apéritif, le dîner ou la nuit : réservez, on vous attend.
          </p>
          <div className="w-full md:w-auto">
            <Cta href="/book" variant="pleine" size="lg">
              Réserver une table
            </Cta>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 3. Au programme ---------- */

const jourFmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TIME_ZONE, day: "numeric" });
const moisFmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TIME_ZONE, month: "short" });
const semaineFmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TIME_ZONE, weekday: "long" });
const heureFmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hour12: false });

const debutDe = (n: ApiNews) => (n.eventStartAt ? new Date(n.eventStartAt).getTime() : null);
const finDe = (n: ApiNews) => (n.eventEndAt ? new Date(n.eventEndAt).getTime() : debutDe(n));

/* Les prochains rendez-vous, le plus proche en tête. */
function choisirLesRendezVous(news: ApiNews[], maintenant: number) {
  const dates = news.filter((n) => debutDe(n) !== null);
  const aVenir = dates
    .filter((n) => (finDe(n) ?? 0) >= maintenant)
    .sort((a, b) => (debutDe(a) ?? 0) - (debutDe(b) ?? 0));
  /* « À la une » ne montre que ce qui vient : jamais une soirée passée. */
  return aVenir.slice(0, 4).map((n) => {
    const date = new Date(n.eventStartAt as string);
    return {
      slug: n.slug,
      titre: n.title,
      texte: n.excerpt ?? "",
      image: n.image?.url ?? "",
      lieu: n.space?.name ?? "",
      jour: jourFmt.format(date),
      mois: moisFmt.format(date).replace(".", ""),
      semaine: semaineFmt.format(date),
      heure: heureFmt.format(date),
      passe: (finDe(n) ?? 0) < maintenant,
      inscription: surInscription(n),
    };
  });
}

type RendezVous = ReturnType<typeof choisirLesRendezVous>[number];

/* Apparition progressive : fondu + léger glissement quand le bloc entre dans
   l'écran. Sans IntersectionObserver ou avec « réduire les animations », le
   contenu est affiché tout de suite. */
function Apparition({ children, delai = 0, className = "" }: { children: ReactNode; delai?: number; className?: string }) {
  const [vu, setVu] = useState(false);
  const [noeud, setNoeud] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!noeud) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calme || typeof IntersectionObserver === "undefined") {
      const trame = requestAnimationFrame(() => setVu(true));
      return () => cancelAnimationFrame(trame);
    }
    const obs = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting) {
          setVu(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    obs.observe(noeud);
    return () => obs.disconnect();
  }, [noeud]);
  return (
    <div
      ref={setNoeud}
      style={{ transitionDelay: vu ? `${delai}ms` : "0ms" }}
      className={`${className} transition-[opacity,transform] duration-700 ease-out ${
        vu ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
      }`}
    >
      {children}
    </div>
  );
}

function AuProgramme() {
  const [rdv, setRdv] = useState<RendezVous[] | null>(null);
  const [actif, setActif] = useState(0);

  useEffect(() => {
    let annule = false;
    fetchNews()
      .then((news) => {
        if (!annule) setRdv(choisirLesRendezVous(news, Date.now()));
      })
      .catch(() => {
        if (!annule) setRdv([]);
      });
    return () => {
      annule = true;
    };
  }, []);

  if (rdv !== null && rdv.length === 0) return null;

  const liste = rdv ?? [];

  return (
    <div id="programme" className="mt-14 w-full scroll-mt-24 text-left md:mt-16">
      <p className="mb-5 flex items-center gap-4 text-[13px] uppercase tracking-[0.3em] text-or">
        À la une
        <span aria-hidden="true" className="h-px flex-1 bg-black/10" />
      </p>

      {rdv === null ? (
        <div className="h-[460px] animate-pulse bg-black/[0.04] md:h-[640px]" style={{ borderRadius: 2 }} />
      ) : (
        <>
        <ul className="flex flex-col gap-4 md:hidden">
          {liste.map((e, rang) => (
            <li key={e.slug}>
              <Apparition delai={rang * 90}>
                <Link
                  href={`/events/${e.slug}`}
                  className="relative block h-[420px] overflow-hidden border-t-2 border-[#c79a73] bg-[#2a0b3f] text-white"
                >
                  {e.image ? (
                    <img src={e.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                  ) : null}
                  <span aria-hidden="true" className="absolute inset-0 bg-[#2a0b3f] opacity-30" />
                  <span className="absolute left-4 top-4 flex flex-col items-center bg-[#c79a73] px-3 py-2 text-[#2a0b3f]">
                    <span className="font-revolve text-3xl leading-none">{e.jour}</span>
                    <span className="mt-1 text-[13px] uppercase tracking-[0.2em]">{e.mois}</span>
                  </span>
                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4">
                    <span className="min-w-0">
                      <span className="block text-[14px] uppercase tracking-[0.18em] [text-shadow:0_1px_10px_#2a0b3f]">
                        {e.semaine} · {e.heure}
                        {e.lieu ? ` · ${e.lieu}` : ""}
                      </span>
                      <span className="mt-2 block font-revolve text-3xl uppercase leading-[1.05] [text-shadow:0_2px_16px_#2a0b3f]">
                        {e.titre}
                      </span>
                    </span>
                    <span aria-hidden="true" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/70">
                      <ArrowUpRight className="h-5 w-5" />
                    </span>
                  </span>
                </Link>
              </Apparition>
            </li>
          ))}
        </ul>

        <ul className="hidden md:flex md:h-[640px] md:flex-row md:gap-3">
          {liste.map((e, rang) => {
            const ouvert = rang === actif;
            return (
              <li
                key={e.slug}
                onMouseEnter={() => setActif(rang)}
                onFocus={() => setActif(rang)}
                style={{ borderRadius: 2 }}
                className={`group/p relative min-w-0 overflow-hidden border-t-2 border-[#c79a73] bg-[#2a0b3f] text-white transition-[height,flex-grow] duration-500 ease-out md:h-auto md:basis-0 ${
                  ouvert ? "h-[460px] md:grow-[6]" : "h-20 md:grow-[1]"
                }`}
              >
                {e.image ? (
                  <img
                    src={e.image}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : null}
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 bg-[#2a0b3f] transition-opacity duration-500 ${
                    ouvert ? "opacity-30" : "opacity-45 group-hover/p:opacity-30"
                  }`}
                />

                {ouvert ? (
                  <>
                    <span className="absolute left-5 top-5 flex flex-col items-center bg-[#c79a73] px-3.5 py-2.5 text-[#2a0b3f]">
                      <span className="font-revolve text-4xl leading-none">{e.jour}</span>
                      <span className="mt-1 text-[14px] uppercase tracking-[0.2em]">{e.mois}</span>
                    </span>
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-5 p-5 md:p-7">
                      <div className="min-w-0">
                        <p className="text-[15px] uppercase tracking-[0.2em] text-white [text-shadow:0_1px_10px_#2a0b3f]">
                          {e.semaine} · {e.heure}
                          {e.lieu ? ` · ${e.lieu}` : ""}
                        </p>
                        <h3 className="mt-2 font-revolve text-3xl uppercase leading-[1.05] [text-shadow:0_2px_16px_#2a0b3f] md:text-5xl">
                          <Link href={`/events/${e.slug}`} className="after:absolute after:inset-0">
                            {e.titre}
                          </Link>
                        </h3>
                      </div>
                      <span
                        aria-hidden="true"
                        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/70 text-white transition-colors group-hover/p:bg-white group-hover/p:text-[#2a0b3f]"
                      >
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActif(rang)}
                    aria-label={`Voir ${e.titre}`}
                    className="absolute inset-0 flex items-center gap-4 px-5 text-left md:flex-col md:items-center md:justify-between md:px-0 md:py-6"
                  >
                    <span className="flex items-baseline gap-2 text-[#c79a73] md:flex-col md:items-center md:gap-1">
                      <span className="font-revolve text-4xl leading-none [text-shadow:0_1px_10px_#2a0b3f]">{e.jour}</span>
                      <span className="text-[15px] uppercase tracking-[0.2em] [text-shadow:0_1px_10px_#2a0b3f]">{e.mois}</span>
                    </span>
                    <span className="min-w-0 flex-1 truncate font-revolve uppercase md:flex-none md:rotate-180 md:truncate-none md:whitespace-nowrap md:text-2xl md:[writing-mode:vertical-rl] md:[text-shadow:0_1px_12px_#2a0b3f,0_0_4px_#2a0b3f]">
                      {e.titre}
                    </span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        </>
      )}

      <div className="mx-auto mt-8 w-full max-w-sm">
        <Cta href="/events" variant="pleine" size="lg">
          Tous les événements
        </Cta>
      </div>
    </div>
  );
}

/* ---------- 4. La galerie ---------- */

type Tuile = { src: string; alt: string; position?: string };

/* Bande de photos qui défile en continu, sans espace entre les images.
   Que des visages et des tables pleines. */
const TUILES: Tuile[] = [
  { src: NUBI_IMAGES.nuitPisteFoule, alt: "La piste du NUBI en pleine soirée" },
  { src: NUBI_IMAGES.soireeBarHote, alt: "Une invitée verre à la main sous le néon du NUBI", position: "50% 35%" },
  { src: NUBI_IMAGES.tableCoupleEclate, alt: "Un couple éclate de rire devant un cocktail" },
  { src: NUBI_IMAGES.nuitTableConvives, alt: "Deux amies partagent leurs assiettes en terrasse", position: "50% 40%" },
  { src: NUBI_IMAGES.nuitDuoSurPiste, alt: "Un couple danse sur la piste" },
  { src: NUBI_IMAGES.tableToastsPergola, alt: "Un toast entre amis autour d'une pizza", position: "50% 40%" },
  { src: NUBI_IMAGES.tableRobeNoireCocktail, alt: "Une invitée savoure son cocktail" },
  { src: NUBI_IMAGES.terrassePizzaWeekend3, alt: "Deux amies rient à table" },
  { src: NUBI_IMAGES.tablePartageTroisAges, alt: "Trois amies autour des plats à partager", position: "50% 35%" },
];

function LaGalerie() {
  return (
    <section aria-label="Galerie" className={BANDE}>
      <div className={PAGE}>
        <EnTete
          etiquette="Galerie"
          titre="Et si c'était"
          accent="vous, ce soir ?"
          texte="Des rires, des verres levés, une piste qui ne se vide pas. Il ne manque que votre place."
          lien={{ href: "/galerie", label: "Toute la galerie" }}
        />
      </div>
      <div className="nubi-defile-zone overflow-x-auto motion-reduce:overflow-x-scroll md:overflow-hidden">
        <ul className="nubi-defile flex w-max">
          {[...TUILES, ...TUILES].map((t, k) => (
            <li
              key={k}
              aria-hidden={k >= TUILES.length}
              className="group h-[340px] w-[260px] shrink-0 overflow-hidden sm:h-[430px] sm:w-[330px] md:h-[570px] md:w-[430px]"
            >
              <Link href="/galerie" tabIndex={k >= TUILES.length ? -1 : 0} className="block h-full w-full">
                <img
                  src={t.src}
                  alt={k >= TUILES.length ? "" : t.alt}
                  loading="lazy"
                  style={{ objectPosition: t.position }}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- 5. Les avis ---------- */

type Avis = { id: string; texte: string; auteur: string; lieu: string; note: number };

const versAvis = (r: ApiReview): Avis => ({
  id: r.id,
  texte: r.content,
  auteur: r.name,
  lieu: r.space?.name ?? "",
  note: Math.min(5, Math.max(1, Math.round(r.rating ?? 5))),
});

function Etoiles({ note, className = "h-4 w-4" }: { note: number; className?: string }) {
  return (
    <span className="flex gap-1 text-or" aria-label={`${note} sur 5`}>
      {[1, 2, 3, 4, 5].map((v) => (
        <Star key={v} aria-hidden="true" className={className} fill={v <= note ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

function LesAvis() {
  const [avis, setAvis] = useState<Avis[] | null>(null);
  const [rang, setRang] = useState(0);
  const [pause, setPause] = useState(false);

  useEffect(() => {
    let annule = false;
    fetchReviews()
      .then((r) => {
        if (!annule) setAvis(r.map(versAvis));
      })
      .catch(() => {
        if (!annule) setAvis([]);
      });
    return () => {
      annule = true;
    };
  }, []);

  const total = avis?.length ?? 0;

  useEffect(() => {
    if (pause || total < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const minuteur = window.setInterval(() => setRang((r) => (r + 1) % total), 8000);
    return () => window.clearInterval(minuteur);
  }, [pause, total]);

  const courant = avis && total > 0 ? avis[rang % total] : null;

  const moyenne = total > 0 ? (avis!.reduce((t, v) => t + v.note, 0) / total).toFixed(1).replace(".", ",") : null;
  const initiale = courant ? courant.auteur.trim().charAt(0).toUpperCase() : "";

  return (
    <section aria-label="Avis" className={BANDE}>
      <div className={PAGE}>
        <EnTete
          etiquette="Avis"
          titre="Ils"
          accent="l'ont vécu."
          texte="Ce que racontent celles et ceux qui ont passé une soirée chez nous."
        />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Apparition className="lg:col-span-7">
            <figure
              onMouseEnter={() => setPause(true)}
              onMouseLeave={() => setPause(false)}
              aria-live="polite"
              className={`relative ${courant ? "min-h-[420px]" : ""}`}
            >
              {courant ? <span aria-hidden="true" className="pointer-events-none absolute -top-10 -left-2 select-none font-revolve text-[9rem] leading-none text-or/25 md:-top-14 md:text-[12rem]">
                &ldquo;
              </span> : null}
              {courant ? (
                <div key={courant.id} className="relative pt-16 md:pt-24 [animation:nubi-fondu_.5s_ease]">
                  <Etoiles note={courant.note} className="h-5 w-5" />
                  <blockquote className="mt-6">
                    <p className="text-balance font-revolve text-[1.65rem] leading-snug text-ivoire md:text-4xl md:leading-[1.2]">
                      {courant.texte}
                    </p>
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-4">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-or font-revolve text-lg text-white" aria-hidden="true">
                      {initiale}
                    </span>
                    <span className="flex flex-col">
                      <span className="text-[15px] uppercase tracking-[0.18em] text-ivoire">{courant.auteur}</span>
                      {courant.lieu ? <span className="mt-1 text-[14px] text-ivoire/60">{courant.lieu}</span> : null}
                    </span>
                  </figcaption>
                </div>
              ) : (
                <p className="relative text-lg text-ivoire/60">
                  {avis === null ? "Chargement des avis…" : "Soyez le premier à raconter votre soirée."}
                </p>
              )}

              {total > 1 ? (
                <div className="relative mt-10 flex items-center gap-6">
                  <span className="flex gap-2">
                    {avis!.map((v, i) => (
                      <button
                        key={v.id}
                        type="button"
                        aria-label={`Avis ${i + 1} sur ${total}`}
                        aria-current={i === rang % total}
                        onClick={() => setRang(i)}
                        className={`h-[3px] transition-all duration-500 ${i === rang % total ? "w-12 bg-or" : "w-6 bg-ivoire/20 hover:bg-ivoire/40"}`}
                      />
                    ))}
                  </span>
                  <span className="flex gap-2">
                    <button
                      type="button"
                      aria-label="Avis précédent"
                      onClick={() => setRang((r) => (r - 1 + total) % total)}
                      className="grid h-11 w-11 place-items-center border border-ivoire/20 text-ivoire transition-colors hover:border-or hover:text-or"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Avis suivant"
                      onClick={() => setRang((r) => (r + 1) % total)}
                      className="grid h-11 w-11 place-items-center border border-ivoire/20 text-ivoire transition-colors hover:border-or hover:text-or"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </span>
                </div>
              ) : null}
            </figure>
          </Apparition>

          <Apparition delai={200} className="lg:col-span-5">
            <div className="self-start bg-[#f6efe8] p-8 md:p-10">
              {moyenne ? (
                <div className="flex items-end gap-4">
                  <span className="font-revolve text-6xl leading-none text-ivoire">{moyenne}</span>
                  <span className="pb-1">
                    <Etoiles note={Math.round(Number(moyenne.replace(",", ".")))} />
                    <span className="mt-2 block text-[14px] text-ivoire/65">
                      sur 5, {total} avis
                    </span>
                  </span>
                </div>
              ) : null}
              <p className="mt-6 text-[17px] leading-relaxed text-ivoire/85">
                Vous êtes passé au NUBI ? Dites-nous comment c&apos;était, votre avis est relu avant d&apos;être publié.
              </p>
              <details className="group mt-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 bg-[#6b3f27] px-7 py-5 text-[14px] font-medium uppercase tracking-[0.2em] text-white shadow-[0_10px_24px_-10px_rgba(49,30,23,0.55)] transition-colors hover:bg-[#8f5530] group-open:bg-[#311e17] [&::-webkit-details-marker]:hidden">
                  Raconter ma soirée
                  <ChevronRight className="h-4 w-4 transition-transform group-open:rotate-90" />
                </summary>
                <div className="mt-8">
                  <FormulaireAvis />
                </div>
              </details>
            </div>
          </Apparition>
        </div>
      </div>
    </section>
  );
}

const CHAMP = "nubi-saisie w-full px-4 py-3";
const LIBELLE = "mb-2 block text-[13px] uppercase tracking-[0.2em] text-ivoire/60";

function FormulaireAvis() {
  const [nom, setNom] = useState("");
  const [note, setNote] = useState(5);
  const [texte, setTexte] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [envoye, setEnvoye] = useState(false);

  async function envoyer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (envoi) return;
    if (nom.trim().length < 2) return setErreur("Indiquez un prénom, au minimum deux lettres.");
    if (texte.trim().length < 20) return setErreur("Encore quelques mots : un avis utile commence à vingt caractères.");
    setErreur("");
    setEnvoi(true);
    try {
      await sendReviewMessage({ name: nom.trim(), rating: note, content: texte.trim() });
      setEnvoye(true);
      setNom("");
      setTexte("");
      setNote(5);
    } catch (error) {
      setErreur(error instanceof Error ? error.message : "Impossible d'atteindre le serveur. Réessayez.");
    } finally {
      setEnvoi(false);
    }
  }

  if (envoye) {
    return (
      <div role="status">
        <p className="text-[13px] uppercase tracking-[0.3em] text-or">Merci</p>
        <h3 className="mt-3 font-revolve uppercase text-ivoire">Votre avis est bien reçu.</h3>
        <p className="mt-3 text-ivoire/70">Il est relu par l&apos;équipe avant d&apos;être publié sur cette page.</p>
        <button
          type="button"
          onClick={() => setEnvoye(false)}
          className="mt-6 text-[13px] uppercase tracking-[0.2em] text-ivoire transition-colors hover:text-or"
        >
          Écrire un autre avis
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={envoyer} noValidate>
      <p className="text-[13px] uppercase tracking-[0.3em] text-or">Votre soirée</p>
      <h3 className="mt-3 font-revolve uppercase text-ivoire">Racontez-la.</h3>

      <div className="mt-8 space-y-5">
        <div>
          <label htmlFor="avis-prenom" className={LIBELLE}>
            Prénom
          </label>
          <input
            id="avis-prenom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            placeholder="Aïcha"
            maxLength={40}
            autoComplete="given-name"
            className={CHAMP}
          />
        </div>
        <fieldset>
          <legend className={LIBELLE}>Votre note</legend>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((v) => (
              <button
                key={v}
                type="button"
                aria-label={`${v} sur 5`}
                aria-pressed={note === v}
                onClick={() => setNote(v)}
                className="p-1 text-or"
              >
                <Star aria-hidden="true" className="h-5 w-5" fill={v <= note ? "currentColor" : "none"} />
              </button>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="avis-texte" className={LIBELLE}>
            Votre avis
          </label>
          <textarea
            id="avis-texte"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="La terrasse, le service, un plat ou un cocktail qui vous a marqué…"
            rows={4}
            maxLength={400}
            className={`${CHAMP} resize-none`}
          />
        </div>
      </div>

      {erreur ? (
        <p role="alert" className="mt-4 text-[13px] text-or">
          {erreur}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={envoi}
          className="nubi-bouton inline-flex items-center justify-center gap-3 px-7 py-3.5 text-[13px] uppercase tracking-[0.2em] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {envoi ? "Envoi…" : "Envoyer mon avis"}
        </button>
        <span className="text-[13px] text-ivoire/50">Publié après relecture.</span>
      </div>
    </form>
  );
}

/* ---------- 6. Venir ---------- */

function Ligne({ icone, children }: { icone: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-4 border-t border-black/10 py-4 first:border-t-0 first:pt-0">
      <span className="mt-0.5 text-or">{icone}</span>
      <span className="text-ivoire/85">{children}</span>
    </li>
  );
}

function Venir() {
  const carte = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.mapsQuery)}`;

  return (
    <section aria-label="Venir au NUBI" className={`${BANDE} pb-28 md:pb-36`}>
      <div className={PAGE}>
        <div className={`grid overflow-hidden lg:grid-cols-2 ${VERRE}`} style={{ borderRadius: 2 }}>
          <div className="relative min-h-[280px]">
            <img
              src={NUBI_IMAGES.venirRobeSatin}
              alt="Une invitée en robe satinée sur la terrasse du NUBI, la mer derrière elle"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-[50%_45%]"
            />
          </div>
          <div className="p-8 md:p-12">
            <p className="text-[13px] uppercase tracking-[0.3em] text-or">Venir</p>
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

/* Fondu enchaîné entre plusieurs photos, figé si l'utilisateur réduit les animations. */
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
        <img
          key={im.src}
          src={im.src}
          alt={i === actif ? im.alt : ""}
          aria-hidden={i !== actif}
          loading="lazy"
          style={{ objectPosition: im.position }}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1500ms] ${i === actif ? "opacity-100" : "opacity-0"}`}
        />
      ))}
    </div>
  );
}

const OCCASIONS = ["Anniversaire", "Dîner d'entreprise", "Mariage", "Lancement"];

function Privatisation() {
  return (
    <section aria-label="Privatisation" className="bg-[#f6efe8]">
      <div className={`${PAGE} grid gap-10 py-20 md:grid-cols-12 md:items-center md:gap-16 md:py-28`}>
        <Apparition className="md:col-span-6">
          <Diaporama images={PHOTOS_PRIVATISATION} />
        </Apparition>
        <div className="md:col-span-6">
          <Apparition>
            <p className="text-[13px] uppercase tracking-[0.3em] text-or">Privatisation</p>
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

function ReserverMaintenant() {
  return (
    <section aria-label="Réserver" className="bg-[#f6efe8]">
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

/* Frise de séparation : une vague fine qui se croise elle-même, des feuilles
   de palmier, deux losanges emboîtés et quelques points, en filets bruns.
   Maille de 360 px de large, répétée sur toute la largeur. */
const FRISE = `url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22360%22 height=%2276%22 viewBox=%220 0 360 76%22 fill=%22none%22 stroke=%22%238b5e3c%22 stroke-width=%221.1%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M0 38C45 6 90 6 135 38S225 70 270 38S335 10 360 38%22/%3E%3Cpath d=%22M0 38C45 70 90 70 135 38S225 6 270 38S335 66 360 38%22 opacity=%22.45%22/%3E%3Cg transform=%22translate(62 17) rotate(-28)%22%3E%3Cpath d=%22M0 0C8-10 22-12 34-6C22 2 8 6 0 0Z%22/%3E%3Cpath d=%22M2 0 30-5%22/%3E%3C/g%3E%3Cg transform=%22translate(88 15) rotate(22) scale(.7)%22%3E%3Cpath d=%22M0 0C8-10 22-12 34-6C22 2 8 6 0 0Z%22/%3E%3C/g%3E%3Cg transform=%22translate(206 59) rotate(152)%22%3E%3Cpath d=%22M0 0C8-10 22-12 34-6C22 2 8 6 0 0Z%22/%3E%3Cpath d=%22M2 0 30-5%22/%3E%3C/g%3E%3Cg transform=%22translate(180 61) rotate(200) scale(.7)%22%3E%3Cpath d=%22M0 0C8-10 22-12 34-6C22 2 8 6 0 0Z%22/%3E%3C/g%3E%3Cpath d=%22M135 22 151 38 135 54 119 38Z%22/%3E%3Cpath d=%22M135 29 144 38 135 47 126 38Z%22/%3E%3Ccircle cx=%22135%22 cy=%2238%22 r=%221.6%22 fill=%22%238b5e3c%22/%3E%3Ccircle cx=%22104%22 cy=%2238%22 r=%221.8%22 fill=%22%238b5e3c%22/%3E%3Ccircle cx=%22166%22 cy=%2238%22 r=%221.8%22 fill=%22%238b5e3c%22/%3E%3Ccircle cx=%22270%22 cy=%2238%22 r=%226%22/%3E%3Ccircle cx=%22270%22 cy=%2238%22 r=%222%22 fill=%22%238b5e3c%22/%3E%3Cpath d=%22M250 38h-10M290 38h10%22/%3E%3Ccircle cx=%22336%22 cy=%2226%22 r=%221.4%22 fill=%22%238b5e3c%22/%3E%3Ccircle cx=%2224%22 cy=%2250%22 r=%221.4%22 fill=%22%238b5e3c%22/%3E%3Ccircle cx=%22310%22 cy=%2258%22 r=%221.2%22 fill=%22%238b5e3c%22/%3E%3C/svg%3E")`;

function Frise() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none h-[76px] w-full border-y border-[#8b5e3c]/70"
      style={{ backgroundImage: FRISE, backgroundRepeat: "repeat-x", backgroundPosition: "center" }}
    />
  );
}

export default function NubiHome() {
  return (
    <main className="nubi-jour relative isolate overflow-x-clip bg-blanc text-encre">

      <Fronton />
      <Introduction />
      <UneSoiree />
      <Privatisation />
      <LesAvis />
      <Frise />
      <LaGalerie />
      <Venir />
      <ReserverMaintenant />
    </main>
  );
}
