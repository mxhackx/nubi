/* =========================================================
   NUBI — LA GALERIE

   Cinq séries, huit photos chacune, dans l'ordre de la journée :
   le jour sur les terrasses, la façade qui s'allume, le comptoir,
   la table, puis les soirées. Les fichiers sont dans public/images,
   pris sur place — aucune banque d'images.

   Une série n'est pas un album à clique : la galerie se regarde ici,
   rangée, comme dans la section « Galerie » de l'accueil.
========================================================= */

export type Photo = { src: string; alt: string };

export type Serie = {
  slug: string;
  title: string;
  lede: string;
  photos: Photo[];
};

const photo = (src: string, alt: string): Photo => ({ src: `/images/${src}.webp`, alt });

export const SERIES: Serie[] = [
  {
    slug: "le-jour",
    title: "Le jour",
    lede: "Les terrasses avant la lumière du soir : cabanes, transats et la Route des Pêches en contrebas.",
    photos: [
      photo("terrasse-vue-mer", "Vue sur la mer depuis la terrasse"),
      photo("terrasse-cabanes-alignees", "Cabanes alignées sur la terrasse"),
      photo("terrasse-canapes-tresses", "Canapés tressés du salon de terrasse"),
      photo("terrasse-transats", "Transats alignés face à la mer"),
      photo("terrasse-facade-jour", "La façade du NUBI en journée"),
      photo("terrasse-vue-jour", "Les terrasses vues de jour"),
      photo("terrasse-lounge", "Salon de terrasse sous les voiles"),
      photo("terrasse-mobilier-blanc", "Mobilier blanc de la terrasse"),
    ],
  },
  {
    slug: "la-facade",
    title: "La façade et la nuit",
    lede: "Le même mur, deux ambiances. Passé dix-huit heures, l'enseigne prend la lumière.",
    photos: [
      photo("facade-nuit-large", "Le NUBI de nuit, vue large"),
      photo("nubi-nuit-illumine-1", "Façade illuminée, premier plan"),
      photo("nubi-nuit-illumine-2", "Façade illuminée, deuxième plan"),
      photo("nubi-nuit-illumine-3", "Terrasses et façade illuminées"),
      photo("facade-nuit-1", "Détail de la façade de nuit"),
      photo("facade-nuit-2", "La façade sous les rubans de lumière"),
      photo("nubi-exterieur-soiree", "Le NUBI en extérieur, à la tombée du soir"),
      photo("nubi-facade-plein-pied", "La façade prise de plein pied"),
    ],
  },
  {
    slug: "le-comptoir",
    title: "Le comptoir",
    lede: "Neuf mètres de bar, deux néons, et les verres qui passent de main en main.",
    photos: [
      photo("bar-neon-comptoir", "Le comptoir sous les néons"),
      photo("bar-cocktails-en-main", "Cocktails servis au comptoir"),
      photo("bar-comptoir-service", "Service au comptoir"),
      photo("bar-ambiance-rosees", "Ambiance rosée au bar"),
      photo("bar-neon-violet", "Néons violets du bar"),
      photo("bar-lecture-menu-neon", "Lecture de la carte au néon"),
      photo("salle-neon-escaliers", "Escaliers et néons de la salle de nuit"),
      photo("salle-lumiere-bleue", "La salle sous lumière bleue"),
    ],
  },
  {
    slug: "la-table",
    title: "Restaurant gastronomique · bientôt",
    lede: "Ce qui sort de la cuisine : assiettes à partager, braises et pizzas.",
    photos: [
      photo("plat-poisson-braise", "Poisson braisé au feu de bois"),
      photo("plat-calamars-ail-persil", "Calamars à l'ail et au persil"),
      photo("plateau-fruits-mer-partage", "Plateau de fruits de mer à partager"),
      photo("plat-fruits-mer-deux-sauces", "Fruits de mer, deux sauces"),
      photo("plat-pizza-reine", "Pizza reine sortie du four"),
      photo("plat-burger-frites", "Burger NUBI et frites"),
      photo("cocktail-dragon-kiss", "Cocktail Dragon Kiss"),
      photo("evenement-grande-table", "Grande table dressée pour le service"),
    ],
  },
  {
    slug: "les-soirees",
    title: "Les soirées",
    lede: "Vendredi, samedi, les éditions spéciales : la maison se remplit après le dîner.",
    photos: [
      photo("soiree-bar-neon-2", "Soirée au bar, premier set"),
      photo("soiree-bar-neon-3", "La piste en fin de soirée"),
      photo("soiree-bar-neon-4", "Ambiance d'une édition spéciale"),
      photo("soiree-bar-neon-5", "NUBI After Dark"),
      photo("soiree-bar-neon-6", "Le bar après minuit"),
      photo("soiree-robe-noire-bar", "Le bar en tenue de soirée"),
      photo("soiree-cocktail-terrasse", "Cocktails sur la terrasse"),
      photo("pre-ouverture-tapis-rouge", "Le tapis rouge de la première soirée"),
    ],
  },
];

export const TOTAL_PHOTOS = SERIES.reduce((n, serie) => n + serie.photos.length, 0);

export const findSerie = (slug: string) => SERIES.find((serie) => serie.slug === slug);
