export const sections = [
  {
    number: "01",
    slug: "a-partager",
    title: "À partager",
    subtitle: "Pour commencer",
    image:
      "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1600&q=90",

    items: [
      {
        id: "pain-au-levain",
        slug: "pain-au-levain",
        name: "Pain au levain",
        description: "Beurre fumé, fleur de sel",
        details:
          "Un pain au levain croustillant à l'extérieur et généreusement moelleux à cœur, accompagné d'un beurre délicatement fumé et d'une touche de fleur de sel.",
        price: "6 €",
        image:
          "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=90",
      },

      {
        id: "oeufs-mayonnaise",
        slug: "oeufs-mayonnaise",
        name: "Œufs mayonnaise",
        description: "Ciboulette, huile d’olive",
        details:
          "Une interprétation simple et précise des œufs mayonnaise, relevée par la fraîcheur de la ciboulette et une huile d'olive choisie pour sa finesse.",
        price: "8 €",
        image:
          "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=1000&q=90",
      },

      {
        id: "champignons-rotis",
        slug: "champignons-rotis",
        name: "Champignons rôtis",
        description: "Ail noir, persil",
        details:
          "Des champignons rôtis à feu vif pour concentrer leurs arômes, accompagnés d'ail noir et de persil frais.",
        price: "12 €",
        image:
          "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=90",
      },

      // Ajoute ici les plats supplémentaires de cette catégorie.
    ],
  },

  {
    number: "02",
    slug: "les-assiettes",
    title: "Les assiettes",
    subtitle: "Du marché",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=90",

    items: [
      {
        id: "poisson-du-jour",
        slug: "poisson-du-jour",
        name: "Poisson du jour",
        description: "Beurre citronné, herbes fraîches",
        details:
          "Une pièce de poisson sélectionnée selon les arrivages du jour, cuisinée avec précision puis accompagnée d'un beurre citronné et d'herbes fraîches.",
        price: "22 €",
        image:
          "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=1000&q=90",
      },

      {
        id: "volaille-fermiere",
        slug: "volaille-fermiere",
        name: "Volaille fermière",
        description: "Jus court, légumes rôtis",
        details:
          "Une volaille fermière tendre et généreuse, servie avec son jus court et une sélection de légumes rôtis.",
        price: "24 €",
        image:
          "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=1000&q=90",
      },

      {
        id: "risotto",
        slug: "risotto",
        name: "Risotto",
        description: "Légumes de saison, parmesan",
        details:
          "Un risotto crémeux préparé autour des légumes disponibles en saison et terminé avec du parmesan.",
        price: "19 €",
        image:
          "https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=1000&q=90",
      },

      // Autres plats...
    ],
  },

  {
    number: "03",
    slug: "pour-finir",
    title: "Pour finir",
    subtitle: "Une dernière note",
    image:
      "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1600&q=90",

    items: [
      {
        id: "tarte-fine-aux-pommes",
        slug: "tarte-fine-aux-pommes",
        name: "Tarte fine aux pommes",
        description: "Pommes caramélisées, crème crue",
        details:
          "Une tarte fine aux pommes délicatement caramélisées, servie avec une crème crue pour apporter fraîcheur et contraste.",
        price: "9 €",
        image:
          "https://images.unsplash.com/photo-1562007908-17c67e878c88?auto=format&fit=crop&w=1000&q=90",
      },

      {
        id: "mousse-chocolat-noir",
        slug: "mousse-chocolat-noir",
        name: "Mousse chocolat noir",
        description: "Chocolat 70 %, fleur de sel",
        details:
          "Une mousse intense réalisée autour d'un chocolat noir à 70 %, équilibrée par une subtile pointe de fleur de sel.",
        price: "9 €",
        image:
          "https://images.unsplash.com/photo-1575377427642-087cf684f29d?auto=format&fit=crop&w=1000&q=90",
      },

      {
        id: "fromages-affines",
        slug: "fromages-affines",
        name: "Fromages affinés",
        description: "Sélection du moment",
        details:
          "Une sélection de fromages affinés choisie selon les arrivages et le moment, à déguster simplement.",
        price: "11 €",
        image:
          "https://images.unsplash.com/photo-1452195100486-9cc805987862?auto=format&fit=crop&w=1000&q=90",
      },

      // Autres desserts...
    ],
  },
] as const;

export type MenuItem = {
  id: string;
  slug: string;
  name: string;
  description: string;
  details: string;
  price: string;
  image: string;
};;

export type MenuSection = (typeof sections)[number];
