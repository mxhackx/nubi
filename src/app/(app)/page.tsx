"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { NUBI_IMAGES } from "@/lib/nubi/images";
import { NUBI_VIDEO_HERO, NUBI_VIDEO_HERO_AFFICHE, NUBI_VIDEO_HERO_MOBILE } from "@/lib/nubi/media";
import { surInscription } from "@/lib/nubi/inscriptions";
import { CONTACT, HOURS, NOMS_DES_JOURS, SEMAINE } from "@/lib/nubi/brand";
import { Cta } from "./components/nubi-ui";
import {
  fetchGallery,
  fetchNews,
  fetchReviews,
  sendReviewMessage,
  type ApiGalleryAlbum,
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
   Version précédente : dans l'historique git.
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
        <h2 className="mt-4 font-titre uppercase leading-[0.95] text-ivoire">
          {titre} <span className="text-or">{accent}</span>
        </h2>
      </div>
      {texte || lien ? (
        <div className="md:col-span-5 md:justify-self-end md:text-right">
          {texte ? <p className="max-w-md text-ivoire/70 md:ml-auto">{texte}</p> : null}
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

/* Le jour se lit à l'heure de Cotonou, et ses horaires dans `SEMAINE`
   (`brand.ts`) : le statut ne peut plus dire autre chose que la grille des
   horaires. `en-US` donne un nom de jour anglais stable à convertir. */
const JOUR_A_COTONOU = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, weekday: "short" });
const JOURS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const jourACotonou = () => JOURS_EN.indexOf(JOUR_A_COTONOU.format(Date.now()));
const lireLeSoir = () => String(jourACotonou());

/* Avant que le navigateur ne donne le jour : « Du mardi au dimanche, dès 18:00 ». */
function semaineOuverte() {
  const ouverts = [2, 3, 4, 5, 6, 0, 1].filter((jour) => SEMAINE[jour]);
  if (ouverts.length === 0) return "Fermé";
  const nom = (jour: number) => NOMS_DES_JOURS[jour].toLowerCase();
  const premier = ouverts[0];
  const dernier = ouverts[ouverts.length - 1];
  return `Du ${nom(premier)} au ${nom(dernier)}, dès ${SEMAINE[premier]!.ouvre}`;
}
const sAbonner = () => () => {};

function useCeSoir() {
  return useSyncExternalStore(sAbonner, lireLeSoir, () => "inconnu");
}

/* ---------- 1. Le film ---------- */

function Fronton() {
  const soir = useCeSoir();
  const jour = soir === "inconnu" ? -1 : Number(soir);
  const horaires = jour >= 0 ? SEMAINE[jour] : null;
  const ferme = jour >= 0 && !horaires;
  const reouverture = (() => {
    for (let i = 1; i <= 7; i += 1) {
      const suivant = (jour + i) % 7;
      const h = SEMAINE[suivant];
      if (h) return `${NOMS_DES_JOURS[suivant].toLowerCase()} dès ${h.ouvre}`;
    }
    return null;
  })();
  const statut =
    jour < 0
      ? semaineOuverte()
      : horaires
        ? `Ouvert ce soir dès ${horaires.ouvre}`
        : `Fermé ce soir${reouverture ? ` · réouverture ${reouverture}` : ""}`;

  return (
    <section data-nubi-chrome="fronton" className="nubi-fronton-blanc nubi-nuit relative min-h-dvh overflow-hidden text-ivoire">
      {/* Le film s'arrête net sur le blanc : aucun dégradé (demande du 2026-11-05). */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
      >
        <Image fill sizes="100vw" priority src={NUBI_VIDEO_HERO_AFFICHE} alt="" className="object-cover" />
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
            {NUBI_VIDEO_HERO_MOBILE ? (
              <source src={NUBI_VIDEO_HERO_MOBILE} type="video/mp4" media="(max-width: 767px)" />
            ) : null}
            <source src={NUBI_VIDEO_HERO} type="video/mp4" />
          </video>
        ) : null}
        <div className="absolute inset-0 bg-[rgb(10_8_16/0.35)]" />
      </div>

      <div className={`${PAGE} relative z-10 flex min-h-dvh flex-col items-center justify-center nubi-sous-chrome-serre pb-24 text-center`}>
        {/* Le mot est le logo, comme avant le 2026-11-05 (« remplace bienvenue
            au nubi par nubi tel que c'était avant »). */}
        <h1 className="flex w-full items-center justify-center">
          <span className="sr-only">NUBI</span>
          <img
            src="/logo.svg"
            alt=""
            aria-hidden="true"
            className="h-[clamp(80px,15vw,176px)] w-auto shrink-0 [filter:var(--nubi-marque,none)]"
          />
        </h1>
        <p className="mt-8 max-w-xl text-ivoire/85 md:mt-10">
          Terrasses en plein air, table du soir et boîte de nuit : une seule adresse à Togbin, de
          l&apos;apéritif au bout de la nuit.
        </p>
        <div className="mt-12 flex w-full max-w-xl flex-col justify-center gap-4 sm:flex-row md:mt-14">
          <Cta href="/book" variant="pleine" size="lg" className="whitespace-nowrap">
            Réserver une table
          </Cta>
          <Cta href="#programme" variant="outline" size="lg">
            Le programme
          </Cta>
        </div>

        <p className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap text-[13px] uppercase tracking-[0.2em] text-ivoire/80">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${ferme ? "bg-ivoire/40" : "animate-pulse bg-[var(--nubi-framboise)]"}`}
          />
          {statut}
        </p>
      </div>
    </section>
  );
}

/* ---------- 2. L'introduction : du texte, rien d'autre ---------- */

function Introduction() {
  return (
    <section aria-label="Le NUBI" className="pt-20 md:pt-28">
      <div className={`${PAGE} flex flex-col items-center text-center`}>
        <p className="text-[13px] uppercase tracking-[0.3em] text-or">Le NUBI</p>
        <p className="mt-6 max-w-3xl text-2xl leading-snug text-ivoire">
          Un bar, un restaurant et une boîte de nuit réunis sous un même toit, à Togbin.
        </p>
        <p className="mt-5 max-w-2xl text-ivoire/70">
          On y vient pour un verre au coucher du soleil, on y reste pour dîner, on y danse
          jusqu&apos;au bout de la nuit. Une mixologie créative, une cuisine à partager, des soirées
          à thème et des artistes invités chaque semaine.
        </p>
      </div>
    </section>
  );
}

/* ---------- 2. Une soirée en trois temps ---------- */

const TEMPS = [
  {
    heure: "18:00",
    titre: "Les terrasses",
    texte: "Le jour tombe sur les terrasses. Cocktails de la maison, musique douce, l'air du soir.",
    image: NUBI_IMAGES.nuitTerrasseTables,
    href: "/terrasse",
    lien: "Les terrasses",
  },
  {
    heure: "20:30",
    titre: "Le restaurant gastronomique",
    texte: "Bientôt, la table gastronomique du lieu : une cuisine soignée, servie à l'assiette, pour prolonger la soirée.",
    image: NUBI_IMAGES.evenementGrandeTable,
    href: "/restaurant",
    lien: "Le restaurant",
  },
  {
    heure: "23:00",
    titre: "La boîte",
    texte: "Les néons prennent le relais. DJ, piste et tables VIP jusqu'au bout de la nuit.",
    image: NUBI_IMAGES.nuitPisteFoule,
    href: "/club",
    lien: "La boîte de nuit",
  },
];

function UneSoiree() {
  return (
    <section aria-labelledby="soiree-titre" className={BANDE}>
      <div className={PAGE}>
        <div id="soiree-titre">
          <EnTete
            etiquette="Une soirée au NUBI"
            titre="Du coucher du soleil"
            accent="au bout de la nuit."
            texte="Trois lieux qui se suivent, dans l'ordre de la soirée. On arrive pour l'apéritif, on reste pour danser."
          />
        </div>

        <ol className="grid gap-6 md:grid-cols-3">
          {TEMPS.map((temps, rang) => (
            <li key={temps.heure} className={`group flex flex-col ${VERRE}`} style={{ borderRadius: 2 }}>
              <Link href={temps.href} className="relative block aspect-[4/5] overflow-hidden">
                <img
                  src={temps.image}
                  alt={temps.titre}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <span className="absolute left-4 top-4 border border-white/25 bg-[rgb(10_8_16/0.55)] px-3 py-1.5 text-[13px] tracking-[0.2em] text-white backdrop-blur-md">
                  {temps.heure}
                </span>
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[13px] uppercase tracking-[0.3em] text-ivoire/65">0{rang + 1}</p>
                <h3 className="mt-2 font-titre uppercase text-ivoire">{temps.titre}</h3>
                <p className="mt-3 flex-1 text-ivoire/70">{temps.texte}</p>
                <Link
                  href={temps.href}
                  className="mt-6 inline-flex items-center gap-2 self-start text-[13px] uppercase tracking-[0.2em] text-ivoire transition-colors hover:text-or"
                >
                  {temps.lien}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </li>
          ))}
        </ol>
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

/* À venir d'abord (le plus proche en tête), puis les plus récents passés. */
function choisirLesRendezVous(news: ApiNews[], maintenant: number) {
  const dates = news.filter((n) => debutDe(n) !== null);
  const aVenir = dates
    .filter((n) => (finDe(n) ?? 0) >= maintenant)
    .sort((a, b) => (debutDe(a) ?? 0) - (debutDe(b) ?? 0));
  const passes = dates
    .filter((n) => (finDe(n) ?? 0) < maintenant)
    .sort((a, b) => (debutDe(b) ?? 0) - (debutDe(a) ?? 0));
  return [...aVenir, ...passes].slice(0, 3).map((n) => {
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

function AuProgramme() {
  const [rdv, setRdv] = useState<RendezVous[] | null>(null);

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

  return (
    <section id="programme" aria-label="Au programme" className={`${BANDE} scroll-mt-24`}>
      <div className={PAGE}>
        <EnTete
          etiquette="Événements"
          titre="Au"
          accent="programme."
          texte="Soirées à thème, artistes invités, dîners d'exception : les prochains rendez-vous du lieu."
          lien={{ href: "/events", label: "Tous les événements" }}
        />

        <ul className="grid gap-6 md:grid-cols-3">
          {(rdv ?? []).map((e) => (
            <li key={e.slug} className={`group flex flex-col ${VERRE}`} style={{ borderRadius: 2 }}>
              <Link href={`/events/${e.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-black/[0.04]">
                {e.image ? (
                  <img
                    src={e.image}
                    alt={e.titre}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                ) : null}
                <span className="absolute left-4 top-4 flex flex-col items-center border border-white/25 bg-[rgb(10_8_16/0.55)] px-3 py-2 text-white backdrop-blur-md">
                  <span className="font-titre leading-none">{e.jour}</span>
                  <span className="text-[13px] uppercase tracking-[0.15em]">{e.mois}</span>
                </span>
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[13px] uppercase tracking-[0.2em] text-or">
                  {e.passe ? "Passé · " : ""}
                  {e.semaine} · {e.heure}
                  {e.lieu ? ` · ${e.lieu}` : ""}
                </p>
                <h3 className="mt-3 font-titre uppercase text-ivoire">
                  <Link href={`/events/${e.slug}`} className="transition-colors hover:text-or">
                    {e.titre}
                  </Link>
                </h3>
                <p className="mt-3 line-clamp-3 flex-1 text-ivoire/70">{e.texte}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {e.inscription && !e.passe ? (
                    <Cta href={`/events/inscription?soiree=${e.slug}`} variant="pleine">
                      S&apos;inscrire
                    </Cta>
                  ) : null}
                  <Cta href={`/events/${e.slug}`} variant="outline">
                    Découvrir
                  </Cta>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- 4. La galerie ---------- */

const CADRES = 8;

function choisirLesCadres(albums: ApiGalleryAlbum[]) {
  const cadres: { src: string; alt: string }[] = [];
  const vus = new Set<string>();
  for (let tour = 0; cadres.length < CADRES; tour += 1) {
    let reste = false;
    for (const album of albums) {
      const photo = album.images?.[tour];
      if (!photo) continue;
      reste = true;
      const src = photo.media?.url ?? "";
      if (!src || vus.has(src)) continue;
      vus.add(src);
      cadres.push({ src, alt: photo.alt?.trim() || album.title });
      if (cadres.length === CADRES) break;
    }
    if (!reste) break;
  }
  return cadres;
}

function LaGalerie() {
  const [cadres, setCadres] = useState<{ src: string; alt: string }[] | null>(null);

  useEffect(() => {
    let annule = false;
    fetchGallery()
      .then((albums) => {
        if (!annule) setCadres(choisirLesCadres(albums));
      })
      .catch(() => {
        if (!annule) setCadres([]);
      });
    return () => {
      annule = true;
    };
  }, []);

  if (cadres !== null && cadres.length === 0) return null;

  return (
    <section aria-label="Galerie" className={BANDE}>
      <div className={PAGE}>
        <EnTete
          etiquette="Galerie"
          titre="Les soirs"
          accent="en images."
          texte="Les terrasses à l'heure dorée, les tables, la piste : quelques nuits passées au NUBI."
          lien={{ href: "/galerie", label: "Toute la galerie" }}
        />
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {(cadres ?? []).map((cadre) => (
            <li key={cadre.src} className="group aspect-square overflow-hidden border border-black/10" style={{ borderRadius: 2 }}>
              <Link href="/galerie" className="block h-full w-full">
                <img
                  src={cadre.src}
                  alt={cadre.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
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

  return (
    <section aria-label="Avis" className={BANDE}>
      <div className={PAGE}>
        <EnTete
          etiquette="Avis"
          titre="Ils"
          accent="l'ont vécu."
          texte="Ce que racontent celles et ceux qui ont passé une soirée chez nous."
        />

        <div className="grid gap-6 lg:grid-cols-12">
          <figure
            className={`flex flex-col justify-center gap-10 p-8 md:p-12 lg:col-span-7 ${VERRE}`}
            style={{ borderRadius: 2 }}
            onMouseEnter={() => setPause(true)}
            onMouseLeave={() => setPause(false)}
            aria-live="polite"
          >
            {courant ? (
              <>
                <div>
                  <span className="flex justify-center"><Etoiles note={courant.note} /></span>
                  <blockquote key={courant.id} className="mx-auto mt-6 max-w-xl text-center text-ivoire [animation:nubi-fondu_.5s_ease]">
                    <p className="font-titre leading-snug">« {courant.texte} »</p>
                  </blockquote>
                </div>
                <figcaption className="flex flex-col items-center gap-5 text-center">
                  <span className="text-[13px] uppercase tracking-[0.2em] text-ivoire/70">
                    {courant.auteur}
                    {courant.lieu ? <span className="text-ivoire/45"> · {courant.lieu}</span> : null}
                  </span>
                  {total > 1 ? (
                    <span className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Avis précédent"
                        onClick={() => setRang((r) => (r - 1 + total) % total)}
                        className="grid h-10 w-10 place-items-center border border-black/15 text-ivoire transition-colors hover:border-black/40"
                        style={{ borderRadius: 2 }}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <span className="w-14 text-center text-[13px] text-ivoire/70">
                        {(rang % total) + 1} / {total}
                      </span>
                      <button
                        type="button"
                        aria-label="Avis suivant"
                        onClick={() => setRang((r) => (r + 1) % total)}
                        className="grid h-10 w-10 place-items-center border border-black/15 text-ivoire transition-colors hover:border-black/40"
                        style={{ borderRadius: 2 }}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </span>
                  ) : null}
                </figcaption>
              </>
            ) : (
              <p className="text-ivoire/70">{avis === null ? "Chargement des avis…" : "Soyez le premier à raconter votre soirée."}</p>
            )}
          </figure>

          <div className={`p-8 md:p-10 lg:col-span-5 ${VERRE}`} style={{ borderRadius: 2 }}>
            <FormulaireAvis />
          </div>
        </div>
      </div>
    </section>
  );
}

const CHAMP = "nubi-saisie w-full px-4 py-3";
const LIBELLE = "mb-2 block text-[13px] uppercase tracking-[0.2em] text-ivoire/70";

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
        <h3 className="mt-3 font-titre uppercase text-ivoire">Votre avis est bien reçu.</h3>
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
      <h3 className="mt-3 font-titre uppercase text-ivoire">Racontez-la.</h3>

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
        <span className="text-[13px] text-ivoire/65">Publié après relecture.</span>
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
            <Image fill sizes="(min-width: 768px) 50vw, 100vw"
              src={NUBI_IMAGES.nuitFacadeDanseurs}
              alt="La façade du NUBI, la nuit, à Togbin"
              className="object-cover"
            />
          </div>
          <div className="p-8 md:p-12">
            <p className="text-[13px] uppercase tracking-[0.3em] text-or">Venir</p>
            <h2 className="mt-4 font-titre uppercase leading-[0.95] text-ivoire">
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
                  <dt className="text-ivoire/70">{h.days}</dt>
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

/* ---------- La page ---------- */

export default function NubiHome() {
  return (
    <main className="nubi-jour relative isolate overflow-x-clip bg-blanc text-encre">

      <Fronton />
      <Introduction />
      <AuProgramme />
      <UneSoiree />
      <LaGalerie />
      <LesAvis />
      <Venir />
    </main>
  );
}
