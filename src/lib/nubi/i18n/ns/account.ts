/* =========================================================
   NUBI — Textes de la page compte

   Les données de réservation (références, espaces, montants, dates)
   viennent de l'API et restent en français ; seuls les libellés de
   l'interface sont traduits — y compris les badges de statut, indexés
   par code pour ne jamais dépendre de la traduction d'une valeur base.
========================================================= */

export const accountFr = {
  /* --- En-tête --- */
  heroEyebrow: "Espace personnel",
  heroTitle: "Mon",
  heroTitleAccent: "compte.",
  heroLead:
    "Retrouvez vos réservations, vos informations personnelles et votre historique chez NUBI, entre la table, la terrasse et la nuit.",
  backToHome: "Retour à l'accueil",

  /* --- Barre latérale --- */
  visitor: "Visiteur",
  memberBadge: "Membre NUBI",
  notConnected: "Non connecté",
  linkReservations: "Réservations",
  linkProfile: "Informations personnelles",
  linkPayments: "Paiements",
  linkSettings: "Paramètres",
  signingOut: "Déconnexion...",
  signOut: "Se déconnecter",
  signIn: "Se connecter",

  /* --- Réservations --- */
  activityEyebrow: "Votre activité",
  reservationsTitle: "Réservations",
  newReservation: "Nouvelle réservation",
  tabUpcoming: "À venir",
  tabHistory: "Historique",
  loadingTitle: "Chargement",
  loadingText: "Vos réservations NUBI se chargent.",
  loadError: "Impossible de charger votre compte.",
  loginTitle: "Connectez-vous",
  loginText:
    "Vos réservations vous attendent. Connectez-vous à votre espace NUBI pour les retrouver, ou créez un compte pour votre prochaine venue.",
  createAccount: "Créer un compte",
  emptyTitle: "Aucune réservation",
  emptyText: "Vous n'avez aucune réservation dans cette section.",
  emptyCta: "Réserver une table",

  /* --- Fiche de réservation --- */
  statusLabels: {
    confirmed: "Confirmée",
    pending: "En attente",
    completed: "Terminée",
    cancelled: "Annulée",
    no_show: "Non présenté",
  },
  paymentStatusLabels: {
    PENDING: "En attente",
    PAID: "Payé",
    FAILED: "Échoué",
    REFUNDED: "Remboursé",
  },
  guestsOne: "personne",
  guestsMany: "personnes",
  paymentLabel: "Paiement",
  viewReservationAria: "Voir {reference}",

  /* --- Profil --- */
  profileEyebrow: "Compte",
  profileTitle: "Informations personnelles",
  cancel: "Annuler",
  saving: "Enregistrement...",
  save: "Enregistrer",
  edit: "Modifier",
  labelName: "Nom",
  labelEmail: "Email",
  labelPhone: "Téléphone",
  labelLocation: "Localisation",
  locationValue: "Cotonou, Bénin",
  notProvided: "Non renseigné",
  profileSaveError: "Impossible de modifier le profil.",

  /* --- Paiements --- */
  paymentsEyebrow: "Transactions",
  paymentsTitle: "Paiements",
  thReservation: "Réservation",
  thDate: "Date",
  thAmount: "Montant",
  noPaymentsMember: "Aucun paiement confirmé sur votre compte pour le moment.",
  noPaymentsGuest: "Connectez-vous pour retrouver vos paiements.",
  paymentConfirmed: "Paiement confirmé",

  /* --- Paramètres --- */
  settingsEyebrow: "Préférences",
  settingsTitle: "Paramètres",
  notificationsTitle: "Notifications",
  notificationsDescription: "Gérer les emails et rappels de réservation",
  securityTitle: "Sécurité",
  securityDescription: "Mot de passe et sécurité du compte",
  privacyTitle: "Confidentialité",
  privacyDescription: "Gérer vos données personnelles",
  signOutError: "Impossible de se déconnecter.",
};

export type AccountText = typeof accountFr;

export const accountEn: AccountText = {
  /* --- En-tête --- */
  heroEyebrow: "Personal space",
  heroTitle: "My",
  heroTitleAccent: "account.",
  heroLead:
    "Find your reservations, your personal details and your history at NUBI — between the table, the terrace and the night.",
  backToHome: "Back to home",

  /* --- Barre latérale --- */
  visitor: "Guest",
  memberBadge: "NUBI member",
  notConnected: "Not signed in",
  linkReservations: "Reservations",
  linkProfile: "Personal information",
  linkPayments: "Payments",
  linkSettings: "Settings",
  signingOut: "Signing out...",
  signOut: "Sign out",
  signIn: "Sign in",

  /* --- Réservations --- */
  activityEyebrow: "Your activity",
  reservationsTitle: "Reservations",
  newReservation: "New reservation",
  tabUpcoming: "Upcoming",
  tabHistory: "History",
  loadingTitle: "Loading",
  loadingText: "Your NUBI reservations are loading.",
  loadError: "Unable to load your account.",
  loginTitle: "Sign in",
  loginText:
    "Your reservations are waiting. Sign in to your NUBI space to find them, or create an account for your next visit.",
  createAccount: "Create an account",
  emptyTitle: "No reservations",
  emptyText: "You have no reservations in this section.",
  emptyCta: "Book a table",

  /* --- Fiche de réservation --- */
  statusLabels: {
    confirmed: "Confirmed",
    pending: "Pending",
    completed: "Completed",
    cancelled: "Cancelled",
    no_show: "No-show",
  },
  paymentStatusLabels: {
    PENDING: "Pending",
    PAID: "Paid",
    FAILED: "Failed",
    REFUNDED: "Refunded",
  },
  guestsOne: "guest",
  guestsMany: "guests",
  paymentLabel: "Payment",
  viewReservationAria: "View {reference}",

  /* --- Profil --- */
  profileEyebrow: "Account",
  profileTitle: "Personal information",
  cancel: "Cancel",
  saving: "Saving...",
  save: "Save",
  edit: "Edit",
  labelName: "Name",
  labelEmail: "Email",
  labelPhone: "Phone",
  labelLocation: "Location",
  locationValue: "Cotonou, Benin",
  notProvided: "Not provided",
  profileSaveError: "Unable to update your profile.",

  /* --- Paiements --- */
  paymentsEyebrow: "Transactions",
  paymentsTitle: "Payments",
  thReservation: "Reservation",
  thDate: "Date",
  thAmount: "Amount",
  noPaymentsMember: "No confirmed payments on your account yet.",
  noPaymentsGuest: "Sign in to find your payments.",
  paymentConfirmed: "Payment confirmed",

  /* --- Paramètres --- */
  settingsEyebrow: "Preferences",
  settingsTitle: "Settings",
  notificationsTitle: "Notifications",
  notificationsDescription: "Manage emails and reservation reminders",
  securityTitle: "Security",
  securityDescription: "Password and account security",
  privacyTitle: "Privacy",
  privacyDescription: "Manage your personal data",
  signOutError: "Unable to sign out.",
};
