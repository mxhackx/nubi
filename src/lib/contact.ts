/* =========================================================
   NUBI — CONTACT

   La page contact de nubi_murex écrit ses messages en base via
   POST /api/contact. Celle-ci n'a pas de backend : comme /book
   et /privatisation, le formulaire compose un message pré-rempli et
   l'ouvre sur WhatsApp, par appel ou par e-mail. Rien n'est stocké,
   et la page le dit.

   Les coordonnées et les horaires restent dans content.ts — c'est
   là qu'ils sont vrais.
========================================================= */

export const CONTACT_PAGE = {
  meta: {
    title: "Contact — NUBI, Togbin, Cotonou",
    description:
      "Écrire, appeler ou passer au NUBI : adresse à Togbin sur la Route des Pêches, téléphone, e-mail, horaires d’ouverture et formulaire de contact relayé sur WhatsApp.",
  },
  hero: {
    eyebrow: "Contact · NUBI",
    title: "Une table, un message.",
    lede: "Réserver une table, fêter un anniversaire, privatiser le lieu ou demander une précision : écrivez-nous. L’équipe répond du mardi au dimanche, et la réservation en ligne prend une minute.",
  },
  coordonnees: {
    eyebrow: "01 / Informations",
    title: "Tout ce qu’il faut pour nous joindre.",
    lede: "Trois façons de rejoindre NUBI — sur place, par téléphone ou par message.",
    trouver: { label: "Nous trouver", note: "Togbin, sur la Route des Pêches", action: "Voir l’itinéraire" },
    appeler: { label: "Nous appeler", note: "Du mardi au dimanche", action: "Appeler NUBI" },
    ecrire: { label: "Nous écrire", note: "Nous répondons rapidement", action: "Écrire un message" },
  },
  horaires: {
    eyebrow: "02 / Horaires",
    title: "Ouvert du mardi au dimanche.",
    lede: "La maison ouvre à dix-huit heures. Elle ferme à une heure, et à trois heures les vendredi et samedi.",
    note: "L’accès est libre. Les tables se réservent, surtout le week-end.",
  },
  carte: {
    eyebrow: "03 / Localisation",
    title: "Nous trouver.",
    lede: "À Togbin, sur la Route des Pêches. Le tube d’orange qui dessine la façade se voit dès la nuit tombée.",
    link: "Ouvrir dans Google Maps",
    iframeTitle: "Carte Google Maps du NUBI, Togbin, Cotonou",
  },
  message: {
    eyebrow: "04 / Message",
    title: "Votre demande en une fois.",
    lede: "Une demande particulière, un événement privé ou une question concernant NUBI ? Laissez-nous un message : il part sur WhatsApp, par appel ou par e-mail, et une personne vous répond.",
    nom: "Nom",
    nomPlaceholder: "Votre nom",
    telephone: "Téléphone",
    telephonePlaceholder: "01 90 00 00 00",
    email: "Adresse email",
    emailPlaceholder: "vous@exemple.com",
    objet: "Objet",
    texte: "Votre message",
    textePlaceholder: "Écrivez votre message…",
    submit: "Préparer le message",
    erreurNom: "Indiquez votre nom, pour que l’on sache à qui répondre.",
    erreurCoordonnee: "Laissez un téléphone ou un e-mail : sinon rien ne peut vous revenir.",
    erreurTexte: "Écrivez votre demande, même en une ligne.",
    succes: "Votre message est prêt.",
    succesLede: "Relisez-le, puis envoyez-le : l’équipe répond du mardi au dimanche.",
    whatsapp: "Continuer sur WhatsApp",
    appel: "Appeler NUBI",
    mail: "Écrire un e-mail",
    direct: "Écrire directement sur WhatsApp",
    relire: "Modifier le message",
    note: "Rien n’est enregistré sur ce site : votre message part sur WhatsApp, par appel ou par e-mail, et c’est une personne qui le lit.",
  },
  bandeau: {
    title: "À bientôt chez NUBI.",
    lede: "La terrasse, le bar et la nuit — et bientôt le restaurant gastronomique — votre prochaine soirée commence ici, à Cotonou.",
    primary: { label: "Réserver une table", href: "/book" },
    secondary: { label: "Voir la carte", href: "/carte" },
  },
};

/** Les objets proposés avant d'écrire : le message part déjà structuré. */
export const OBJETS = [
  "Une question",
  "Une réservation",
  "Un anniversaire",
  "Une privatisation",
  "Le restaurant gastronomique",
  "Une liste d’attente",
] as const;

export const OBJET_PAR_DEFAUT = "Une question";

/**
 * Le message pré-rempli, dans l'ordre où on le lit sur un téléphone.
 * L'objet et l'e-mail ne sortent que s'ils apportent quelque chose.
 */
export function messageContact(champs: {
  nom: string;
  telephone: string;
  email: string;
  objet: string;
  texte: string;
}) {
  const lignes = [`Bonjour NUBI — ${champs.objet.toLowerCase()}.`, "", champs.texte.trim(), "", `Nom : ${champs.nom.trim()}`];

  if (champs.telephone.trim()) lignes.push(`Téléphone : ${champs.telephone.trim()}`);
  if (champs.email.trim()) lignes.push(`E-mail : ${champs.email.trim()}`);

  return lignes.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
