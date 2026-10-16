/* =========================================================
   NUBI — RÉSERVATION & PRIVATISATION

   Données du parcours de réservation, reprises de nubi_murex :
   les espaces et leurs créneaux (book/page.tsx), les occasions,
   le seuil de privatisation, et toute la copie de la rubrique
   privatisation (i18n/ns/privatisation.ts).

   Une différence assumée : la version en ligne de NUBI écrit ses
   réservations en base, celle-ci n'a pas de backend. Elle ne fait
   donc semblant de rien stocker — le demande compose un message
   pré-rempli et l'ouvre sur WhatsApp, le téléphone ou l'e-mail,
   exactement comme le fait déjà la page privatisation de la
   version en ligne (« rien n'est enregistré ici »).
========================================================= */

import { CONTACT } from "./content";

/** Au-delà, ce n'est plus une table : c'est le lieu entier. */
export const MAX_ONLINE_GUESTS = 10;
export const SEUIL_PRIVATISATION = "Dès 11 convives";

export type EspaceReservation = {
  slug: string;
  label: string;
  description: string;
  /** Créneaux de service, dans l'ordre où la salle les ouvre. */
  slots: string[];
  reservable: boolean;
  note?: string;
};

export const ESPACES_RESERVATION: EspaceReservation[] = [
  {
    slug: "terrasses",
    label: "Les terrasses",
    description: "Un espace extérieur, calme et convivial.",
    slots: ["12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "19:00", "19:30", "20:00", "20:30", "21:00"],
    reservable: true,
  },
  {
    slug: "bar-et-nuit",
    label: "Le bar et la nuit",
    description: "Une ambiance nocturne, musicale et festive.",
    slots: ["20:00", "20:30", "21:00", "21:30", "22:00", "22:30", "23:00", "23:30", "00:00", "00:30", "01:00"],
    reservable: true,
  },
  {
    slug: "restaurant",
    label: "Restaurant gastronomique",
    description: "Notre espace gastronomique principal.",
    slots: [],
    reservable: false,
    note: "Ouverture annoncée — inscrivez-vous sur la liste d’attente.",
  },
];

export const OCCASIONS = [
  "Aucune occasion particulière",
  "Anniversaire",
  "Dîner romantique",
  "Déjeuner professionnel",
  "Réunion",
  "Autre",
];

export const HEROS_RESERVATION = {
  eyebrow: "NUBI · Réservation",
  title: "Réservez votre soirée.",
  lede: "Une date, un espace, une heure. La terrasse, le bar ou la nuit — votre soirée se compose ici, à Cotonou.",
};

export const CHAMPS = {
  date: "La date",
  espace: "L’espace",
  heure: "L’heure",
  convives: "Combien serez-vous ?",
  nom: "Nom complet",
  telephone: "Numéro de téléphone",
  occasion: "Occasion",
  notes: "Précisions",
};

/** Messages de validation, mot pour mot ceux de la version en ligne. */
export const ERREURS = {
  date: "Choisissez une date, et pas une date déjà passée.",
  espace: "Choisissez l’espace où vous voulez prendre place.",
  heure: "Choisissez votre heure.",
  nom: "Veuillez renseigner votre nom.",
  telephone: "Veuillez renseigner votre numéro de téléphone.",
  incomplete: "Veuillez compléter votre réservation.",
};

export const SUCCES = {
  titre: "Votre demande est prête.",
  lede: "Relisez-la, puis envoyez-la : l’équipe vous répond du mardi au dimanche et garde votre date jusqu’à votre accord.",
  whatsapp: "Continuer sur WhatsApp",
  appel: "Appeler NUBI",
  ecrire: "Écrire un message",
  modifier: "Modifier la demande",
  note: "Rien n’est enregistré sur ce site : votre demande part sur WhatsApp, par appel ou par message, et c’est une personne qui la traite.",
};

/** Une ligne de demande lisible depuis un téléphone, sans raccourcis. */
export function messageReservation(demande: {
  date: string;
  espace: string;
  heure: string;
  convives: number;
  nom: string;
  telephone: string;
  occasion: string;
  notes: string;
}) {
  const lignes = [
    "Bonjour NUBI, je souhaite réserver une table.",
    `Date : ${demande.date}`,
    `Espace : ${demande.espace}`,
    `Heure : ${demande.heure}`,
    `Personnes : ${demande.convives}`,
    `Nom : ${demande.nom}`,
    `Téléphone : ${demande.telephone}`,
  ];

  if (demande.occasion && demande.occasion !== OCCASIONS[0]) {
    lignes.push(`Occasion : ${demande.occasion}`);
  }
  if (demande.notes.trim()) lignes.push(`Précisions : ${demande.notes.trim()}`);

  return lignes.join("\n");
}

export function messagePrivatisation(champs: { convives: string; date: string; cadre: string }) {
  return [
    "Bonjour NUBI, nous souhaiterions privatiser le lieu pour un événement privé.",
    `Cadre souhaité : ${champs.cadre}`,
    `Date : ${champs.date || "à définir"}`,
    `Nombre de convives : ${champs.convives || "à préciser"}`,
    "Pouvez-vous nous renseigner ?",
  ].join("\n");
}

/** wa.me accepte le texte pré-rempli en paramètre d'URL. */
export function lienWhatsApp(message: string) {
  return `${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function lienMail(message: string) {
  const sujet = message.split("\n")[0] ?? "Demande de réservation";
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(message)}`;
}

/* ---------------------------------------------------------
   PRIVATISATION — trois cadres, quatre étapes, un relais.
--------------------------------------------------------- */

export const PRIVATISATION = {
  hero: {
    eyebrow: "NUBI · Privatisation",
    title: "Le lieu, rien que pour vous.",
    lede: "Passé dix convives, ce n’est plus une table à réserver mais une soirée à organiser. La terrasse, la salle ou la boîte s’ouvrent alors en exclusivité, pour vous et vos invités seulement.",
    seuil: SEUIL_PRIVATISATION,
  },
  cadres: {
    eyebrow: "Trois cadres",
    title: "Vous prenez tout.",
    lede: "Un anniversaire sur la terrasse, une grande table au restaurant, une fête privée dans la boîte : le lieu se loue entier, pas à moitié.",
    items: [
      {
        name: "La terrasse",
        line: "Le large en face, les cabanes et les salons. Lumière du soir, cocktails, musique basse.",
        image: "/images/terrasse-cabanes-alignees.webp",
        alt: "Les terrasses du NUBI",
      },
      {
        name: "Restaurant gastronomique",
        line: "Le service du restaurant, la salle et le comptoir. Un menu construit avec la cuisine.",
        image: "/images/evenement-grande-table.webp",
        alt: "Grande table dressée",
      },
      {
        name: "La boîte",
        line: "La piste, les néons et le son. Une nuit qui vous appartient, de l’ouverture à la fermeture.",
        image: "/images/salle-neon-escaliers.webp",
        alt: "La salle de nuit et ses néons",
      },
    ],
  },
  etapes: {
    eyebrow: "Comment ça se passe",
    title: "Quatre étapes, un appel.",
    items: [
      {
        title: "Vous nous écrivez",
        text: "La date, l’espace souhaité et le nombre de convives. C’est tout ce qu’il faut pour démarrer.",
      },
      {
        title: "On définit le format",
        text: "Horaires, service, boissons, musique, disposition. L’équipe vous rappelle avec une proposition.",
      },
      {
        title: "On garde votre date",
        text: "La date est bloquée le temps que vous validiez. Rien n’est débité en ligne.",
      },
      {
        title: "Le jour venu",
        text: "L’équipe est sur place. Vous arrivez, le lieu est à vous.",
      },
    ],
  },
  relais: {
    eyebrow: "Parlons-en",
    title: "Contactez-nous directement pour un événement privé.",
    lede: "Un message, un appel : l’équipe répond du mardi au dimanche et vous donne une réponse ferme sur la date.",
    note: "Aucun acompte n’est demandé en ligne : le format, les horaires et le budget se conviennent avec l’équipe.",
    whatsapp: "Écrire sur WhatsApp",
    appel: "Appeler NUBI",
    sectionPrivee: "Voir la rubrique privatisation",
    retour: "Réserver une table classique",
  },
};
