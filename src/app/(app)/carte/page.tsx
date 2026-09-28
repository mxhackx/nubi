"use client";

import { Cta, Eyebrow, Glow, PageHero, ReserveBanner, SectionHeading } from "../components/nubi-ui";
import { NUBI_IMAGES } from "@/lib/nubi/images";

/* Les noms reprennent les cartes réellement servies au NUBI.
   Les prix ne sont pas publiés en ligne : la carte complète est
   remise sur place, et l'admin les renseigne dans Menu/MenuItem. */

const cocktails = [
  { name: "Dragon Kiss", note: "Gin, fruits rouges, coco", image: NUBI_IMAGES.cocktails.dragonKiss },
  { name: "Nubi Vibes", note: "Notre signature maison", image: NUBI_IMAGES.cocktails.nubiVibes },
  { name: "Tentation", note: "Vanille, agrumes, épices douces", image: NUBI_IMAGES.cocktails.tentation },
  { name: "Passion Royale", note: "Fruit de la passion, champagne", image: NUBI_IMAGES.cocktails.passionRoyale },
  { name: "Aperol Spritz", note: "Aperol, prosecco, orange", image: NUBI_IMAGES.cocktails.aperolSpritz },
  { name: "Passion Spritz", note: "Passion, spritz, menthe", image: NUBI_IMAGES.cocktails.passionSpritz },
  { name: "St-Germain Spritz", note: "Elderflower, agrumes", image: NUBI_IMAGES.cocktails.stGermainSpritz },
  { name: "Pornstar Martini", note: "Vanille, passion, prosecco", image: NUBI_IMAGES.cocktails.pornstarMartini },
  { name: "Margarita", note: "Tequila, citron vert, sel", image: NUBI_IMAGES.cocktails.margarita },
  { name: "Mojito Kiwi", note: "Rhum, kiwi, menthe fraîche", image: NUBI_IMAGES.cocktails.mojitoKiwi },
  { name: "Mojito Myrtille", note: "Rhum, myrtille, menthe", image: NUBI_IMAGES.cocktails.mojitoMyrtille },
  { name: "Mojito Passion", note: "Rhum, passion, menthe", image: NUBI_IMAGES.cocktails.mojitoPassion },
  { name: "Mojito Pitaya", note: "Rhum, pitaya, menthe", image: NUBI_IMAGES.cocktails.mojitoPitaya },
  { name: "Bourbon Sour Vanille", note: "Bourbon, citron, vanille", image: NUBI_IMAGES.cocktails.bourbonSourVanille },
  { name: "Long Island Ice Tea", note: "Les cinq spiritueux, cola", image: NUBI_IMAGES.cocktails.longIslandIceTea },
  { name: "Strawberry Sunset", note: "Fraise, bulles, citron vert", image: NUBI_IMAGES.cocktails.strawberrySunset },
  { name: "Fresh Up", note: "Agrumes, menthe, concombre", image: NUBI_IMAGES.cocktails.freshUp },
];

const dishes = [
  { name: "Poisson braisé", note: "Sauce maison, riz et attiéké", image: NUBI_IMAGES.plats.poissonBraise },
  { name: "Calamars à l'ail et au persil", note: "Citron confit, huile d'olive", image: NUBI_IMAGES.plats.calamars },
  { name: "Neems poulets", note: "Roulés croustillants, sauce piment doux", image: NUBI_IMAGES.plats.neemsPoulets },
  { name: "Pizza Reine", note: "Tomate, mozzarella, champignons, poulet", image: NUBI_IMAGES.plats.pizzaReine },
  { name: "Poulet grillé & sauces", note: "Marinade NUBI, sauces au choix", image: NUBI_IMAGES.plats.pouletGrille },
  { name: "Brochettes & sauces", note: "Viande marinée, oignons grillés", image: NUBI_IMAGES.plats.brochettes },
  { name: "Ailes de poulet", note: "Laquées, sésame et citron vert", image: NUBI_IMAGES.plats.ailesPoulet },
  { name: "Burger NUBI & frites", note: "Steak haché, cheddar, sauce maison", image: NUBI_IMAGES.plats.burgerFrites },
  { name: "Fruits de mer, deux sauces", note: "Gambas, calamars, sauce cocktail", image: NUBI_IMAGES.plats.fruitsDeMer },
  { name: "Bowl riz & poke", note: "Riz vinaigré, légumes croquants", image: NUBI_IMAGES.plats.bowlRiz },
  { name: "Bowl végétaux", note: "Légumes de saison, graines", image: NUBI_IMAGES.plats.bowlLegumes },
  { name: "Pizza garnie", note: "Garniture généreuse, pâte fine", image: NUBI_IMAGES.plats.pizzaGarnie },
];

const univers = [
  {
    number: "01",
    name: "La table",
    text: "Une cuisine de produits, servie jusqu'à une heure du matin.",
    href: "/restaurant",
    image: NUBI_IMAGES.evenementGrandeTable,
  },
  {
    number: "02",
    name: "La terrasse",
    text: "Cocktails, lumière du jour et brunch les week-ends.",
    href: "/terrasse",
    image: NUBI_IMAGES.terrasseCabanesAlignees,
  },
  {
    number: "03",
    name: "La nuit",
    text: "Le bar prend le relais jusqu'à trois heures du matin.",
    href: "/club",
    image: NUBI_IMAGES.salleNeonEscaliers,
  },
];

function CardList({
  items,
}: {
  items: { name: string; note: string; image: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-px border-y border-ivoire/10 bg-ivoire/10 md:grid-cols-3 lg:grid-cols-4">
      {items.map((item) => (
        <article
          key={item.name}
          className="group relative overflow-hidden bg-noir"
        >
          <div className="aspect-[3/4] overflow-hidden">
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-1000 group-hover:scale-[1.06]"
            />
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/25 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
            <h3 className="font-revolve text-xl leading-tight text-ivoire md:text-2xl">
              {item.name}
            </h3>

            <p className="mt-2 text-[11px] leading-5 text-ivoire/45">
              {item.note}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function CartePage() {
  return (
    <main className="bg-noir text-ivoire">
      <PageHero
        image={NUBI_IMAGES.lectureMenuNeon}
        eyebrow="NUBI · La carte"
        title="Ce que nous"
        accent="servons."
        lead="Dix-sept cocktails signatures, une cuisine de produits et de partage. La carte complète est remise sur place."
        cta="Réserver une table"
        ctaHref="/book"
        footer={
          <>
            <span>Togbin · Route des Pêches · Cotonou</span>
            <span className="hidden md:block">Service jusqu'à 03:00</span>
          </>
        }
      />

      {/* =========================================================
          COCKTAILS
      ========================================================= */}

      <section className="relative px-6 py-28 md:px-10 md:py-40">
        <Glow color="#18382D" opacity="30" className="-left-40 top-24" />

        <div className="nubi-shell relative">
          <div className="mb-16 flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Bar"
              title="Cocktails"
              accent="signatures."
              lead="Des recettes pensées comme des ambiances : fruitées, épicées, parfois crémeuses, toujours servies bien froides."
            />

            <p className="max-w-xs text-sm leading-7 text-ivoire/45">
              Chaque cocktail est préparé à la commande par notre bar, sur la
              terrasse comme à l'étage.
            </p>
          </div>

          <CardList items={cocktails} />
        </div>
      </section>

      {/* =========================================================
          PLATS
      ========================================================= */}

      <section className="border-t border-ivoire/10 bg-noir-profond px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell">
          <div className="mb-16 flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Cuisine"
              title="À partager,"
              accent="sans compter."
              lead="Braisés, grillés et fritures : une cuisine généreuse qui se commande au milieu de la table."
            />

            <Cta href="/restaurant" variant="outline">
              L'univers restaurant
            </Cta>
          </div>

          <CardList items={dishes} />
        </div>
      </section>

      {/* =========================================================
          LES TROIS UNIVERS
      ========================================================= */}

      <section className="border-t border-ivoire/10 px-6 py-28 md:px-10 md:py-40">
        <div className="nubi-shell">
          <Eyebrow className="mb-8">Trois façons de vivre NUBI</Eyebrow>

          <div className="grid grid-cols-1 gap-px bg-ivoire/10 md:grid-cols-3">
            {univers.map((item) => (
              <a
                key={item.number}
                href={item.href}
                className="group relative min-h-[420px] overflow-hidden bg-noir"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover opacity-35 grayscale transition duration-1000 group-hover:scale-105 group-hover:opacity-60 group-hover:grayscale-0"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/45 to-transparent" />

                <div className="relative flex h-full flex-col justify-between p-7 md:p-9">
                  <span className="text-[10px] tracking-[0.25em] text-or">
                    [{item.number}]
                  </span>

                  <div>
                    <h3 className="font-revolve text-4xl leading-none text-ivoire md:text-5xl">
                      {item.name}
                    </h3>

                    <p className="mt-4 max-w-xs text-sm leading-7 text-ivoire/50">
                      {item.text}
                    </p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <ReserveBanner
        eyebrow="NUBI · Cotonou"
        title="Table"
        accent="réservée."
        lead="Choisissez votre univers, nous nous occupons du reste."
      />
    </main>
  );
}
