/* =========================================================
   NUBI — Textes des écrans d'authentification.

   Couvre /login et /register, deux pages jumelles : les libellés
   de champs, placeholders, aria-labels du mot de passe et messages
   d'erreur validés côté client vivent dans `shared` ; chaque écran
   garde sa section propre. Aucun message renvoyé par /api/auth/*
   n'est traduit ici — ce sont les libellés du formulaire, pas le
   contrat de l'API.
========================================================= */

export const authFr = {
  /* --- Champs et erreurs communs aux deux écrans --- */
  shared: {
    labelEmail: "Adresse email",
    labelPassword: "Mot de passe",
    emailPlaceholder: "vous@exemple.com",
    showPasswordAria: "Afficher le mot de passe",
    hidePasswordAria: "Masquer le mot de passe",
    missingFields: "Veuillez remplir tous les champs.",
    genericError: "Une erreur est survenue.",
    loginLink: "Se connecter",
    registerLink: "Créer un compte",
  },

  /* --- Connexion --- */
  login: {
    imageAlt: "Cocktails au comptoir NUBI",
    heroEyebrow: "NUBI · Espace personnel",
    heroTitleOne: "Retrouvez",
    heroTitleTwo: "votre table,",
    heroTitleAccent: "votre nuit.",
    heroLead:
      "Connectez-vous pour retrouver vos réservations, suivre vos paiements et prolonger votre expérience chez NUBI, entre la table et la piste.",
    heroAddress: "Togbin · Route des Pêches · Cotonou",
    eyebrow: "Bon retour",
    title: "Se connecter",
    lead: "Accédez à vos réservations et à votre espace personnel NUBI.",
    passwordPlaceholder: "Votre mot de passe",
    forgotPassword: "Mot de passe oublié ?",
    submit: "Se connecter",
    submitting: "Connexion...",
    noAccount: "Vous n’avez pas encore de compte ?",
  },

  /* --- Création de compte --- */
  register: {
    imageAlt: "Salon de la terrasse NUBI",
    heroEyebrow: "NUBI · Rejoindre",
    heroTitleOne: "Une table.",
    heroTitleTwo: "Un moment.",
    heroTitleAccent: "Une expérience.",
    heroLead:
      "Créez votre compte pour réserver la table, la terrasse ou la nuit, retrouver votre historique et profiter pleinement de l’univers NUBI.",
    heroTags: "Bar · Restaurant · Nightlife",
    eyebrow: "Bienvenue chez NUBI",
    title: "Créer un compte",
    lead: "Quelques informations suffisent pour créer votre espace personnel.",
    labelFirstName: "Prénom",
    firstNamePlaceholder: "Votre prénom",
    labelLastName: "Nom",
    lastNamePlaceholder: "Votre nom",
    passwordPlaceholder: "Minimum 8 caractères",
    labelConfirm: "Confirmer le mot de passe",
    confirmPlaceholder: "Retapez votre mot de passe",
    terms:
      "J’accepte les conditions d’utilisation et la politique de confidentialité de NUBI.",
    submit: "Créer mon compte",
    submitting: "Création du compte...",
    passwordTooShort: "Le mot de passe doit contenir au moins 8 caractères.",
    passwordMismatch: "Les mots de passe ne correspondent pas.",
    hasAccount: "Vous avez déjà un compte ?",
  },
};

export type AuthText = typeof authFr;

export const authEn: AuthText = {
  /* --- Fields and errors shared by both screens --- */
  shared: {
    labelEmail: "Email address",
    labelPassword: "Password",
    emailPlaceholder: "you@example.com",
    showPasswordAria: "Show password",
    hidePasswordAria: "Hide password",
    missingFields: "Please fill in all fields.",
    genericError: "Something went wrong.",
    loginLink: "Sign in",
    registerLink: "Create an account",
  },

  /* --- Sign in --- */
  login: {
    imageAlt: "Cocktails at the NUBI bar",
    heroEyebrow: "NUBI · Personal space",
    heroTitleOne: "Back to",
    heroTitleTwo: "your table,",
    heroTitleAccent: "your night.",
    heroLead:
      "Sign in to find your reservations, follow your payments and carry on your experience at NUBI, between the table and the dance floor.",
    heroAddress: "Togbin · Route des Pêches · Cotonou",
    eyebrow: "Welcome back",
    title: "Sign in",
    lead: "Access your reservations and your personal NUBI space.",
    passwordPlaceholder: "Your password",
    forgotPassword: "Forgot your password?",
    submit: "Sign in",
    submitting: "Signing in...",
    noAccount: "Don’t have an account yet?",
  },

  /* --- Account creation --- */
  register: {
    imageAlt: "The NUBI terrace lounge",
    heroEyebrow: "NUBI · Join us",
    heroTitleOne: "A table.",
    heroTitleTwo: "A moment.",
    heroTitleAccent: "An experience.",
    heroLead:
      "Create your account to book the table, the terrace or the night, keep your history and make the most of the NUBI universe.",
    heroTags: "Bar · Restaurant · Nightlife",
    eyebrow: "Welcome to NUBI",
    title: "Create an account",
    lead: "A few details are all it takes to open your personal space.",
    labelFirstName: "First name",
    firstNamePlaceholder: "Your first name",
    labelLastName: "Last name",
    lastNamePlaceholder: "Your last name",
    passwordPlaceholder: "8 characters minimum",
    labelConfirm: "Confirm password",
    confirmPlaceholder: "Retype your password",
    terms:
      "I accept NUBI’s terms of use and privacy policy.",
    submit: "Create my account",
    submitting: "Creating your account...",
    passwordTooShort: "The password must be at least 8 characters long.",
    passwordMismatch: "The passwords do not match.",
    hasAccount: "Already have an account?",
  },
};
