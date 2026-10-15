/* =========================================================
   NUBI — LA MAISON

   Le récit de la page /about. Repris de nubi_murex : le
   manifeste et les principes viennent de sa page À propos
   (i18n/ns/about.ts), les trois espaces de sa base (prisma/seed.ts
   et ns/terrasse.ts, ns/restaurant.ts). Les textes sont recopiés,
   pas réécrits — l'orthographe typographique est la seule différence.
========================================================= */

export const MANIFESTE = {
  eyebrow: "L’esprit NUBI",
  title:
    "NUBI est né d’une idée simple : créer un endroit où les choses se rencontrent naturellement.",
  paragraphs: [
    "La cuisine rencontre la musique. Le jour rencontre la nuit. Les traditions rencontrent les nouvelles façons de créer, de partager et de vivre.",
    "Chaque détail de NUBI est pensé pour créer une expérience cohérente, de l’assiette à l’espace, de l’accueil à l’atmosphère.",
  ],
};

/* Les trois temps de la maison, tels que nubi les pose en mosaïque : une
   photo par principe, tenue sous l'encre. La clé reste le titre — rien
   n'est rangé par position. */
export const PRINCIPES = [
  {
    title: "Cuisine",
    text: "Des assiettes pensées pour être découvertes, partagées et appréciées ensemble, au fil des produits et des saisons.",
    image: "/images/plateau-fruits-mer-partage.webp",
    alt: "Plateau de fruits de mer à partager au NUBI",
  },
  {
    title: "Musique",
    text: "La musique tient le lieu : elle baisse d’un ton quand l’assiette arrive, monte quand la terrasse se vide. Des sélections et des rendez-vous donnent au NUBI son rythme, du premier verre jusqu’au bout de la nuit.",
    image: "/images/soiree-bar-neon-4.webp",
    alt: "La salle du NUBI en pleine soirée",
  },
  {
    title: "Rencontre",
    text: "Un espace ouvert où les gens viennent manger, écouter, découvrir et se retrouver, sans jamais se croiser par hasard.",
    image: "/images/evenement-decor-fleurs.webp",
    alt: "Le décor fleuri d’une soirée au NUBI",
  },
];

export const CULTURE = {
  eyebrow: "Une culture vivante",
  title: "Une cuisine qui évolue.",
  paragraphs: [
    "NUBI imagine une cuisine libre, généreuse et contemporaine, inspirée par son environnement, ses produits et les personnes qui la font vivre.",
    "La carte évolue au fil des envies, des saisons et des expériences que nous voulons partager.",
  ],
};

/* Le titre se casse exprès : la source sépare l'adresse en deux lignes, la
   seconde prenant la couleur de la nuit. Écrire un seul bloc et laisser le
   navigateur couper ferait un « Retrouv-ez » ou un trait d'orphelin. */
export const LIEU = {
  eyebrow: "Le lieu",
  title: "Retrouvez-nous",
  accent: "à Cotonou.",
  lead: "On nous reconnaît à l’adresse et au tube d’orange qui dessine la façade dès la nuit tombée. Le lieu a été imaginé comme un espace vivant, capable d’accueillir aussi bien un dîner qu’une soirée, une rencontre ou un événement privé.",
};

/* ---------------------------------------------------------
   LE DÉTAIL DE CHAQUE ESPACE — la clé est le slug de SPACES,
   dans content.ts. Rien n'est rangé par position.
--------------------------------------------------------- */

export type EspaceDetail = {
  /** Deux ou trois paragraphes, la suite directe du teaser de l'accueil. */
  paragraphs: string[];
  /** Le bloc propre à l'espace : trois heures de soirée, trois principes… */
  detail: {
    eyebrow: string;
    title: string;
    /** Chaque moment a sa photo : la page de l'univers les montre en colonne. */
    items: { label: string; title: string; text: string; image: string; alt: string }[];
  };
};

export const ESPACES: Record<string, EspaceDetail> = {
  terrasses: {
    paragraphs: [
      "Une terrasse ouverte sur la lumière, l’air marin et les longues journées de Cotonou, du premier café au golden hour.",
      "La terrasse est pensée comme un espace de respiration. Une extension naturelle de NUBI où la lumière et la végétation prennent autant de place que la table.",
      "On y vient pour déjeuner, prendre un verre, retrouver quelqu’un ou simplement profiter de cette sensation particulière d’être dehors.",
    ],
    detail: {
      eyebrow: "Le soir à NUBI",
      title: "Au fil des heures.",
      items: [
        {
          label: "18:00",
          title: "On s’installe",
          text: "Le ciel est encore clair, les premiers verres arrivent et la soirée prend place.",
          image: "/images/terrasse-cabanes-alignees.webp",
          alt: "Les cabanes de la terrasse avant la nuit",
        },
        {
          label: "Sunset",
          title: "Golden hour",
          text: "La lumière descend, les couleurs changent et la terrasse change de rythme.",
          image: "/images/terrasse-chaises-coloriees.webp",
          alt: "Chaises colorées de la terrasse à la lumière du soir",
        },
        {
          label: "La nuit",
          title: "Après la tombée",
          text: "Les lumières baissent, la musique monte et la terrasse reste ouverte tard.",
          image: "/images/soiree-cocktail-terrasse.webp",
          alt: "Cocktail sur la terrasse une fois la nuit tombée",
        },
      ],
    },
  },

  "bar-et-nuit": {
    paragraphs: [
      "Lorsque la lumière disparaît, NUBI change de visage.",
      "Musique, silhouettes, lumière ambrée et énergie : le bar prend le relais et la soirée se prolonge jusqu’à trois heures du matin.",
      "Comptoir, cocktails signatures et sélection musicale qui monte. Après minuit, le lieu change de température sans changer d’adresse.",
    ],
    detail: {
      eyebrow: "Une table, un groupe, une soirée",
      title: "Le rythme de la nuit.",
      items: [
        {
          label: "18:00",
          title: "Le comptoir ouvre",
          text: "Premiers cocktails servis au bar, la musique reste juste ce qu’il faut pour parler sans crier.",
          image: "/images/bar-neon-comptoir.webp",
          alt: "Le comptoir du bar et ses néons",
        },
        {
          label: "Après minuit",
          title: "La salle prend le relais",
          text: "Lumière ambrée, néons et montée du son : la salle de nuit devient le centre du lieu.",
          image: "/images/salle-neon-escaliers.webp",
          alt: "Les escaliers et les néons de la salle de nuit",
        },
        {
          label: "Ven — Sam",
          title: "Jusqu’à trois heures",
          text: "Les deux nuits longues de la semaine. Le reste du temps, la maison ferme à une heure.",
          image: "/images/soiree-bar-neon-4.webp",
          alt: "La salle du NUBI en pleine soirée",
        },
      ],
    },
  },

  restaurant: {
    paragraphs: [
      "Une cuisine contemporaine où le produit, le feu et le temps composent une expérience pensée jusque dans les moindres détails.",
      "NUBI imagine une cuisine qui ne cherche pas à en faire trop. Elle observe le produit, respecte son caractère et construit autour de lui.",
      "Matières brutes, lumière tamisée et architecture ouverte sur la nature. Le restaurant a été pensé comme un écrin pour laisser la cuisine occuper le premier rôle.",
    ],
    detail: {
      eyebrow: "Notre cuisine",
      title: "La nature comme origine.",
      items: [
        {
          label: "01",
          title: "Le produit",
          text: "Des produits choisis avec précision, travaillés sans jamais masquer leur identité.",
          image: "/images/plateau-fruits-mer-partage.webp",
          alt: "Plateau de fruits de mer à partager",
        },
        {
          label: "02",
          title: "Le feu",
          text: "La cuisson comme langage. La braise, la flamme et la chaleur comme révélateurs.",
          image: "/images/plat-poisson-braise.webp",
          alt: "Poisson braisé",
        },
        {
          label: "03",
          title: "Le temps",
          text: "Des assiettes pensées dans le détail, où chaque élément trouve naturellement sa place.",
          image: "/images/plat-calamars-ail-persil.webp",
          alt: "Calamars à l’ail et au persil",
        },
      ],
    },
  },
};
