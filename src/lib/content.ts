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
  /* La nuit se voit sur le compte, pas sur le site. Le bouton « Play » du
     hero de nuit y mène, onglet Réels : le compte n'a pas encore de lien
     propre pour une vidéo unique, et cette adresse est le seul endroit du
     dépôt où la changer le jour venu. */
  reels: "https://www.instagram.com/nubi.cotonou/reels/",
  maps: "https://www.google.com/maps/search/?api=1&query=NUBI+Togbin+Route+des+Peches+Cotonou+Benin",
} as const;

export const HOURS = [
  { days: "Mardi — Jeudi", time: "18:00 — 01:00" },
  { days: "Vendredi — Samedi", time: "18:00 — 03:00" },
  { days: "Dimanche", time: "18:00 — 01:00" },
  { days: "Lundi", time: "Fermé" },
] as const;

/* La barre du haut, dans l'ordre où elle se lit sur nubi : l'accueil,
   l'expérience en trois univers, la carte, la une, la maison. « Privatisation »
   et « Réserver » n'y sont pas : elles tiennent le bloc de droite, l'une en
   lien nu, l'autre en plaque.
   Deux de ses entrées ne sont pas des routes mais
   des groupes : `{ group: "univers" }` déplie les trois univers, dont les
   lignes se déduisent de SPACES — jamais recopiées ; `{ group: "maison" }`
   déplie « À propos » et « Contact », les deux pages du même compartiment.
   Les ancres s'écrivent "/#lieu", jamais "#lieu" : depuis /carte ou /book,
   une ancre nue pointerait une section qui n'existe pas sur la page courante. */
export type NavItem =
  | { name: string; href: string }
  | { group: "univers" }
  | { group: "maison" };

/* Le sol d'une page : « jour » partout dans la maison, « nuit » sur la page
   de la boîte. L'en-tête et le pied de page le reçoivent en prop et portent
   sa matière — voir `.barre` / `.barre-nuit` dans `globals.css`. */
export type Sol = "jour" | "nuit";

/* Les lignes du groupe « maison », dans l'ordre de lecture : on découvre la
   maison, puis on l'écrit. */
export const NAV_MAISON = [
  { name: "À propos", href: "/about" },
  { name: "Contact", href: "/contact" },
] as const;

export const NAV: NavItem[] = [
  { name: "Accueil", href: "/" },
  { group: "univers" },
  { name: "La carte", href: "/carte" },
  { name: "À la une", href: "/blog" },
  { group: "maison" },
];

/* Le pied de page ne garde que les sections de l'accueil qui n'ont pas de
   page à elles : le lieu et les avis. Tout le reste a sa route et se trouve
   déjà dans une colonne — le répéter ferait deux liens identiques à trois
   lignes d'écart. */
export const NAV_SECTIONS = [
  { name: "Le lieu", href: "/#lieu" },
  { name: "Avis", href: "/#avis" },
] as const;

/* Toutes les routes du site, dans l'ordre de la maisonnée : le visiteur se
   renseigne, choisit son univers, mange, voit ce qui s'y joue, réserve,
   privatise, puis parle à quelqu'un. Sert au panneau mobile et à la
   colonne « Le site » du pied de page. */
export const ROUTES = [
  { name: "Accueil", href: "/" },
  { name: "Les terrasses", href: "/terrasse" },
  { name: "Restaurant gastronomique", href: "/restaurant" },
  { name: "Boîte de nuit", href: "/club" },
  { name: "La carte", href: "/carte" },
  { name: "À la une", href: "/blog" },
  { name: "Privatisation", href: "/privatisation" },
  { name: "Contact", href: "/contact" },
  { name: "À propos", href: "/about" },
  { name: "Réserver", href: "/book" },
] as const;

/* Sous 768 px, le site entier tient en trois cartes de quatre entrées :
   la maison et ses univers, ce qu'on y mange et ce qu'on y vit, et ce qui
   reste quand on veut parler à quelqu'un. Les fonds viennent de la
   palette — brun, vin, brun profond.
   L'ordre suit celui de la barre du haut : Découvrir, les trois univers,
   la carte, les événements, puis privatisation et contact. « soon » marque
   une entrée encore fermée au public — la page existe, elle annonce. */
export const NAV_CARDS = [
  {
    label: "La maison",
    href: "/about",
    bgColor: "var(--color-brand)",
    textColor: "var(--color-canvas)",
    links: [
      { label: "Découvrir", href: "/about" },
      { label: "La terrasse", href: "/terrasse" },
      { label: "La nuit", href: "/club" },
      { label: "Le restaurant", href: "/restaurant", soon: true },
    ],
  },
  {
    label: "Les nuits",
    href: "/carte",
    bgColor: "var(--color-wine)",
    textColor: "var(--color-canvas)",
    links: [
      { label: "La carte", href: "/carte" },
      { label: "Événements", href: "/events" },
      { label: "Le lieu", href: "/#lieu" },
      { label: "Galerie", href: "/#galerie" },
    ],
  },
  {
    label: "Nous joindre",
    href: "/book",
    bgColor: "var(--color-brand-deep)",
    textColor: "var(--color-canvas)",
    links: [
      { label: "Réserver", href: "/book" },
      { label: "Privatisation", href: "/privatisation" },
      { label: "Contact", href: "/contact" },
      { label: "Avis", href: "/#avis" },
    ],
  },
];

/* Le bandeau qui ferme les pages secondaires : même rôle que le CTA final
   de l'accueil, mais il ne renvoie pas à l'accueil — il renvoie à l'action. */
export const BANDE_RESERVE = {
  eyebrow: "Togbin · Route des Pêches",
  title: "Une date, un lieu, une soirée.",
  lede: "Dites-nous combien vous serez. Nous nous occupons du reste, à Cotonou.",
  primary: { label: "Réserver une table", href: "/book" },
  secondary: { label: "Privatiser le lieu", href: "/privatisation" },
} as const;

/* ---------------------------------------------------------
   LES ESPACES — l’ordre de visite : dehors, la salle, la nuit.
--------------------------------------------------------- */

export type Space = {
  slug: string;
  name: string;
  number: string;
  status: "open" | "soon";
  /** La page de l'univers, du nom court près : « La terrasse ». */
  route: string;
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
    route: "/terrasse",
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
    route: "/club",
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
    route: "/restaurant",
    teaser: "Une salle à part, un chef, un menu qui se suit.",
    lede: "Une salle à part, un chef, un menu qui se suit. Ouverture annoncée — la liste d’attente est ouverte.",
    image: "/images/evenement-grande-table.webp",
    alt: "Grande table dressée pour le restaurant gastronomique",
  },
];

/* ---------------------------------------------------------
   LES RENDEZ-VOUS — dix soirées, dans l'ordre chronologique.
   Tous tiennent dans l'agenda ; la landing n'en montre jamais
   plus de trois.
   Les dates sont écrites à l'heure de Cotonou (UTC+1) : saisies
   en heure locale, elles doivent se relire telles quelles.
   Le champ `body` ne répète pas l'extrait : il ouvre la fiche.
--------------------------------------------------------- */

export type NubiEvent = {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  /** Les paragraphes de la fiche, hors l'extrait déjà servi en chapeau. */
  body: string[];
  startsAt: string;
  endsAt: string;
  place: string;
  image: string;
  alt: string;
  /** Mis en avant sur l'agenda. */
  featured?: boolean;
};

export const EVENTS: NubiEvent[] = [
  {
    slug: "nubi-sunset",
    title: "NUBI Sunset",
    category: "Sunset",
    excerpt:
      "Une fin de journée entre cuisine, musique et lumière dorée au NUBI.",
    body: [
      "Chaque semaine, NUBI ralentit le temps lorsque le soleil commence à disparaître. La terrasse se remplit, les premiers cocktails arrivent et la musique accompagne progressivement le changement de lumière.",
      "NUBI Sunset est pensé comme un moment de transition : un rendez-vous entre la fin de journée et le début de la nuit, entre une table, quelques verres et une programmation musicale qui évolue au fil des heures.",
      "Venez simplement profiter du coucher de soleil ou prolonger l’expérience autour de la table. L’entrée est libre et les réservations restent recommandées pour les groupes et les tables.",
    ],
    startsAt: "2026-09-19T18:00:00+01:00",
    endsAt: "2026-09-19T23:00:00+01:00",
    place: "Les terrasses",
    image: "/images/terrasse-pizza-weekend.webp",
    alt: "Deux convives à table sur la terrasse du NUBI",
    featured: true,
  },
  {
    slug: "nubi-live",
    title: "NUBI Live",
    category: "Live",
    excerpt:
      "Une soirée live autour de la musique, des cocktails et de la cuisine NUBI.",
    body: [
      "NUBI Live réunit musique et gastronomie dans une atmosphère pensée pour prendre son temps. La programmation laisse une place centrale aux artistes et aux rencontres.",
      "Installez-vous autour d’une table, commandez quelques assiettes à partager et laissez la soirée évoluer au rythme du live.",
      "L’événement est accessible librement dans la limite des places disponibles. Pour dîner pendant la soirée, nous recommandons de réserver votre table à l’avance.",
    ],
    startsAt: "2026-09-20T19:00:00+01:00",
    endsAt: "2026-09-21T00:00:00+01:00",
    place: "La grande table",
    image: "/images/soiree-bar-hote.webp",
    alt: "Soirée live au NUBI",
  },
  {
    slug: "sunday-table",
    title: "Sunday Table",
    category: "Dining",
    excerpt:
      "Une grande table du dimanche pensée autour du partage et de la gastronomie.",
    body: [
      "Le dimanche chez NUBI se construit autour de la table. Une journée pour manger, discuter, écouter de la musique et prendre le temps de rester encore un peu.",
      "Sunday Table propose une expérience plus lente, avec une sélection de plats à partager et une carte pensée pour accompagner toute l’après-midi.",
      "Les tables étant limitées, la réservation est recommandée pour profiter pleinement de l’expérience.",
    ],
    startsAt: "2026-09-27T12:00:00+01:00",
    endsAt: "2026-09-27T18:00:00+01:00",
    place: "Les terrasses",
    image: "/images/evenement-grande-table.webp",
    alt: "Grande table du Sunday Table",
  },
  {
    slug: "nubi-afterwork",
    title: "NUBI Afterwork",
    category: "Live",
    excerpt:
      "Le rendez-vous du vendredi pour commencer le week-end autour d’un verre.",
    body: [
      "Après le travail, la terrasse et le bar enchaînent : sélection musicale, cocktails et assiettes à partager jusqu’à la fin de soirée.",
    ],
    startsAt: "2026-10-02T18:00:00+01:00",
    endsAt: "2026-10-02T23:00:00+01:00",
    place: "Bar et nuit",
    image: "/images/soiree-bar-neon-2.webp",
    alt: "Afterwork au bar du NUBI",
  },
  {
    slug: "nubi-dinner",
    title: "NUBI Dinner",
    category: "Dining",
    excerpt:
      "Une soirée dédiée à la table, aux assiettes et aux rencontres.",
    body: [
      "Une soirée dédiée à la table, aux assiettes et aux rencontres, avec une carte pensée pour se partager.",
    ],
    startsAt: "2026-10-03T19:00:00+01:00",
    endsAt: "2026-10-04T00:00:00+01:00",
    place: "La grande table",
    image: "/images/soiree-bar-hote-2.webp",
    alt: "Dîner au NUBI",
  },
  {
    slug: "nubi-sunset-octobre",
    title: "NUBI Sunset",
    category: "Sunset",
    excerpt:
      "La terrasse ralentit le temps : premiers cocktails, assiettes à partager, musique qui suit la descente du soleil.",
    body: [
      "Une nouvelle saison de sunsets sur la terrasse : la lumière descend, les verres arrivent et la musique suit le mouvement.",
    ],
    startsAt: "2026-10-09T18:00:00+01:00",
    endsAt: "2026-10-09T23:00:00+01:00",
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
    body: [
      "Le lieu se privatise pour les anniversaires, les lancements et les dîners de groupe, avec une organisation et une carte pensées pour l’occasion.",
    ],
    startsAt: "2026-10-10T19:00:00+01:00",
    endsAt: "2026-10-11T01:00:00+01:00",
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
    body: [
      "Une édition spéciale, entre programmation musicale prolongée et menu pensé pour la soirée.",
    ],
    startsAt: "2026-10-17T19:00:00+01:00",
    endsAt: "2026-10-18T00:00:00+01:00",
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
    body: [
      "À la tombée de la nuit, NUBI entre dans une autre dimension. Les lumières changent, la musique prend plus de place et la terrasse devient le point de départ d’une longue soirée.",
      "L’accès est libre. Les réservations sont disponibles pour celles et ceux qui souhaitent dîner avant de prolonger la soirée.",
    ],
    startsAt: "2026-10-18T21:00:00+01:00",
    endsAt: "2026-10-19T01:00:00+01:00",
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
    body: [
      "Le 31 octobre, NUBI joue la carte du cinématographique : dress code, décor travaillé et une programmation qui tient jusqu’au bout de la nuit.",
    ],
    startsAt: "2026-10-31T20:00:00+01:00",
    endsAt: "2026-11-01T03:00:00+01:00",
    place: "Boîte de nuit",
    image: "/images/pre-ouverture-tapis-rouge.webp",
    alt: "Soirée Halloween au NUBI",
    featured: true,
  },
];

/* ---------------------------------------------------------
   GALERIE
--------------------------------------------------------- */

/* Huit photos, posées telles quelles dans la grille : deux files de quatre
   sous 1024 px, quatre colonnes au-delà. L'ordre compte — il va du jour à la
   nuit, et se lit en avançant dans la rangée. */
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
   LA CARTE — elle a son propre module, src/lib/carte.ts :
   trente fiches réelles, groupées par famille de service.
--------------------------------------------------------- */
