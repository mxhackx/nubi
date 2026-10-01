/* =========================================================
   NUBI — Textes de la page Contact.

   Page formulaire : labels, placeholders, aide, messages de
   succès/erreur et titres de cadres sont tous des clés. Les
   coordonnées affichées (adresse, téléphone, email) restent des
   faits issus de brand.ts ; les horaires viennent de t.ui.hours.
========================================================= */

export const contactFr = {
  /* --- Hero --- */
  heroEyebrow: "Contact · NUBI",
  heroTitle: "Une table,",
  heroAccent: "un message.",
  heroLead:
    "Réserver une table, fêter un anniversaire, privatiser le lieu ou demander une précision : écrivez-nous. L'équipe répond rapidement, et la réservation en ligne prend une minute.",
  heroLocation: "Cotonou",

  /* --- Coordonnées --- */
  infoEyebrow: "Informations",
  infoTitle: "Tout ce qu'il faut",
  infoAccent: "pour nous trouver.",
  infoLead:
    "Trois façons de rejoindre NUBI — sur place, par téléphone ou par message. Nous répondons à toutes les demandes.",
  findLabel: "Nous trouver",
  callLabel: "Nous appeler",
  writeLabel: "Nous écrire",
  callNote: "Du mardi au dimanche",
  writeNote: "Nous répondons rapidement",

  /* --- Horaires --- */
  hoursLabel: "Horaires d'ouverture",

  /* --- Carte --- */
  mapEyebrow: "Localisation",
  mapTitle: "Nous trouver.",
  mapLink: "Ouvrir dans Google Maps",
  mapFrameTitle: "NUBI — Cotonou, Bénin",

  /* --- Message --- */
  messageEyebrow: "Message",
  messageTitle: "Votre demande",
  messageAccent: "en une fois.",
  messageLead:
    "Une demande particulière, un événement privé ou une question concernant NUBI ? Laissez-nous un message, l'équipe vous répond.",
  bookingCaption: "Pour une réservation",

  /* --- Formulaire --- */
  nameLabel: "Nom",
  namePlaceholder: "Votre nom",
  phoneLabel: "Téléphone",
  phonePlaceholder: "01 90 00 00 00",
  phoneHelper: "Sélectionnez votre pays puis saisissez votre numéro.",
  emailLabel: "Adresse email",
  emailPlaceholder: "vous@exemple.com",
  messageLabel: "Votre message",
  messagePlaceholder: "Écrivez votre message...",
  formNote:
    "Votre demande sera transmise directement à l'équipe NUBI.",
  submit: "Envoyer le message",
  submitting: "Envoi...",
  success: "Votre message a bien été envoyé.",
  error: "Impossible de contacter le serveur. Veuillez réessayer.",

  /* --- Bandeau de réservation --- */
  bannerTitle: "À bientôt",
  bannerAccent: "chez NUBI.",
  bannerLead:
    "La table, la terrasse ou la nuit — votre prochaine soirée commence ici, à Cotonou.",
};

export type ContactText = typeof contactFr;

export const contactEn: ContactText = {
  /* --- Hero --- */
  heroEyebrow: "Contact · NUBI",
  heroTitle: "A table,",
  heroAccent: "a message.",
  heroLead:
    "Book a table, celebrate a birthday, take over the venue or ask for a detail: write to us. The team replies quickly, and booking online takes a minute.",
  heroLocation: "Cotonou",

  /* --- Details --- */
  infoEyebrow: "Information",
  infoTitle: "Everything you need",
  infoAccent: "to find us.",
  infoLead:
    "Three ways to reach NUBI — in person, by phone or by message. We answer every request.",
  findLabel: "Find us",
  callLabel: "Call us",
  writeLabel: "Write to us",
  callNote: "Tuesday to Sunday",
  writeNote: "We reply quickly",

  /* --- Opening hours --- */
  hoursLabel: "Opening hours",

  /* --- Map --- */
  mapEyebrow: "Location",
  mapTitle: "Find us.",
  mapLink: "Open in Google Maps",
  mapFrameTitle: "NUBI — Cotonou, Benin",

  /* --- Message --- */
  messageEyebrow: "Message",
  messageTitle: "A question?",
  messageAccent: "Write to us.",
  messageLead:
    "A special request, a private event or something you would like to know about NUBI? Leave us a message and the team will reply.",
  bookingCaption: "For a reservation",

  /* --- Form --- */
  nameLabel: "Name",
  namePlaceholder: "Your name",
  phoneLabel: "Phone",
  phonePlaceholder: "01 90 00 00 00",
  phoneHelper: "Select your country, then enter your number.",
  emailLabel: "Email address",
  emailPlaceholder: "you@example.com",
  messageLabel: "Your message",
  messagePlaceholder: "Write your message...",
  formNote: "Your request goes straight to the NUBI team.",
  submit: "Send message",
  submitting: "Sending...",
  success: "Your message has been sent.",
  error: "Could not reach the server. Please try again.",

  /* --- Reservation banner --- */
  bannerTitle: "See you",
  bannerAccent: "at NUBI.",
  bannerLead:
    "The table, the terrace or the night — your next evening starts here, in Cotonou.",
};
