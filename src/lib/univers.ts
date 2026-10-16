/* =========================================================
   NUBI — LES TROIS UNIVERS

   Une page par univers, et le même gabarit pour les trois :
   hero, esprit, bande photo, extrait de carte, galerie, suite,
   bandeau. Ce module ne porte que ce qui change d'un univers à
   l'autre — le récit et les trois moments vivent dans maison.ts,
   sous le même slug.

   La clé est le slug de SPACES (content.ts), jamais la position :
   terrasses, bar-et-nuit, restaurant.

   `display` dit si le titre peut prendre Creators Type. La police
   n'a ni accents réels, ni apostrophe typographique, ni chiffres :
   un titre marqué `display` doit rester dans ce périmètre, sinon
   l'accent retombe sur la lettre nue (« À ciel ouvert » se lirait
   « A ciel ouvert »).
========================================================= */

import { SPACES, type Space } from "./content";
import { CARTE_COMPLETE } from "./carte";

export type Photo = {
  image: string;
  alt: string;
  /** Cadrage vertical quand le sujet n'est pas au centre du cadre. */
  position?: string;
};

export type Block = {
  eyebrow: string;
  title: string;
  lede: string;
  /** Le titre passe en Creators Type — vérifier les glyphes. */
  display?: boolean;
};

export type Univers = {
  /** Le nom court : fil d'Ariane, navigation, pied de page.
      La route de la page, elle, vit sur l'espace dans content.ts. */
  navLabel: string;
  /** Page tenue courte : le lieu se montre plus qu'il ne se raconte. Le
      gabarit garde alors le chapeau et les trois moments — pas les
      paragraphes du récit — et il ne rend pas le bloc « la suite », qui
      tendait vers l'univers voisin. L'accent de la galerie passe au laiton
      clair, la couleur de l'étiquette. */
  sobre?: boolean;
  meta: { title: string; description: string };
  hero: Block &
    Photo & {
      primary: { label: string; href: string };
      secondary: { label: string; href: string };
    };
  /** La phrase qui tient l'espace entre le hero et les moments. */
  kicker: string;
  esprit: Block;
  bande: Block & Photo;
  carte: {
    eyebrow: string;
    title: string;
    lede: string;
    display?: boolean;
    /** Les clés « section/slug » de carte.ts — par identité. */
    keys: readonly string[];
    more: { label: string; href: string };
  };
  galerie: Block & { items: (Photo & { label: string })[] };
  /** Le dernier bloc avant le bandeau : il tend vers l'univers suivant. */
  suite: Block & Photo & { link: { label: string; href: string } };
  bandeau: {
    title: string;
    lede: string;
    primary: { label: string; href: string };
    secondary: { label: string; href: string };
  };
};

const img = (slug: string) => `/images/${slug}.webp`;

export const UNIVERS: Record<Space["slug"], Univers> = {
  terrasses: {
    navLabel: "La terrasse",
    sobre: true,
    meta: {
      title: "La terrasse du NUBI — Route des Pêches, Cotonou",
      description:
        "Cabanes, transats et couchers de soleil sur la Route des Pêches : la terrasse du NUBI, à Togbin, du premier verre au dîner, jusqu'à la tombée de la nuit.",
    },
    hero: {
      eyebrow: "NUBI · Cotonou · Terrasse",
      title: "Dehors, au soleil.",
      lede: "Une terrasse ouverte sur la lumière, l’air marin et les longues journées de Cotonou.",
      image: img("terrasse-vue-jour"),
      alt: "La terrasse du NUBI en pleine lumière",
      position: "50% 62%",
      display: true,
      primary: { label: "Réserver une table", href: "/book" },
      secondary: { label: "Voir la carte", href: "/carte" },
    },
    kicker: "Une autre manière de vivre NUBI.",
    esprit: {
      eyebrow: "01 / L’esprit de la terrasse",
      title: "Le soleil, le vent, et le temps.",
      lede: "La terrasse change de visage à mesure que la soirée avance.",
      display: true,
    },
    bande: {
      eyebrow: "02 / Atmosphère",
      title: "À ciel ouvert.",
      lede: "Le ciel de Cotonou fait office de plafond. Une table, un verre, l’air qui circule, et la soirée qui s’installe sans qu’on l’annonce.",
      image: img("soiree-terrasse-bar"),
      alt: "Soirée sur la terrasse du NUBI",
      position: "50% 70%",
    },
    carte: {
      eyebrow: "03 / La carte",
      title: "L’apéritif, puis le dîner.",
      lede: "Ce que la terrasse commande le plus souvent, du premier verre à la dernière assiette partagée.",
      keys: [
        "cocktails/nubi-vibes",
        "cocktails/aperol-spritz",
        "la-table/calamars-ail-persil",
        "la-table/brochettes-sauces",
      ],
      more: { label: "Voir toute la carte", href: CARTE_COMPLETE },
    },
    galerie: {
      eyebrow: "04 / La galerie",
      title: "Rester un peu.",
      lede: "Cabanes alignées, salons tressés, chaises couleur : la terrasse se visite d’un bout à l’autre.",
      display: true,
      items: [
        { image: img("terrasse-vue-mer"), alt: "Vue sur la mer depuis la terrasse", label: "La vue" },
        { image: img("terrasse-salon-noir"), alt: "Le salon de terrasse, assises sombres", label: "Le salon" },
        { image: img("terrasse-canapes-tresses"), alt: "Canapés tressés du salon de terrasse", label: "Les canapés" },
        { image: img("terrasse-lounge"), alt: "Espace lounge de la terrasse", label: "Le lounge" },
        { image: img("terrasse-transats"), alt: "Transats alignés sur la terrasse", label: "Les transats" },
        { image: img("terrasse-cabanes-blanches"), alt: "Cabanes blanches de la terrasse", label: "Les cabanes" },
      ],
    },
    suite: {
      eyebrow: "05 / Ensuite",
      title: "La soirée autrement.",
      lede: "De la première lumière du soir aux dernières lueurs du sunset, la terrasse accompagne chaque moment sans jamais imposer son rythme.",
      image: img("terrasse-vegetation-lounge"),
      alt: "Le lounge de la terrasse, bordé de végétation",
      link: { label: "Voir aussi le restaurant", href: "/restaurant" },
    },
    bandeau: {
      title: "Le soleil vous attend.",
      lede: "Du premier verre au golden hour, la terrasse NUBI vous garde une place dehors.",
      primary: { label: "Réserver une table", href: "/book" },
      secondary: { label: "Privatiser le lieu", href: "/privatisation" },
    },
  },

  "bar-et-nuit": {
    navLabel: "La nuit",
    meta: {
      title: "Le bar et la nuit — NUBI, Cotonou",
      description:
        "Le comptoir du NUBI, ses cocktails signatures et sa salle de nuit : à Togbin, la musique monte après minuit et les soirées de Cotonou durent jusqu’à trois heures.",
    },
    hero: {
      eyebrow: "Cotonou · Bénin · Chaque nuit",
      title: "Le bar et la nuit.",
      lede: "Un lieu où la cuisine, les cocktails, la musique et les nuits de Cotonou se rencontrent.",
      image: img("entree-file-de-nuit"),
      alt: "L’entrée du NUBI et la file de nuit",
      position: "50% 55%",
      display: true,
      primary: { label: "Réserver une table", href: "/book" },
      secondary: { label: "Privatiser le lieu", href: "/privatisation" },
    },
    kicker:
      "NUBI est un espace où l’on vient manger, boire, danser, rencontrer et surtout vivre la nuit.",
    esprit: {
      eyebrow: "01 / L’esprit de la nuit",
      title: "Pas juste une nuit.",
      lede: "Comptoir, cocktails signatures et sélection musicale qui monte. Après minuit, le lieu change de température sans changer d’adresse.",
      display: true,
    },
    bande: {
      eyebrow: "02 / Atmosphère",
      title: "La nuit commence.",
      lede: "Une table, une musique, une énergie. Cotonou after dark, quand la lumière baisse et que NUBI s’allume.",
      image: img("soiree-bar-neon-6"),
      alt: "L’ambiance du bar une fois la nuit tombée",
      position: "50% 40%",
    },
    carte: {
      eyebrow: "03 / La carte",
      title: "Nos cocktails signatures.",
      lede: "Quatre recettes préparées à la commande au comptoir, de la première glace jusqu’à la dernière.",
      display: true,
      keys: [
        "cocktails/dragon-kiss",
        "cocktails/tentation",
        "cocktails/passion-royale",
        "cocktails/long-island-ice-tea",
      ],
      more: { label: "Voir toute la carte", href: CARTE_COMPLETE },
    },
    galerie: {
      eyebrow: "04 / La galerie",
      title: "Nos nuits.",
      lede: "Néons, comptoir et salle de nuit : ce que devient le NUBI après minuit.",
      display: true,
      items: [
        { image: img("soiree-robe-noire-bar"), alt: "Soirée au bar, robe noire", label: "La robe noire" },
        { image: img("bar-cocktails-neon"), alt: "Cocktails alignés sous les néons", label: "Les cocktails" },
        { image: img("bar-neon-enseigne"), alt: "L’enseigne néon du bar", label: "L’enseigne" },
        { image: img("soiree-bar-neon-2"), alt: "La salle du bar en soirée", label: "La salle" },
        { image: img("soiree-bar-neon-3"), alt: "Ambiance de nuit au NUBI", label: "Après minuit" },
        { image: img("soiree-bar-neon-5"), alt: "La piste et les lumières", label: "La piste" },
      ],
    },
    suite: {
      eyebrow: "05 / Nous trouver",
      title: "Retrouvez-nous à Togbin.",
      lede: "Sur la Route des Pêches, pour vos soirées, vos dîners et vos événements. L’accès est libre, les tables se réservent.",
      image: img("facade-nuit-3"),
      alt: "La façade du NUBI illuminée la nuit",
      position: "50% 45%",
      link: { label: "Nous écrire", href: "/contact" },
    },
    bandeau: {
      title: "Une table, un groupe, une soirée.",
      lede: "Réservez votre espace et venez vivre la nuit. Le bar tient jusqu’à une heure, les vendredi et samedi jusqu’à trois.",
      primary: { label: "Réserver une table", href: "/book" },
      secondary: { label: "Nous écrire", href: "/contact" },
    },
  },

  restaurant: {
    navLabel: "Le restaurant",
    meta: {
      title: "Le restaurant gastronomique du NUBI — bientôt à Cotonou",
      description:
        "Une salle à part, un chef, un menu qui se suit : le restaurant gastronomique du NUBI, à Togbin, pense une cuisine contemporaine où le produit, le feu et le temps composent l’expérience. Ouverture annoncée, liste d’attente ouverte.",
    },
    hero: {
      eyebrow: "NUBI · Restaurant gastronomique",
      title: "L’art de la table.",
      lede: "Une cuisine contemporaine où le produit, le feu et le temps composent une expérience pensée jusque dans les moindres détails.",
      image: img("evenement-grande-table"),
      alt: "Grande table dressée pour le restaurant gastronomique",
      primary: { label: "Rejoindre la liste d’attente", href: "/contact" },
      secondary: { label: "Voir la carte", href: "/carte" },
    },
    kicker:
      "Une cuisine vivante, précise et profondément attachée à son environnement.",
    esprit: {
      eyebrow: "01 / Notre cuisine",
      title: "La nature comme origine.",
      lede: "NUBI imagine une cuisine qui ne cherche pas à en faire trop. Elle observe le produit, respecte son caractère et construit autour de lui.",
      display: true,
    },
    bande: {
      eyebrow: "02 / L’assiette",
      title: "Chaque détail compte.",
      lede: "Une assiette NUBI se construit comme une composition. Texture, température, acidité, profondeur et contraste trouvent leur équilibre autour du produit.",
      image: img("plat-poulet-grille-sauces"),
      alt: "Poulet grillé et ses sauces",
      /* La photo est en portrait et l'assiette tient son tiers bas : livrée
         sans cadrage, la bande pleine largeur ne montrerait que le fond noir. */
      position: "50% 88%",
    },
    carte: {
      eyebrow: "03 / La carte",
      title: "Ce qui se partage.",
      lede: "En attendant la salle, la table du NUBI se commande déjà — les mêmes produits, le même feu.",
      keys: [
        "la-table/fruits-de-mer-deux-sauces",
        "la-table/neems-poulets",
        "la-table/brochettes-sauces",
        "la-table/bowl-riz-poke",
      ],
      more: { label: "Voir toute la carte", href: CARTE_COMPLETE },
    },
    galerie: {
      eyebrow: "04 / La galerie",
      title: "La salle et les assiettes.",
      lede: "Une expérience où l’espace, la cuisine et la lumière racontent la même histoire.",
      display: true,
      items: [
        { image: img("evenement-grande-table"), alt: "La grande table dressée", label: "La grande table" },
        { image: img("soiree-bar-hote-2"), alt: "Le service d’une table dressée", label: "Le service" },
        { image: img("evenement-table-fleurs"), alt: "Table fleurie pour une occasion", label: "La table fleurie" },
        { image: img("soiree-bar-hote"), alt: "Le dressage d’une table pour le service", label: "Le dressage" },
        { image: img("terrasse-facade-jour"), alt: "La façade du NUBI en journée", label: "La façade" },
        { image: img("evenement-decor-fleurs"), alt: "Décor floral dressé pour un événement", label: "Le décor" },
      ],
    },
    suite: {
      eyebrow: "05 / Le lieu",
      title: "Une salle hors du temps.",
      lede: "Matières brutes, lumière tamisée et architecture ouverte sur la nature. Le restaurant a été pensé comme un écrin pour laisser la cuisine occuper le premier rôle.",
      display: true,
      image: img("salle-lumiere-bleue"),
      alt: "La salle de nuit baignée de lumière bleue",
      link: { label: "Découvrir la nuit", href: "/club" },
    },
    bandeau: {
      title: "Prenez place.",
      lede: "Pour un dîner à deux, une célébration ou simplement l’envie de découvrir NUBI autrement.",
      primary: { label: "Rejoindre la liste d’attente", href: "/contact" },
      secondary: { label: "Privatiser le lieu", href: "/privatisation" },
    },
  },
};

/** L'ordre de visite, pour la navigation et le pied de page. */
export const ORDRE_UNIVERS: Space["slug"][] = ["terrasses", "bar-et-nuit", "restaurant"];

/* Les lignes du déroulant « Les univers ». La route et le statut viennent de
   l'espace, le nom court de l'univers : rien n'est recopié ici, donc une page
   qui ouvre ne reste pas marquée « bientôt » dans la barre.
   SPACES est importée en valeur, pas en type : ce tableau se calcule à
   l'exécution. content.ts n'importe pas ce module — pas de cycle. */
export type NavUnivers = {
  slug: string;
  name: string;
  href: string;
  soon: boolean;
};

export const NAV_UNIVERS: NavUnivers[] = SPACES.map((space) => ({
  slug: space.slug,
  name: UNIVERS[space.slug].navLabel,
  href: space.route,
  soon: space.status === "soon",
}));
