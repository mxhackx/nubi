/* =========================================================
   NUBI — À LA UNE

   Six dépêches du lieu, de février à octobre 2026 : ce qui a bougé,
   ce qui s'installe, ce qui s'annonce. Elles sont écrites dans ce
   fichier, pas dans une base — la une du NUBI se met à jour en
   modifiant cette liste, à la main, dans l'ordre du plus récent.

   Chaque dépêche tient dans la page : pas de fiche séparée, pas de
   slug. Un bloc qui se déplie suffit à donner la suite du texte.
========================================================= */

export type Dispatch = {
  date: string;
  kicker: string;
  title: string;
  lede: string;
  body: string[];
  image: string;
  alt: string;
};

export const DISPATCHES: Dispatch[] = [
  {
    date: "2026-10-03T10:00:00+01:00",
    kicker: "La maison",
    title: "Le NUBI ouvre sept jours sur sept",
    lede: "Depuis le 1ᵉʳ octobre, la terrasse et le bar tiennent du lundi au dimanche. Le service de table reste concentré sur le milieu et la fin de semaine.",
    body: [
      "Le jour de fermeture tombait souvent au milieu d'un week-end prolongé. Il a été supprimé : la maison ouvre désormais tous les jours, avec deux rythmes ménagés. Du lundi au jeudi, la terrasse tourne de 10 h à minuit et le bar prend le relais jusqu'à 1 h. Vendredi et samedi, tout le monde reste ouvert de 10 h à 2 h du matin.",
      "La cuisine garde son propre calendrier. Elle sert de 11 h à 15 h et de 18 h à 23 h du mardi au jeudi, et jusqu'à minuit et demi le vendredi et le samedi. Le lundi reste le jour où l'on prépare le reste de la semaine : arrivages, nettoyage des braises, remise à plat de la carte imprimée.",
    ],
    image: "/images/terrasse-facade-jour.webp",
    alt: "La façade du NUBI en journée",
  },
  {
    date: "2026-09-12T09:30:00+01:00",
    kicker: "Le bar",
    title: "Cinq recettes d'harmattan entrent à la carte",
    lede: "Le bar a remué sa liste de cocktails : cinq recettes nouvelles, pensées pour la saison sèche, qui viennent allonger la liste des dix-sept déjà en service.",
    body: [
      "L'harmattan sèche l'air et change la façon dont on boit. Le bar a répondu avec cinq mélanges plus courts en sucre et plus larges en agrume : le Fresh Up a gagné une infusion de gingembre, le St-Germain Spritz un zeste de citron vert brûlé, et un nouveau long drink à la fleur d'oranger rejoint la carte sous le nom de Tentation.",
      "Rien n'a quitté la carte pour faire de la place : la liste passe de dix-sept à vingt-deux recettes. La page de la carte suit à la prochaine mise à jour, et c'est la carte imprimée remise en salle qui fait foi. Les prix ne sont pas publiés en ligne : c'est la carte remise à table qui fait foi, parce qu'elle suit les arrivages.",
    ],
    image: "/images/bar-cocktails-en-main.webp",
    alt: "Cocktails servis au comptoir du NUBI",
  },
  {
    date: "2026-08-21T18:00:00+01:00",
    kicker: "La table",
    title: "Le feu de bois reprend le poisson",
    lede: "La braise est de retour sur la carte de la table. Le poisson se braise à la commande, devant la terrasse, et se sert entier ou en plateau.",
    body: [
      "Le poisson arrive entier du port, le matin. Il est braisé sur la grille au feu de bois installée côté terrasse, à vue : la braise se voit depuis la salle, et l'odeur porte jusqu'aux transats. Deux tailles se commandent, la pièce individuelle et le plateau à partager à trois ou quatre.",
      "Ce changement a déplacé l'ordre du service. Les assiettes froides sortent avant, les braises après, et la table se règle sur deux cadences au lieu d'une. C'est le métier qui veut ça : on préfère attendre cinq minutes de plus que servir un poisson reposé.",
    ],
    image: "/images/plat-poisson-braise.webp",
    alt: "Poisson braisé au feu de bois",
  },
  {
    date: "2026-06-30T11:00:00+01:00",
    kicker: "La programmation",
    title: "Les soirées du vendredi changent d'heure",
    lede: "Le set du vendredi commence à 22 h au lieu de 23 h, et la terrasse reste ouverte pendant la première partie.",
    body: [
      "La maison avait pris l'habitude d'attendre minuit pour lancer la soirée. Résultat : la terrasse se vidait à vingt-trois heures et se remplissait à minuit et demi, avec une heure creuse au milieu. Le set avance donc d'une heure, et la terrasse reste ouverte pendant la première partie, sans que le bar ferme pour autant.",
      "Les samedis gardent leur heure. La programmation complète, avec les éditions spéciales, se lit sur la page des rendez-vous ; les dates sont annoncées là en premier.",
    ],
    image: "/images/soiree-bar-neon-3.webp",
    alt: "La piste du NUBI en fin de soirée",
  },
  {
    date: "2026-04-18T16:00:00+01:00",
    kicker: "Privatisation",
    title: "La grande table accueille vingt-quatre couverts",
    lede: "Le salon du haut a sa table fixe : vingt-quatre couverts, un service à part, et une entrée séparée de la salle publique.",
    body: [
      "Jusqu'ici, privatiser voulait dire démonter deux tables et rapprocher les chaises. Le salon du haut a maintenant sa table permanente, dressée à demeure, avec son propre point de service et un office fermé. Vingt-quatre couverts tiennent dessus sans que la salle du bas continue son service ordinaire.",
      "Ce créneau se réserve à part, avec un devis écrit avant l'arrhes. Les dates de l'été partent tôt : la période des mariages et des remises de diplômes concentre presque toute la demande, de mai à août.",
    ],
    image: "/images/evenement-grande-table.webp",
    alt: "Grande table dressée pour le service",
  },
  {
    date: "2026-02-07T14:00:00+01:00",
    kicker: "La maison",
    title: "La façade a pris sa lumière de nuit",
    lede: "Les rubans de lumière installés sur la façade sont en service. Le NUBI ne se reconnaît plus de la même façon passé dix-huit heures.",
    body: [
      "L'installation a pris trois semaines : des rubans noyés dans l'avant-toit et sur les montants, qui ne s'allument qu'après le coucher. Le but n'était pas d'éclairer davantage, mais de faire tenir la façade dans le noir sans perdre la lecture du bâtiment.",
      "L'enseigne garde sa propre intensité, distincte du reste. Depuis la Route des Pêches, c'est elle qui se repère en premier ; le détail des installations se voit dans la série « La façade et la nuit » de la galerie.",
    ],
    image: "/images/facade-nuit-2.webp",
    alt: "La façade sous les rubans de lumière",
  },
];

export const findDispatch = (title: string) => DISPATCHES.find((d) => d.title === title);
