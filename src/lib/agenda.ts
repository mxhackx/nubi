/* =========================================================
   NUBI — L’AGENDA

   Les rendez-vous viennent de content.ts (EVENTS). Ce module ne
   porte que deux choses : les libellés de l'agenda et de la fiche,
   et les fonctions qui rangent les soirées par mois et par jour.

   Le tri se fait dans le fuseau du lieu — Africa/Porto-Novo — parce
   qu'une soirée qui finit à trois heures du matin ne appartient pas
   au jour où l'horloge UTC dit qu'elle est minuit passé.
========================================================= */

import { EVENTS, type NubiEvent } from "./content";
import { isUpcoming } from "./format";

const TZ = "Africa/Porto-Novo";

const anneeMoisJour = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: TZ,
});

/** "2026-09-19", tel que le voit Cotonou. */
export const dayKey = (iso: string) => anneeMoisJour.format(new Date(iso));

/** "2026-09" — la clé du bucket de mois. */
export const monthKey = (iso: string) => dayKey(iso).slice(0, 7);

/** 0 = dimanche … 6 = samedi, calculé sur la journée locale. */
export const weekdayIndex = (iso: string) => {
  const [y, m, d] = dayKey(iso).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay();
};

/* Jours de la semaine dans l'ordre de getUTCDay, puis dans l'ordre
   de lecture français (lundi d'abord) pour les filtres. */
const JOURS_UTF = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
export const JOURS_SEMAINE = [1, 2, 3, 4, 5, 6, 0].map((index) => ({
  index,
  label: JOURS_UTF[index],
}));

export const weekdayLabel = (index: number) => JOURS_UTF[index];

const moisFmt = new Intl.DateTimeFormat("fr-FR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "2026-09" → "Septembre 2026". */
export function monthLabel(key: string) {
  const value = moisFmt.format(new Date(Date.UTC(Number(key.slice(0, 4)), Number(key.slice(5)) - 1, 15)));
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/* ---------------------------------------------------------
   LES REGROUPEMENTS — tout est dérivé des EVENTS, rien n'est
   écrit à la main : ajouter une soirée suffit.
--------------------------------------------------------- */

/** Les mois présents, du plus ancien au plus récent. */
export const MOIS = [...new Set(EVENTS.map((event) => monthKey(event.startsAt)))].sort();

/** Les catégories présentes, dans l'ordre de la chronologie. */
export const CATEGORIES = [...new Set(EVENTS.map((event) => event.category))];

export type Filtres = {
  recherche: string;
  categorie: string;
  mois: string;
  jour: number | "tous";
};

export const FILTRES_VIDES: Filtres = {
  recherche: "",
  categorie: "toutes",
  mois: "tous",
  jour: "tous",
};

export const filtresActifs = (filtres: Filtres) =>
  filtres.recherche.trim() !== "" ||
  filtres.categorie !== "toutes" ||
  filtres.mois !== "tous" ||
  filtres.jour !== "tous";

export function filtrer(filtres: Filtres, liste: NubiEvent[] = EVENTS): NubiEvent[] {
  const mot = filtres.recherche.trim().toLowerCase();

  return liste.filter((event) => {
    if (filtres.categorie !== "toutes" && event.category !== filtres.categorie) return false;
    if (filtres.mois !== "tous" && monthKey(event.startsAt) !== filtres.mois) return false;
    if (filtres.jour !== "tous" && weekdayIndex(event.startsAt) !== filtres.jour) return false;
    if (mot) {
      const texte = `${event.title} ${event.excerpt} ${event.category} ${event.place}`.toLowerCase();
      if (!texte.includes(mot)) return false;
    }
    return true;
  });
}

/** Les soirées d'un mois, dans l'ordre chronologique. */
export const duMois = (mois: string, liste: NubiEvent[] = EVENTS) =>
  liste.filter((event) => monthKey(event.startsAt) === mois);

/** À la une : les soirées signalées qui n'ont pas encore eu lieu.
    S'il en manque une, la soirée à venir la plus proche complète la pair —
    la sélection ne se vide jamais et ne tombe jamais à une seule carte. */
export const aLaUne = (maintenant = Date.now()) => {
  const venir = EVENTS.filter((event) => isUpcoming(event.endsAt, maintenant));
  const pool = venir.length > 0 ? venir : EVENTS;
  const ordre = [
    ...pool.filter((event) => event.featured),
    ...pool.filter((event) => !event.featured),
  ];
  return ordre.slice(0, 2);
};

/** La fiche précédente et la suivante, dans l'ordre chronologique. */
export function voisines(slug: string) {
  const index = EVENTS.findIndex((event) => event.slug === slug);
  return {
    precedente: index > 0 ? EVENTS[index - 1] : undefined,
    suivante: index >= 0 && index < EVENTS.length - 1 ? EVENTS[index + 1] : undefined,
  };
}

export const findEvent = (slug: string) => EVENTS.find((event) => event.slug === slug);

/* ---------------------------------------------------------
   LES LIBELLÉS
--------------------------------------------------------- */

export const AGENDA = {
  meta: {
    title: "Les rendez-vous NUBI — événements à Cotonou",
    description:
      "Sunsets, dîners, sessions live, nuits et privatisations : tous les rendez-vous du NUBI à Togbin, mois par mois, avec leurs horaires et leur espace.",
  },
  hero: {
    eyebrow: "NUBI · Événements",
    title: "Les rendez-vous NUBI.",
    lede: "Retrouvez les soirées, les tables, les expériences et les rendez-vous qui rythment la vie du NUBI.",
  },
  aLaUne: {
    eyebrow: "01 / Sélection",
    title: "À la une.",
    note: "Les soirées signalées par la maison. L’accès reste libre, les tables se réservent.",
  },
  carte: {
    /** Le rendez-vous est derrière nous : on le dit, on ne le cache pas. */
    passe: "Passé",
  },
  filtres: {
    eyebrow: "02 / Les rendez-vous",
    /* Le surtitre de la bande d'encre, en bout de parcours. */
    eyebrowBande: "NUBI · Filtres",
    title: "Trouver son événement.",
    lede: "Par genre d'événement, par mois ou par jour de la semaine. Les rendez-vous passés restent visibles.",
    recherche: "Rechercher un événement",
    categorie: "Catégorie",
    categorieToutes: "Toutes les catégories",
    mois: "Mois",
    moisTous: "Tous les mois",
    jour: "Jour",
    jourTous: "Tous les jours",
    actifs: "Filtres actifs",
    reset: "Réinitialiser",
    un: "{n} événement",
    autre: "{n} événements",
  },
  mois: { un: "{n} événement", autre: "{n} événements" },
  vide: {
    eyebrow: "Aucun résultat",
    title: "Aucun événement trouvé.",
    lede: "Modifiez vos filtres ou votre recherche pour découvrir d’autres rendez-vous.",
    reset: "Réinitialiser les filtres",
  },
  suite: { label: "Voir plus de rendez-vous", reste: "Encore {n}" },
  types: {
    eyebrow: "04 / Univers",
    title: "Types d’événements.",
    lede: "Des expériences pensées autour du bar, de la cuisine, de la musique et de la nuit.",
    action: "Filtrer sur ce type",
  },
  fiche: {
    breadcrumb: "Événements",
    experienceEyebrow: "01 / L’expérience",
    experienceTitle: "L’expérience NUBI.",
    moment: "Le moment",
    ambiance: "L’ambiance",
    date: "Date",
    hours: "Horaires",
    place: "Lieu",
    previous: "Précédent",
    next: "Suivant",
    reserve: "Réserver une table",
    backToAgenda: "Revenir à l’agenda",
    passe: "Cet événement est passé.",
    acces: "Accès libre, tables conseillées",
  },
  bandeau: {
    title: "Votre prochaine expérience.",
    lede: "Réservez votre table et profitez pleinement de votre prochaine soirée au NUBI.",
    primary: { label: "Réserver une table", href: "/book" },
    secondary: { label: "Nous écrire", href: "/contact" },
  },
};

/** "3 événements · 6 événements", en français. */
export const compteLabel = (n: number, filtres: { un: string; autre: string }) =>
  (n === 1 ? filtres.un : filtres.autre).replace("{n}", String(n));
