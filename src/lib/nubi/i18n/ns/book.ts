/* =========================================================
   NUBI — Textes de la page de réservation.

   Couvre le parcours en six étapes (date, espace, heure,
   invités, informations, confirmation), le récapitulatif latéral,
   les messages de validation et la section contact. Les données
   techniques restent en français : ids d'espace envoyés à l'API
   (TERRASSE / RESTAURANT / BOITE), occasions enregistrées en base,
   créneaux horaires et montants. Seuls les intitulés affichés sont
   traduits.
========================================================= */

export const bookFr = {
  /* --- Hero --- */
  heroEyebrow: "NUBI · Réservation",
  heroTitle: "Réservez",
  heroAccent: "votre soirée.",
  heroLead:
    "Une date, un univers, une heure. La terrasse, la table ou la nuit — votre expérience NUBI se compose ici, à Cotonou.",

  /* --- Barre d'étapes --- */
  steps: ["Date", "Espace", "Heure", "Invités", "Informations", "Paiement"],
  stepKicker: "Étape {n}",

  /* --- Espaces (le nom affiché est une clé du dictionnaire,
         l'id local et la valeur API restent français) --- */
  spaces: {
    terrasse: {
      label: "Terrasse",
      description: "Un espace extérieur, calme et convivial.",
    },
    gastro: {
      label: "Restaurant gastronomique",
      description: "Notre espace gastronomique principal.",
    },
    boite: {
      label: "Boîte de nuit",
      description: "Une ambiance nocturne, musicale et festive.",
    },
  },

  /* --- Calendrier --- */
  calendarDayNames: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],

  /* --- Titres et légendes des étapes --- */
  step1Title: "Choisissez votre date",
  step1Sub:
    "Sélectionnez le jour auquel vous souhaitez profiter de votre expérience.",
  step2Title: "Choisissez votre espace",
  step3Title: "Choisissez votre heure",
  step4Title: "Combien serez-vous ?",
  step5Title: "Vos informations",
  step5Sub:
    "Ces informations nous permettront de vous contacter concernant votre réservation.",
  step6Title: "Confirmez votre réservation",
  step6SubSaved: "Votre réservation est enregistrée.",
  step6SubCheck:
    "Vérifiez les informations ci-dessous avant de confirmer votre réservation.",

  /* --- Étape invités --- */
  guestsLabel: "Nombre de personnes",
  guestsMax: "Maximum 8 personnes",
  continue: "Continuer",

  /* --- Formulaire d'informations --- */
  nameLabel: "Nom complet",
  namePlaceholder: "Votre nom",
  emailLabel: "Adresse email",
  emailPlaceholder: "vous@exemple.com",
  phoneLabel: "Numéro de téléphone",
  phonePlaceholder: "01 90 00 00 00",
  phoneHelp: "Sélectionnez votre pays puis renseignez votre numéro.",
  occasionLabel: "Occasion",
  occasionPlaceholder: "Sélectionner une occasion",
  /* La valeur part en base : elle reste la chaîne française. */
  occasions: [
    { value: "Aucune occasion particulière", label: "Aucune occasion particulière" },
    { value: "Anniversaire", label: "Anniversaire" },
    { value: "Dîner romantique", label: "Dîner romantique" },
    { value: "Déjeuner professionnel", label: "Déjeuner professionnel" },
    { value: "Réunion", label: "Réunion" },
    { value: "Autre", label: "Autre" },
  ],
  notesLabel: "Notes",
  notesPlaceholder: "Une demande particulière ?",
  reviewCta: "Vérifier ma réservation",

  /* --- Récapitulatif et confirmation --- */
  recapKicker: "Votre réservation",
  recapTitle: "Récapitulatif",
  labelDate: "Date",
  labelSpace: "Espace",
  labelTime: "Heure",
  labelGuests: "Invités",
  labelDeposit: "Acompte",
  personOne: "personne",
  personMany: "personnes",
  notSelectedDate: "Non sélectionnée",
  notSelectedSpace: "Non sélectionné",
  notSelectedTime: "Non sélectionnée",
  referenceLabel: "Référence de votre réservation",
  referenceSaved:
    "Conservez cette référence, elle vous sera demandée par l'équipe NUBI. Vos réservations restent également visibles dans votre espace personnel.",
  viewAccount: "Voir mon compte",
  newBooking: "Nouvelle réservation",
  saving: "Enregistrement...",
  confirmCta: "Confirmer ma réservation",
  confirmNote:
    "Votre réservation est enregistrée dès confirmation. La référence NUBI s'affiche ici et dans votre espace personnel.",
  previousStep: "Étape précédente",

  /* --- Messages de validation et d'erreur --- */
  errorIncompleteFlow: "Veuillez compléter votre réservation.",
  errorName: "Veuillez renseigner votre nom.",
  errorEmail: "Veuillez renseigner votre adresse email.",
  errorEmailValid: "Veuillez renseigner une adresse email valide.",
  errorPhone: "Veuillez renseigner votre numéro de téléphone.",
  errorBookingIncomplete: "Votre réservation est incomplète.",
  errorSave:
    "Une erreur est survenue lors de l'enregistrement de votre réservation.",

  /* --- Section contact --- */
  contactEyebrow: "NUBI · Cotonou",
  contactTitle: "Une question",
  contactAccent: "avant de réserver ?",
  contactLead: "L'équipe NUBI vous répond du mardi au dimanche.",
  contactWrite: "Écrire à l'équipe",
  contactCarte: "Découvrir la carte",
  hoursTitle: "Horaires",
  hoursClosed: "Fermé",
  coordsTitle: "Coordonnées",
  universesTitle: "Nos univers",
  instagram: "Instagram",
};

export type BookText = typeof bookFr;

export const bookEn: BookText = {
  /* --- Hero --- */
  heroEyebrow: "NUBI · Booking",
  heroTitle: "Book",
  heroAccent: "your evening.",
  heroLead:
    "One date, one universe, one time. The terrace, the table or the night — your NUBI experience takes shape here, in Cotonou.",

  /* --- Progress bar --- */
  steps: ["Date", "Space", "Time", "Guests", "Information", "Payment"],
  stepKicker: "Step {n}",

  /* --- Spaces (the display name is dictionary chrome;
         the local id and the API value stay in French) --- */
  spaces: {
    terrasse: {
      label: "Terrace",
      description: "An outdoor space, calm and sociable.",
    },
    gastro: {
      label: "Fine dining",
      description: "Our main restaurant room.",
    },
    boite: {
      label: "Nightclub",
      description: "A nocturnal mood — music, and celebration.",
    },
  },

  /* --- Calendar --- */
  calendarDayNames: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],

  /* --- Step titles and captions --- */
  step1Title: "Choose your date",
  step1Sub: "Select the day you would like to enjoy your experience.",
  step2Title: "Choose your space",
  step3Title: "Choose your time",
  step4Title: "How many will you be?",
  step5Title: "Your details",
  step5Sub:
    "This information will let us reach you about your reservation.",
  step6Title: "Confirm your reservation",
  step6SubSaved: "Your reservation is saved.",
  step6SubCheck:
    "Check the details below before confirming your reservation.",

  /* --- Guests step --- */
  guestsLabel: "Number of guests",
  guestsMax: "Maximum 8 guests",
  continue: "Continue",

  /* --- Information form --- */
  nameLabel: "Full name",
  namePlaceholder: "Your name",
  emailLabel: "Email address",
  emailPlaceholder: "you@example.com",
  phoneLabel: "Phone number",
  phonePlaceholder: "01 90 00 00 00",
  phoneHelp: "Select your country, then enter your number.",
  occasionLabel: "Occasion",
  occasionPlaceholder: "Select an occasion",
  /* The value is stored as entered: it stays the French string. */
  occasions: [
    { value: "Aucune occasion particulière", label: "No special occasion" },
    { value: "Anniversaire", label: "Birthday" },
    { value: "Dîner romantique", label: "Romantic dinner" },
    { value: "Déjeuner professionnel", label: "Business lunch" },
    { value: "Réunion", label: "Meeting" },
    { value: "Autre", label: "Other" },
  ],
  notesLabel: "Notes",
  notesPlaceholder: "A special request?",
  reviewCta: "Review my reservation",

  /* --- Summary and confirmation --- */
  recapKicker: "Your reservation",
  recapTitle: "Summary",
  labelDate: "Date",
  labelSpace: "Space",
  labelTime: "Time",
  labelGuests: "Guests",
  labelDeposit: "Deposit",
  personOne: "guest",
  personMany: "guests",
  notSelectedDate: "Not selected",
  notSelectedSpace: "Not selected",
  notSelectedTime: "Not selected",
  referenceLabel: "Your reservation reference",
  referenceSaved:
    "Keep this reference — the NUBI team will ask for it. Your reservations also remain visible in your personal space.",
  viewAccount: "View my account",
  newBooking: "New booking",
  saving: "Saving...",
  confirmCta: "Confirm my reservation",
  confirmNote:
    "Your reservation is saved as soon as you confirm. The NUBI reference appears here and in your personal space.",
  previousStep: "Previous step",

  /* --- Validation and error messages --- */
  errorIncompleteFlow: "Please complete your reservation.",
  errorName: "Please enter your name.",
  errorEmail: "Please enter your email address.",
  errorEmailValid: "Please enter a valid email address.",
  errorPhone: "Please enter your phone number.",
  errorBookingIncomplete: "Your reservation is incomplete.",
  errorSave: "An error occurred while saving your reservation.",

  /* --- Contact section --- */
  contactEyebrow: "NUBI · Cotonou",
  contactTitle: "A question",
  contactAccent: "before booking?",
  contactLead: "The NUBI team answers from Tuesday to Sunday.",
  contactWrite: "Write to the team",
  contactCarte: "Discover the menu",
  hoursTitle: "Hours",
  hoursClosed: "Closed",
  coordsTitle: "Contact details",
  universesTitle: "Our worlds",
  instagram: "Instagram",
};
