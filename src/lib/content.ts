/* =========================================================
   NUBI — CONTENU DU LIEU

   Repris du projet NUBI existant (brand, horaires, événements,
   avis, carte). Les visuels sont dans public/images.
   Les prix ne sont pas communiqués : ils n’apparaissent nulle part.
========================================================= */

export const NUBI = {
  name: "NUBI",
  baseline: "Bar · Restaurant · Nightlife",
  pitch:
    "Une expérience nocturne premium où la gastronomie, les cocktails et le lifestyle se croisent, de la terrasse à la piste.",
  legal: "NUBI — Cotonou, Bénin",
} as const;

export const CONTACT = {
  district: "Togbin",
  street: "Route des Pêches",
  city: "Cotonou",
  country: "Bénin",
  addressLine: "Togbin · Route des Pêches · Cotonou",
  phoneDisplay: "+229 01 67 21 03 32",
  phoneDial: "+2290167210332",
  whatsapp: "https://wa.me/2290167210332",
  email: "bonjour@nubi.bj",
  instagram: "https://www.instagram.com/nubi.cotonou",
  maps: "https://www.google.com/maps/search/?api=1&query=NUBI+Togbin+Route+des+Peches+Cotonou+Benin",
} as const;

export const HOURS = [
  { days: "Mardi — Jeudi", time: "18:00 — 01:00" },
  { days: "Vendredi — Samedi", time: "18:00 — 03:00" },
  { days: "Dimanche", time: "18:00 — 01:00" },
  { days: "Lundi", time: "Fermé" },
] as const;

export const NAV = [
  { name: "Le lieu", href: "#lieu" },
  { name: "Événements", href: "#evenements" },
  { name: "Galerie", href: "#galerie" },
  { name: "Avis", href: "#avis" },
  { name: "Contact", href: "#contact" },
] as const;

/* Les cinq entrées tiennent en trois cartes sous 768 px : la maison,
   la nuit, et ce qui reste quand on veut parler à quelqu'un.
   Les fonds viennent de la palette — brun, vin, brun profond. */
export const NAV_CARDS = [
  {
    label: "La maison",
    href: "#lieu",
    bgColor: "var(--color-brand)",
    textColor: "var(--color-canvas)",
    links: [
      { label: "Le lieu", href: "#lieu" },
      { label: "Galerie", href: "#galerie" },
    ],
  },
  {
    label: "Les nuits",
    href: "#evenements",
    bgColor: "var(--color-wine)",
    textColor: "var(--color-canvas)",
    links: [
      { label: "Événements", href: "#evenements" },
      { label: "Avis", href: "#avis" },
    ],
  },
  {
    label: "Nous joindre",
    href: "#contact",
    bgColor: "var(--color-brand-deep)",
    textColor: "var(--color-canvas)",
    links: [
      { label: "Contact", href: "#contact" },
      { label: "Réserver", href: "/reserver" },
    ],
  },
];

/* ---------------------------------------------------------
   LES ESPACES — l’ordre de visite : dehors, la salle, la nuit.
--------------------------------------------------------- */

export type Space = {
  slug: string;
  name: string;
  number: string;
  status: "open" | "soon";
  /** Une phrase, lisible sur une image : la charte veut court et net. */
  teaser: string;
  lede: string;
  image: string;
  alt: string;
};

export const SPACES: Space[] = [
  {
    slug: "terrasses",
    name: "Les terrasses",
    number: "01",
    status: "open",
    teaser: "Un verre au soleil, puis le dîner.",
    lede: "Cabanes, transats et couchers de soleil sur la Route des Pêches. On y vient pour un verre, on y dîne, la lumière fait le reste.",
    image: "/images/terrasse-cabanes-alignees.webp",
    alt: "Terrasses du NUBI au coucher du soleil",
  },
  {
    slug: "bar-et-nuit",
    name: "Le bar et la nuit",
    number: "02",
    status: "open",
    teaser: "Comptoir, cocktails, et la musique qui monte.",
    lede: "Comptoir, cocktails signatures et sélection musicale qui monte. Après minuit, le NUBI change de température.",
    image: "/images/bar-neon-comptoir.webp",
    alt: "Comptoir du bar et néons",
  },
  {
    slug: "restaurant",
    name: "Restaurant gastronomique",
    number: "03",
    status: "soon",
    teaser: "Une salle à part, un chef, un menu qui se suit.",
    lede: "Une salle à part, un chef, un menu qui se suit. Ouverture annoncée — la liste d’attente est ouverte.",
    image: "/images/evenement-grande-table.webp",
    alt: "Grande table dressée pour le restaurant gastronomique",
  },
];

/* ---------------------------------------------------------
   ÉVÉNEMENTS — la landing n’en montre jamais plus de trois.
--------------------------------------------------------- */

export type NubiEvent = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  startsAt: string;
  endsAt: string;
  place: string;
  image: string;
  alt: string;
};

export const EVENTS: NubiEvent[] = [
  {
    slug: "nubi-sunset",
    title: "NUBI Sunset",
    category: "Sunset",
    excerpt:
      "La terrasse ralentit le temps : premiers cocktails, assiettes à partager, musique qui suit la descente du soleil.",
    startsAt: "2026-10-09T18:00:00-01:00",
    endsAt: "2026-10-09T23:00:00-01:00",
    place: "Les terrasses",
    image: "/images/soiree-terrasse-bar.webp",
    alt: "Soirée sunset sur la terrasse du NUBI",
  },
  {
    slug: "nubi-private",
    title: "NUBI Private",
    category: "Privatisation",
    excerpt:
      "Le lieu se privatise pour une occasion : carte pensée pour la soirée, service dédié, décor réglé à l’avance.",
    startsAt: "2026-10-10T19:00:00-01:00",
    endsAt: "2026-10-11T01:00:00-01:00",
    place: "Sur toute la maison",
    image: "/images/evenement-table-fleurs.webp",
    alt: "Table privée fleurie lors d’une privatisation",
  },
  {
    slug: "nubi-special",
    title: "NUBI Special",
    category: "Spécial",
    excerpt:
      "Une édition à part : programmation prolongée et menu écrit pour la soirée, uniquement ce soir-là.",
    startsAt: "2026-10-17T19:00:00-01:00",
    endsAt: "2026-10-18T00:00:00-01:00",
    place: "Bar et nuit",
    image: "/images/soiree-bar-neon-4.webp",
    alt: "Ambiance de soirée spéciale au bar",
  },
  {
    slug: "nubi-after-dark",
    title: "NUBI After Dark",
    category: "Nightlife",
    excerpt:
      "À la tombée de la nuit, les lumières changent et la terrasse devient le point de départ d’une longue soirée.",
    startsAt: "2026-10-18T21:00:00-01:00",
    endsAt: "2026-10-19T02:00:00-01:00",
    place: "Bar et nuit",
    image: "/images/soiree-bar-neon-5.webp",
    alt: "NUBI After Dark, la nuit au bar",
  },
  {
    slug: "nubi-halloween",
    title: "NUBI Halloween",
    category: "Spécial",
    excerpt:
      "Une nuit hors du temps : dress code, décor travaillé et programmation jusqu’au bout de la nuit.",
    startsAt: "2026-10-31T20:00:00-01:00",
    endsAt: "2026-11-01T03:00:00-01:00",
    place: "Boîte de nuit",
    image: "/images/pre-ouverture-tapis-rouge.webp",
    alt: "Soirée Halloween au NUBI",
  },
];

/* ---------------------------------------------------------
   GALERIE
--------------------------------------------------------- */

/* Huit photos, rangées par paires : la galerie en fait quatre tas côte à côte,
   qui occupent toute la largeur du gabarit. L'ordre compte deux fois :
   · la première photo d'une paire est la carte du dessus — elle doit être
     lumineuse, sinon le tas se lit comme un rectangle noir dans la rangée ;
   · glisser la carte du dessus fait passer de la vue de jour à sa version de
     nuit, la paire tient donc un même moment du lieu, matin puis soir.
   L'ordre complet, lui, sert de défilement dans l'agrandissement. */
export const GALLERY = [
  { src: "/images/terrasse-vue-mer.webp", alt: "Vue sur la mer depuis la terrasse" },
  { src: "/images/nubi-nuit-illumine-1.webp", alt: "Façade du NUBI illuminée la nuit" },
  { src: "/images/terrasse-canapes-tresses.webp", alt: "Canapés tressés du salon de terrasse" },
  { src: "/images/facade-nuit-large.webp", alt: "Le NUBI de nuit, vue large" },
  { src: "/images/bar-cocktails-en-main.webp", alt: "Cocktails servis au comptoir" },
  { src: "/images/salle-neon-escaliers.webp", alt: "Escaliers et néons de la salle de nuit" },
  { src: "/images/plateau-fruits-mer-partage.webp", alt: "Plateau de fruits de mer à partager" },
  { src: "/images/plat-calamars-ail-persil.webp", alt: "Calamars à l’ail et au persil" },
];
/* ---------------------------------------------------------
   AVIS — trois proviennent de la base du site actuel, trois
   autres sont en attente de validation par le lieu.
--------------------------------------------------------- */

export type Review = {
  name: string;
  rating: number;
  content: string;
  context: string;
  pending?: boolean;
};

export const REVIEWS: Review[] = [
  {
    name: "Sarah A.",
    rating: 5,
    content:
      "Une atmosphère complètement différente de ce qu’on peut trouver à Cotonou. On vient pour dîner et finalement on reste toute la nuit.",
    context: "Dîner · Terrasse",
  },
  {
    name: "Kevin M.",
    rating: 5,
    content:
      "Le lieu change complètement entre le début de soirée et la nuit. L’ambiance est incroyable.",
    context: "Soirée · Bar et nuit",
  },
  {
    name: "Mélanie D.",
    rating: 4,
    content:
      "La terrasse est magnifique, la cuisine est soignée et le service crée vraiment une expérience.",
    context: "Déjeuner · Terrasse",
  },
  {
    name: "Rodrigue A.",
    rating: 5,
    content:
      "Les cocktails signatures valent le détour, et la musique reste juste ce qu’il faut pour parler sans crier.",
    context: "Afterwork · Bar",
    pending: true,
  },
  {
    name: "Nadège K.",
    rating: 5,
    content:
      "On a privatisé pour un anniversaire : tout était carré, du dressage de la table au service. Rien à gérer.",
    context: "Privatisation",
    pending: true,
  },
];

/* ---------------------------------------------------------
   LA CARTE — une sélection, pas l’exhaustivité.
--------------------------------------------------------- */

export const MENU_SELECTION = [
  {
    name: "Dragon Kiss",
    kind: "Cocktail signature",
    description: "Fruits rouges et coco, mousse légère sur fond de gin.",
    image: "/images/cocktail-dragon-kiss.webp",
  },
  {
    name: "Bourbon Sour Vanille",
    kind: "Cocktail",
    description: "Bourbon, vanille et citron — le verre qu’on commande une deuxième fois.",
    image: "/images/cocktail-bourbon-sour-vanille.webp",
  },
  {
    name: "Calamars à l’ail et au persil",
    kind: "À partager",
    description: "Calamars saisis, ail confit, persil et huile d’olive.",
    image: "/images/plat-calamars-ail-persil.webp",
  },
  {
    name: "Poisson braisé",
    kind: "Plat",
    description: "Poisson du jour braisé, sauces maison et accompagnement de saison.",
    image: "/images/plat-poisson-braise.webp",
  },
];
